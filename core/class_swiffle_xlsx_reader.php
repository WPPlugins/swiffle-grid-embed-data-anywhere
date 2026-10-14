<?php
if (!defined('ABSPATH')) exit;

/**
 * Minimal XLSX (OOXML spreadsheet) reader — original implementation.
 * Parses a file, reads the first worksheet's rows as a plain 2D array of
 * scalar values, and reports the last parse error. Uses PHP's built-in
 * ZipArchive + SimpleXMLElement, no external dependency.
 */
class Swiffle_Xlsx_Reader {

    private static $last_error = '';

    private $shared_strings = [];
    private $number_formats = [];   // numFmtId => format code (custom formats from styles.xml)
    private $cell_style_formats = []; // cellXfs index => resolved format code (or null)
    private $sheet_targets = [];    // sheet order index => path inside the zip
    private $zip;                   // kept open for the object's lifetime — rows() reads worksheet XML from it
    private $date1904 = false;
    private $datetime_format = 'Y-m-d H:i:s';

    /**
     * @param string $filename Path to a local .xlsx file.
     * @return Swiffle_Xlsx_Reader|false
     */
    public static function parse($filename) {
        self::$last_error = '';

        if (!is_readable($filename)) {
            self::$last_error = 'File not found ' . $filename;
            return false;
        }

        // The PHP zip extension is common but not universally enabled on
        // every host — fail with a clear, catchable error instead of a
        // fatal "class not found" crash.
        if (!class_exists('ZipArchive')) {
            self::$last_error = 'PHP zip extension not available on this server.';
            return false;
        }

        $zip = new ZipArchive();
        if ($zip->open($filename) !== true) {
            self::$last_error = 'Not a valid zip/xlsx archive';
            return false;
        }

        $reader = new self();
        $reader->zip = $zip;
        $ok = $reader->load($zip);

        if (!$ok) {
            return false; // $reader's destructor closes $zip
        }
        return $reader;
    }

    public function __destruct() {
        if ($this->zip instanceof ZipArchive) {
            $this->zip->close();
        }
    }

    public static function parseError() {
        return self::$last_error;
    }

    private function load(ZipArchive $zip) {
        $workbook_target = $this->resolve_rel($zip, '_rels/.rels', 'officeDocument');
        if ($workbook_target === null) {
            $workbook_target = 'xl/workbook.xml'; // near-universal fallback
        }

        $workbook_xml = $this->read_xml($zip, $workbook_target);
        if ($workbook_xml === null) {
            self::$last_error = 'Workbook entry not found';
            return false;
        }
        if (isset($workbook_xml->workbookPr) && (int) $workbook_xml->workbookPr['date1904'] === 1) {
            $this->date1904 = true;
        }

        // Sheet order (index 0, 1, 2...) -> its r:id, from <sheets><sheet .../>
        $sheet_rids = [];
        $index = 0;
        if (isset($workbook_xml->sheets->sheet)) {
            foreach ($workbook_xml->sheets->sheet as $s) {
                $sheet_rids[$index] = (string) $s['id']; // "r:id" attribute, prefix already stripped by read_xml()
                $index++;
            }
        }

        $workbook_dir = dirname($workbook_target);
        $workbook_rels_path = ($workbook_dir === '.' ? '' : $workbook_dir . '/') . '_rels/' . basename($workbook_target) . '.rels';
        $rels_xml = $this->read_xml($zip, $workbook_rels_path);

        $rid_targets = []; // r:id -> resolved path
        if ($rels_xml !== null) {
            foreach ($rels_xml->Relationship as $rel) {
                $rid_targets[(string) $rel['Id']] = $this->resolve_target($workbook_dir, (string) $rel['Target']);
            }
        }

        foreach ($sheet_rids as $idx => $rid) {
            if (isset($rid_targets[$rid])) {
                $this->sheet_targets[$idx] = $rid_targets[$rid];
            }
        }
        if (empty($this->sheet_targets)) {
            self::$last_error = 'No worksheet found';
            return false;
        }
        ksort($this->sheet_targets);

        // Shared strings (optional — inline strings don't need this table)
        $shared_target = $workbook_dir . '/sharedStrings.xml';
        if ($zip->locateName($shared_target) === false) {
            $shared_target = 'xl/sharedStrings.xml';
        }
        $shared_xml = $this->read_xml($zip, $shared_target);
        if ($shared_xml !== null) {
            foreach ($shared_xml->si as $si) {
                $this->shared_strings[] = $this->text_of_si($si);
            }
        }

        // Styles (optional — only needed to detect date-formatted numeric cells)
        $styles_target = $workbook_dir . '/styles.xml';
        if ($zip->locateName($styles_target) === false) {
            $styles_target = 'xl/styles.xml';
        }
        $styles_xml = $this->read_xml($zip, $styles_target);
        if ($styles_xml !== null) {
            if (isset($styles_xml->numFmts->numFmt)) {
                foreach ($styles_xml->numFmts->numFmt as $nf) {
                    $this->number_formats[(int) $nf['numFmtId']] = (string) $nf['formatCode'];
                }
            }
            if (isset($styles_xml->cellXfs->xf)) {
                foreach ($styles_xml->cellXfs->xf as $xf) {
                    $num_fmt_id = isset($xf['numFmtId']) ? (int) $xf['numFmtId'] : 0;
                    $this->cell_style_formats[] = $this->number_formats[$num_fmt_id] ?? self::builtin_format($num_fmt_id);
                }
            }
        }

        return true;
    }

    /**
     * @param int $worksheetIndex
     * @param int $limit 0 = no limit
     * @return array Rows as a rectangular 2D array of scalar cell values.
     */
    public function rows($worksheetIndex = 0, $limit = 0) {
        if (!isset($this->sheet_targets[$worksheetIndex])) {
            return [];
        }
        return $this->read_sheet_rows($this->sheet_targets[$worksheetIndex], $limit);
    }

    private function read_sheet_rows($target, $limit) {
        $sheet_xml = $this->read_xml($this->zip, $target);

        if ($sheet_xml === null || !isset($sheet_xml->sheetData->row)) {
            return [];
        }

        $max_col = -1;
        $rows_by_index = [];

        foreach ($sheet_xml->sheetData->row as $row) {
            $row_index = ((int) $row['r']) - 1;
            if ($row_index < 0) {
                $row_index = count($rows_by_index) ? max(array_keys($rows_by_index)) + 1 : 0;
            }
            $cells = [];
            foreach ($row->c as $c) {
                $ref = (string) $c['r'];
                $col_index = $ref !== '' ? $this->column_index($ref) : (count($cells));
                if ($col_index > $max_col) {
                    $max_col = $col_index;
                }
                $cells[$col_index] = $this->cell_value($c);
            }
            $rows_by_index[$row_index] = $cells;
        }

        if (empty($rows_by_index)) {
            return [];
        }

        $num_cols = $max_col + 1;
        $num_rows = max(array_keys($rows_by_index)) + 1;

        $result = [];
        for ($r = 0; $r < $num_rows; $r++) {
            if ($limit > 0 && $r >= $limit) {
                break;
            }
            $row = array_fill(0, $num_cols, '');
            if (isset($rows_by_index[$r])) {
                foreach ($rows_by_index[$r] as $c => $v) {
                    $row[$c] = $v;
                }
            }
            $result[] = $row;
        }
        return $result;
    }

    private function cell_value($c) {
        $type = (string) $c['t'];

        if ($type === '' || $type === 'n') {
            $style_idx = (int) $c['s'];
            $format = $this->cell_style_formats[$style_idx] ?? null;
            if ($format !== null && preg_match('/[mMdDyYhHsS]/', preg_replace('/"[^"]*"/', '', $format))) {
                return (string) $c->v !== '' ? gmdate($this->datetime_format, $this->unixstamp((float) $c->v)) : '';
            }
            $type = 'n';
        }

        switch ($type) {
            case 's':
                $idx = (string) $c->v;
                return $idx !== '' && isset($this->shared_strings[(int) $idx]) ? $this->shared_strings[(int) $idx] : '';

            case 'str':
            case 'e':
            case 'd':
                return (string) $c->v;

            case 'b':
                $v = (string) $c->v;
                return $v === '1';

            case 'inlineStr':
                return isset($c->is) ? $this->text_of_si($c->is) : '';

            default:
                $value = (string) $c->v;
                if (is_numeric($value)) {
                    return ((float) $value == (int) $value) ? (int) $value : (float) $value;
                }
                return $value;
        }
    }

    private function unixstamp($excel_datetime) {
        $d = floor($excel_datetime);
        $t = $excel_datetime - $d;
        if ($this->date1904) {
            $d += 1462;
        }
        $t = (abs($d) > 0) ? ($d - 25569) * 86400 + round($t * 86400) : round($t * 86400);
        return (int) $t;
    }

    private function column_index($ref) {
        if (!preg_match('/^([A-Z]+)\d+$/', $ref, $m)) {
            return 0;
        }
        $col = $m[1];
        $index = 0;
        $len = strlen($col);
        for ($i = 0; $i < $len; $i++) {
            $index = $index * 26 + (ord($col[$i]) - 64);
        }
        return $index - 1;
    }

    private function text_of_si($si) {
        if (isset($si->t)) {
            return (string) $si->t;
        }
        if (isset($si->r)) {
            $text = '';
            foreach ($si->r as $run) {
                $text .= (string) $run->t;
            }
            return $text;
        }
        return '';
    }

    private function resolve_rel(ZipArchive $zip, $rels_path, $type_suffix) {
        $xml = $this->read_xml($zip, $rels_path);
        if ($xml === null) {
            return null;
        }
        foreach ($xml->Relationship as $rel) {
            if (basename((string) $rel['Type']) === $type_suffix) {
                return $this->resolve_target('', (string) $rel['Target']);
            }
        }
        return null;
    }

    private function resolve_target($base, $target) {
        $target = trim($target);
        if (strpos($target, '/') === 0) {
            return ltrim($target, '/');
        }
        $full = ($base && $base !== '.' ? $base . '/' : '') . $target;
        $parts = explode('/', $full);
        $abs = [];
        foreach ($parts as $p) {
            if ($p === '.' || $p === '') {
                continue;
            }
            if ($p === '..') {
                array_pop($abs);
            } else {
                $abs[] = $p;
            }
        }
        return implode('/', $abs);
    }

    private function read_xml(ZipArchive $zip, $entry_name) {
        $data = $zip->getFromName($entry_name);
        if ($data === false) {
            return null;
        }
        // XML External Entity (XXE) Prevention is handled natively by
        // libxml itself: external entity loading has been disabled by
        // default since libxml 2.9.0 (~2012), the minimum version bundled
        // with any currently supported PHP release.
        $prev = libxml_use_internal_errors(true);
        // Strip namespace declarations/prefixes so plain (unprefixed)
        // property/attribute access works regardless of which prefix a
        // given producer chose (e.g. spreadsheetml, or "r:id" for the
        // relationships namespace on <sheet> elements).
        $data = preg_replace('/xmlns[^=]*="[^"]*"/', '', $data);
        $data = preg_replace('/[a-zA-Z0-9]+:([a-zA-Z0-9]+="[^"]+")/', '$1', $data); // namespaced attrs
        $data = preg_replace('/(<\/?)[a-zA-Z0-9]+:/', '$1', $data); // namespaced tags
        $xml = simplexml_load_string($data, 'SimpleXMLElement', LIBXML_COMPACT | LIBXML_NONET);
        libxml_use_internal_errors($prev);
        return $xml !== false ? $xml : null;
    }

    private static function builtin_format($id) {
        // Excel's built-in numFmtId ranges reserved for date/time formats.
        static $date_ids = [14, 15, 16, 17, 18, 19, 20, 21, 22, 45, 46, 47];
        return in_array($id, $date_ids, true) ? 'date' : null;
    }
}

<?php
if (!defined('ABSPATH')) exit;

/**
 * Handler: Get CSV (semicolon-separated) Data
 *
 * Reads a CSV file (semicolon-separated), parses rows, maps columns,
 * and returns a paginated list of items in the Swiffle format.
 *
 * This is a clean, isolated version of the original CSV (semicolon) logic
 * extracted from swiffle_functions_class.php.
 */

class Swiffle_Handler_CSV_Semicolon {

    public static function run($jreq, $pagesize) {

        // Use the caller's (Swiffle_Handler_GetPosts) $pagesize — the same
        // value already echoed back in this response's "pagesize" field —
        // instead of re-deriving a possibly different one from $jreq->ps.
        $pg = isset($jreq->pg) ? intval($jreq->pg) : 0;

        // Get file content
        // cardSource = "csvs:URL"
        $cardSource = is_string($jreq->cardSource ?? null) ? $jreq->cardSource : '';
        if (substr($cardSource, 0, 5) !== 'csvs:') {
            return self::respond(["posts" => [], "alert" => __('No data','swiffle-grid-embed-data-anywhere')]);
        }
        $url = substr($cardSource, 5);

        // Security: only files from the Media Library are allowed here — a
        // remote URL would let Swiffle_Source_Loader::get() issue a
        // server-side HTTP request (wp_remote_get) to whatever host is
        // supplied, with the response body returned and exposed publicly
        // through the broker (non-blind SSRF). RSS legitimately needs remote
        // fetch and is unaffected by this check.
        if ( filter_var( $url, FILTER_VALIDATE_URL ) ) {
            return self::respond(["posts" => [], "alert" => __('Remote URLs are not supported for this source. Please select a file from the Media Library.','swiffle-grid-embed-data-anywhere')]);
        }

        $response = Swiffle_Source_Loader::get($url);
        if (!$response || !is_string($response)) {
            return self::respond(["posts" => [], "alert" => __('No data','swiffle-grid-embed-data-anywhere')]);
        }

        // Guardrail: bail out with a clear message if the picked file is not
        // a semicolon-separated CSV with Swiffle columns.
        $format_err = Swiffle_Source_Loader::sniff_format($response, 'csvs');
        if ($format_err !== true) {
            return self::respond(["posts" => [], "alert" => $format_err]);
        }

        $data=$response;

        // Rows already read from this same content are reused (see Swiffle_Source_Loader::cache_get()).
        $cache_key = 'rows:' . Swiffle_Source_Loader::source_key( $jreq );
        $stamp     = md5( $data );
        $posts     = Swiffle_Source_Loader::cache_get( $cache_key, $stamp );
        if ( ! is_array( $posts ) ) {
            $posts = [];
            // Suppress BOM UTF‑8 if present
            $bom = pack('CCC', 0xEF, 0xBB, 0xBF);
            if ( substr($data, 0, 3) === $bom ) {
                $data = substr($data, 3);
            }

            // Convert encoding if needed (mbstring isn't guaranteed to be
            // enabled, and mb_detect_encoding() can return false if it can't
            // tell — in both cases, leave $data as-is rather than pass a
            // non-string encoding to mb_convert_encoding()).
            if (function_exists('mb_detect_encoding') && function_exists('mb_convert_encoding')) {
                $encoding = mb_detect_encoding($data, ['UTF-8', 'ISO-8859-1', 'Windows-1252'], true);
                if ($encoding && $encoding !== 'UTF-8') {
                    $data = mb_convert_encoding($data, 'UTF-8', $encoding);
                }
            }

            // Normalize CR/LF
            $data = str_replace("\r\n", "\n", $data);
            $data = str_replace("\r", "\n", $data);

            // Double quotes handling
            $data = str_replace('""', '~QT~', $data);
            $data = str_replace('"', '~CQT~', $data);
            $data = str_replace("\n", '~CR~', $data);

            // Restore external CR/LF in lines
            $lines = explode('~CQT~', $data);
            $odd   = false;

            for ( $i = 0; $i < count($lines); $i++ ) {
                if ( $odd ) {
                    $lines[$i] = str_replace('~CR~', '~ICR~', $lines[$i]);
                }
                $odd = ! $odd;
            }

            $data  = implode('"', $lines);
            $lines = explode('~CR~', $data);

            // Remove empty lines or containg ';' only
            $lines = array_filter($lines, function($line) {
                $clean = trim(str_replace(['~CQT~', '~QT~'], '', $line));
                return !preg_match('/^\s*(;\s*)*$/', $clean);
            });

            // Parsing CSV with ';' separator
            foreach ( $lines as $key => $value ) {
                $posts[$key] = str_replace(
                    array('~ICR~','~QT~'),
                    array("\n", '"'),
                    str_getcsv($value, ';')
                );
            }
            Swiffle_Source_Loader::cache_set( $cache_key, $posts, $stamp );
        }

        // Header
        $hdr = [ array_shift($posts) ];

        // Filter panel: search words and FLT_ / FLTD_ columns, before paging.
        $tab   = Swiffle_Source_Loader::filter_table( $hdr[0], $posts, $jreq );
        $posts = $tab['rows'];

        // Pagination
        $strl      = $pagesize * $pg;
        $have_more = 'n';

        $slice = array_slice($posts, $strl, $pagesize + 1);

        if ( count($slice) === $pagesize + 1 ) {
            $have_more = 'y';
            array_pop($slice);
        }

        $posts = array_merge($hdr, $slice);

        // --------------------------------------------------------------------
        // ⭐ POST-PROCESSING: Resolve media references for the image column
        //    prefixes (kept in sync with Swiffle_Handler_CSV_Comma).
        // --------------------------------------------------------------------
        if (!empty($posts)) {
            $header = $posts[0]; // first row = header

            for ($r = 1; $r < count($posts); $r++) {
                foreach ($posts[$r] as $c => $val) {

                    if (!isset($header[$c])) continue;
                    $colname = $header[$c];

                    // Detect prefixes
                    $is_img_col =
                        (strpos($colname, 'IMG_') === 0) ||
                        (strpos($colname, 'IMGZ_') === 0) ||
                        (strpos($colname, 'IMGZFS_') === 0) ||
                        (strpos($colname, 'SLIDE_') === 0) ||
                        (strpos($colname, 'SLIDEFULL_') === 0) ||
                        (strpos($colname, 'SLIDEZOOM_') === 0);

                    if ($is_img_col && !empty($val) && strpos($val, 'http') !== 0 && strpos($val, '<iframe') !== 0 && strpos($val, '<video') !== 0 && strpos($val, '%3Ciframe') !== 0 && strpos($val, '%3Cvideo') !== 0) {

                        // Clean CSV artifacts
                        $clean = trim($val);
                        $clean = str_replace(["\r", "\n", "\t", '~ICR~'], '', $clean);

                        // Resolve via media loader
                        $resolved = Swiffle_Source_Loader::get($clean, 'url');

                        if ($resolved) {
                            $posts[$r][$c] = $resolved;
                        }
                    }
                }
            }
        }
        // --------------------------------------------------------------------

        // --------------------------------------------------------------------
        // ⭐ POST-PROCESSING: Resolve MAP_ columns (geocode if needed) with cache
        // --------------------------------------------------------------------
        if (!empty($posts)) {
            $header = $posts[0];

            for ($r = 1; $r < count($posts); $r++) {
                foreach ($posts[$r] as $c => $val) {

                    if (!isset($header[$c])) continue;
                    $colname = $header[$c];

                        // Detect MAP_ columns
                        if (strpos($colname, 'MAP_') === 0 && !empty($val)) {

                            $clean = trim($val);

                            // Déjà des coordonnées ?
                            if (preg_match('/^-?\d{1,3}\.\d+,\s*-?\d{1,3}\.\d+$/', $clean)) {
                                continue;
                            }

                            $coords = Swiffle_Source_Loader::geocode($clean);
                            if ($coords) {
                                $posts[$r][$c] = $coords;
                            }
                        }
                }
            }
        }

        $RET = array(
            "posts"     => $posts,
            "have_more" => $have_more,
            "pagesize"  => $pagesize,
            "filters"   => $pg === 0 ? $tab['filters'] : []
        );

        // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
        if ( isset($_POST["jreq"]) ) {
            \wp_send_json_success( $RET );
        }

        return $RET;
    }


    /**
     * Unified response helper.
     */
    private static function respond($data) {
        // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
        if (isset($_POST["jreq"])) {
            wp_send_json_success($data);
        }
        return $data;
    }
}
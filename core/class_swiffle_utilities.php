<?php
if (!defined('ABSPATH')) exit;

class Swiffle_Utilities {

    /**
     * Generate nonce (WP core)
     */
    public static function make_nonce($key) {
        return wp_create_nonce($key);
    }

    /**
     * Validate nonce (WP core)
     */
    public static function validate_nonce($nonce, $key) {
        return wp_verify_nonce($nonce, $key);
    }

    /**
     * Split a "URL~SCOPE" whitelist entry (swiffle_remote_url option) into
     * its URL and scope-letters parts. No '~' means no scope restriction.
     */
    public static function parse_whitelist_entry($entry) {
        $pos = strrpos($entry, '~');
        if ($pos === false) {
            return ['url' => trim($entry), 'scope' => ''];
        }
        return [
            'url'   => substr($entry, 0, $pos),
            'scope' => substr($entry, $pos + 1),
        ];
    }

    /**
     * Does a host match an allowed host? The allowed host may start with
     * "*" followed by "-" or "." (e.g. "*-atari-embeds.googleusercontent.com"):
     * the star stands for letters, digits and dashes inside that first part
     * of the name only, never for a dot. Hosts whose first part changes on
     * each load (Google Sites embeds) can be allowed this way.
     */
    public static function host_matches($allowed_host, $host) {
        $allowed_host = strtolower((string) $allowed_host);
        $host         = strtolower((string) $host);
        if ($allowed_host === '' || $host === '') {
            return false;
        }
        if (strpos($allowed_host, '*') !== 0) {
            return $allowed_host === $host;
        }
        $rest = substr($allowed_host, 1);
        if ($rest === '' || ($rest[0] !== '-' && $rest[0] !== '.') || strpos($rest, '*') !== false || substr_count($rest, '.') < 2) {
            return false;
        }
        return (bool) preg_match('/^[a-z0-9-]+' . preg_quote($rest, '/') . '$/', $host);
    }

    /**
     * Does a page address match an allowed address? Same address after
     * removing a trailing "/". An allowed address whose host starts with
     * "*" (see host_matches()) covers every page of the matching hosts:
     * the path is not compared, as hosts like Google Sites embeds change
     * it with each of their own updates.
     */
    public static function url_matches($allowed_url, $url) {
        $allowed_url = rtrim((string) $allowed_url, '/');
        $url         = rtrim((string) $url, '/');
        if ($allowed_url === $url) {
            return true;
        }
        if (strpos($allowed_url, '*') === false) {
            return false;
        }
        $a = wp_parse_url($allowed_url);
        $u = wp_parse_url($url);
        if (!$a || !$u || ($a['scheme'] ?? '') !== ($u['scheme'] ?? '') || !self::host_matches($a['host'] ?? '', $u['host'] ?? '')) {
            return false;
        }
        return ($a['port'] ?? '') === ($u['port'] ?? '');
    }

    /**
     * Sites allowed to embed this site's grids, one entry per site:
     * [['url' => 'https://...', 'scope' => 'AX'], ...]. Stored in the
     * swiffle_allowed_sites option (an array, so a URL can never be cut
     * by a separator). Before version 1.29 the list was the
     * comma-separated swiffle_remote_url string: it is converted once,
     * automatically (see migrate_allowed_sites()).
     */
    public static function allowed_sites() {
        if ((int) get_option('swiffle_data_version', 0) < 2) {
            self::migrate_allowed_sites();
        }
        $sites = get_option('swiffle_allowed_sites', []);
        if (!is_array($sites)) {
            return [];
        }
        $out = [];
        foreach ($sites as $site) {
            if (is_array($site) && isset($site['url']) && is_string($site['url']) && $site['url'] !== '') {
                $out[] = [
                    'url'   => $site['url'],
                    'scope' => isset($site['scope']) && is_string($site['scope']) ? $site['scope'] : '',
                ];
            }
        }
        return $out;
    }

    /**
     * The scope letters a site can be given ('A' Articles, 'X' XLSX...).
     * Other plugins add theirs through the 'swiffle_scope_options' filter.
     */
    public static function scope_letters() {
        return array_map('strval', array_keys(apply_filters('swiffle_scope_options', [
            'A' => '', 'X' => '', 'C' => '', 'R' => '',
        ])));
    }

    /**
     * Clean one site entry. Returns null when the address is not a valid
     * http(s) URL. Scope letters are single capital letters, each once.
     * A letter whose plugin is not active right now (e.g. "W" while
     * Swiffle Grid Pro is deactivated) is kept, so turning a plugin off
     * for a while never strips its authorizations: a letter only grants
     * something when the source it stands for exists.
     */
    public static function clean_site($url, $scope) {
        $url = esc_url_raw(trim((string) $url), ['http', 'https']);
        if ($url === '') {
            return null;
        }
        $letters_in = is_array($scope) ? $scope : str_split((string) $scope);
        $clean = '';
        foreach ($letters_in as $letter) {
            $letter = (string) $letter;
            if (preg_match('/^[A-Z]$/', $letter) && strpos($clean, $letter) === false) {
                $clean .= $letter;
            }
        }
        return ['url' => $url, 'scope' => $clean];
    }

    /**
     * Same address for the allow list: trailing "/" ignored, case of the
     * scheme and host ignored.
     */
    public static function same_site_url($a, $b) {
        $norm = function ($u) {
            $u = rtrim((string) $u, '/');
            $p = wp_parse_url($u);
            if (!$p || empty($p['host'])) {
                return strtolower($u);
            }
            return strtolower(($p['scheme'] ?? '') . '://' . $p['host'] . (isset($p['port']) ? ':' . $p['port'] : ''))
                . ($p['path'] ?? '') . (isset($p['query']) ? '?' . $p['query'] : '');
        };
        return $norm($a) === $norm($b);
    }

    /**
     * Save the whole list (entries are cleaned, duplicates removed).
     * Also writes the pre-1.29 swiffle_remote_url string, so an older
     * Swiffle Grid Pro, or going back to an older version of this plugin,
     * still finds an up-to-date list. Beyond 500 sites the list is no
     * longer loaded on every page of the site, only when it is read.
     */
    public static function save_allowed_sites(array $sites) {
        $clean = [];
        foreach ($sites as $site) {
            $c = self::clean_site($site['url'] ?? '', $site['scope'] ?? '');
            if ($c === null) {
                continue;
            }
            foreach ($clean as $existing) {
                if (self::same_site_url($existing['url'], $c['url'])) {
                    continue 2;
                }
            }
            $clean[] = $c;
        }
        $autoload = count($clean) <= 500;
        // update_option() keeps the autoload flag of an existing option
        // when only the value changes: delete first when it must change.
        $is_autoloaded = array_key_exists('swiffle_allowed_sites', wp_load_alloptions());
        if ($is_autoloaded !== $autoload && get_option('swiffle_allowed_sites', null) !== null) {
            delete_option('swiffle_allowed_sites');
        }
        update_option('swiffle_allowed_sites', $clean, $autoload);

        $legacy = [];
        foreach ($clean as $c) {
            $legacy[] = $c['url'] . ($c['scope'] !== '' ? '~' . $c['scope'] : '');
        }
        update_option('swiffle_remote_url', implode(',', $legacy));
        update_option('swiffle_data_version', 2);
        return $clean;
    }

    /**
     * One-time conversion of the pre-1.29 swiffle_remote_url string into
     * the swiffle_allowed_sites array. Runs on plugins_loaded and, as a
     * safety net, from allowed_sites(). The old option is kept (it stays
     * written as a mirror by save_allowed_sites()).
     */
    public static function migrate_allowed_sites() {
        if ((int) get_option('swiffle_data_version', 0) >= 2) {
            return;
        }
        $old   = get_option('swiffle_remote_url', '');
        $sites = [];
        if (is_string($old) && $old !== '') {
            foreach (explode(',', $old) as $entry) {
                $entry = trim($entry);
                if ($entry !== '') {
                    $sites[] = self::parse_whitelist_entry($entry);
                }
            }
        }
        self::save_allowed_sites($sites);
    }

    /**
     * All remote-embed entries in the "URL~LETTERS" form used before 1.29.
     * Kept for the existing callers (with parse_whitelist_entry()).
     */
    public static function allowed_remote_entries() {
        $out = [];
        foreach (self::allowed_sites() as $site) {
            $out[] = $site['url'] . ($site['scope'] !== '' ? '~' . $site['scope'] : '');
        }
        return $out;
    }

    /**
     * The allowed entries that concern one page address: those the page
     * matches (same rule as the API check) or, in the block editor, those
     * of the same host. Lets a page know it is allowed without receiving
     * the whole list.
     */
    public static function allowed_sites_for_page($page_url, $is_editor = false) {
        $page_host = wp_parse_url((string) $page_url)['host'] ?? '';
        $out = [];
        foreach (self::allowed_sites() as $site) {
            if (self::url_matches($site['url'], $page_url)) {
                $out[] = $site;
            } elseif ($is_editor && self::host_matches(wp_parse_url($site['url'])['host'] ?? '', $page_host)) {
                $out[] = $site;
            }
        }
        return $out;
    }

    /**
     * Get page by title. On a multilingual site, resolves the visitor's
     * current-language translation of the matched page (falling back to
     * the originally matched page when no translation exists, or when
     * neither plugin is active) - so a title configured once still lands
     * every visitor on their own language's page.
     */
    public static function get_page_by_title($title, $output = OBJECT) {
        $query = new \WP_Query([
            'post_type'      => 'page',
            'post_status'    => 'publish',
            'posts_per_page' => 1,
            'title'          => $title,
            'orderby'        => 'post_date ID',
            'order'          => 'ASC',
            'no_found_rows'  => true,
        ]);

        if (empty($query->posts)) {
            return null;
        }

        $page_id = $query->posts[0]->ID;

        if (function_exists('pll_get_post')) {
            $translated_id = pll_get_post($page_id, function_exists('pll_current_language') ? pll_current_language() : '');
            if ($translated_id) {
                $page_id = $translated_id;
            }
        } else {
            // No-op (returns $page_id unchanged) unless WPML is active and
            // has hooked this filter - the documented, version-agnostic way
            // to resolve a translated object ID without coupling to WPML's
            // internals. https://wpml.org/wpml-hook/wpml_object_id/
            $page_id = apply_filters('wpml_object_id', $page_id, 'page', true);
        }

        return get_post($page_id, $output);
    }

    /**
     * Build international translation array
     */
    
    public static function build_intl() {
        $swiffleIntl = [];
        $swiffleTerms = '{"terms": {}}';

        include(SWIFFLE_SRV_PL_DIR . 'swiffle_intl_data.php');

        $jswiffleTerms = json_decode($swiffleTerms, true);
        $domains = array_keys($jswiffleTerms['terms']);

        // Translates a curated, finite list of known UI strings (all
        // already present in the .po files) at runtime, for the JS side
        // (Gutenberg) — these labels aren't static PHP source text, they're
        // read from this list at request time, so a compile-time gettext
        // wrapper call isn't the right tool here; this lower-level
        // WordPress core API performs the same lookup directly.
        $translations = get_translations_for_domain('swiffle-grid-embed-data-anywhere');

        foreach ($domains as $dom) {
            foreach ($jswiffleTerms['terms'][$dom] as $k) {
                $swiffleIntl[$k] = $translations->translate($k);
            }
        }

        // Extension point: additional code can add its own entries to this
        // translation table without this file needing to know about it.
        // Same pattern as swiffle_extend_intl_data (handlers/get/get_get_intl.php),
        // swiffle_extend_admin_page and swiffle_extend_register_settings —
        // a no-op by default, nothing added unless something hooks in.
        $swiffleIntl = apply_filters('swiffle_extend_intl_terms', $swiffleIntl);

        return $swiffleIntl;
    }
}
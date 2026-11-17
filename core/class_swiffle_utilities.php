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
     * All remote-embed URL entries stored in the swiffle_remote_url option.
     */
    public static function allowed_remote_entries() {
        $allowed_remote = get_option('swiffle_remote_url');
        if ($allowed_remote === false || $allowed_remote === '') {
            return [];
        }
        return explode(',', $allowed_remote);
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
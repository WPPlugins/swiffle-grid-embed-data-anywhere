<?php
if (!defined('ABSPATH')) exit;

/**
 * Call the relevent source loader depending upon $jreq->params->cardSource
 */
class Swiffle_Handler_GetPosts {

    public static function run($jreq) {

    // Pagesize (par défaut 20), plafonné à 200 — ce broker est joignable
    // sans authentification, un $jreq->ps arbitrairement grand ne doit pas
    // pouvoir forcer une requête/un tableau disproportionné.
        $pagesize = isset($jreq->ps) ? max(1, min(200, (int) $jreq->ps)) : 20;

        // Compatibility
        $ret_posts = [];

        // Bloc filters → search → filtertitle (comme avant)
        if (isset($jreq->block_filter) && is_string($jreq->block_filter)) {
            $crit = json_decode(base64_decode($jreq->block_filter));
            if (!empty($crit->search)) {
                $jreq->filtertitle = $crit->search;
            }
        }

        // If no params, no cardSource, or cardSource isn't a string → No data
        if (!isset($jreq->params) || !isset($jreq->params->cardSource) || !is_string($jreq->params->cardSource)) {
            return self::no_data($jreq);
        }

        $source = $jreq->params->cardSource;

        // 1) WORDPRESS (category:)
        if (substr($source, 0, 9) === 'category:') {
            return Swiffle_Handler_WP_Posts::run($jreq, $pagesize, $ret_posts);
        }

        // 2) XLSX (xlsx:)
        if (substr($source, 0, 5) === 'xlsx:') {
            return Swiffle_Handler_XLSX_Posts::run($jreq, $pagesize);
        }

        // 3) CSV COMMA (csv:)
        if (substr($source, 0, 4) === 'csv:') {
            return Swiffle_Handler_CSV_Comma::run($jreq, $pagesize);
        }

        // 4) CSV SEMICOLON (csvs:)
        if (substr($source, 0, 5) === 'csvs:') {
            return Swiffle_Handler_CSV_Semicolon::run($jreq, $pagesize);
        }

        // 5) RSS (rss:)
        if (substr($source, 0, 4) === 'rss:') {
            return Swiffle_Handler_Rss_Posts::run($jreq, $pagesize);
        }

        // Extensibility hook: a plugin can serve a source prefix this
        // dispatcher has no branch for. Return the response array to
        // short-circuit, or null to fall through to "no data".
        $ext = apply_filters('swiffle_getposts_source', null, $jreq, $pagesize, $ret_posts);
        if ($ext !== null) {
            return $ext;
        }

        // Fallback : no known source → No data
        return self::no_data($jreq);
    }

    /**
     * No data response
     */
    protected static function no_data($jreq) {

        if (isset($jreq->callback) && is_string($jreq->callback)) {
            $jreq->callback = preg_replace('/^[^,]+/', 'notify', $jreq->callback);
        }

        $RET = array("alert" => __('No data','swiffle-grid-embed-data-anywhere'));

        // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
        if (isset($_POST["jreq"])) {
            wp_send_json_success($RET);
        }

        return $RET;
    }
}

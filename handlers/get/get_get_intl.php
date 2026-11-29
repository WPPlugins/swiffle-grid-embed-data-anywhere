<?php
if (!defined('ABSPATH')) exit;

class Swiffle_Handler_Get_Intl {

    public static function run($jreq = null) {
        /**
         * Return an array of basic translations needed by render and the
         * Gutenberg block, plus this site's WordPress post categories (so
         * the editor needs no separate AJAX call for them).
         */

        // 0) WordPress post categories, built in the SITE's ambient locale
        //    — these labels are for the Gutenberg settings panel, not for
        //    the block's own content language, so built BEFORE any locale
        //    switch below.
        $wp_categories = [];
        $wp_cats = get_categories(['hide_empty' => false]);
        foreach ($wp_cats as $category) {
            $wp_categories[] = [
                'label' => $category->name,
                'value' => $category->slug
            ];
        }

        // 1) Switch to the block's own language (blockLang), if one was
        //    requested and it isn't "wp" (site default — nothing to switch).
        //    This makes translations independent per block, instead of
        //    always following the server's ambient locale.
        $switched_locale = false;
        $requested_locale = ( $jreq && isset($jreq->locale) && is_string($jreq->locale) ) ? $jreq->locale : '';

        // "wp" (or nothing specified) means "follow the site's own
        // configured language" — resolve that EXPLICITLY via get_locale()
        // rather than silently relying on whatever locale happens to
        // already be ambient in this specific request context (admin-ajax
        // during the block editor vs a plain front-end request can differ,
        // and depend on unrelated timing such as when text domains were
        // loaded elsewhere in the request). This gives the "Default" case
        // the exact same reliability guarantee as an explicit language
        // choice, instead of a passive "hope it's already right" approach.
        $target_locale = ( $requested_locale !== '' && $requested_locale !== 'wp' )
            ? $requested_locale
            : get_locale();

        // Extension point: broadcasts the locale this call is actually
        // building its translation table in, since get_locale()/
        // determine_locale() don't reliably reflect it here (e.g. under
        // admin-ajax, determine_locale() ignores switch_to_locale()
        // entirely) — a no-op by default, nothing happens unless
        // something hooks in.
        do_action( 'swiffle_locale_switched', $target_locale );

        // English is this plugin's source language — no .mo file exists
        // for it, nothing to switch to.
        if ( $target_locale !== '' && strpos( $target_locale, 'en_' ) !== 0 && preg_match( '/^[a-zA-Z]{2,3}(_[a-zA-Z]{2,4})?$/', $target_locale ) ) {
            $mo_file = SWIFFLE_SRV_PL_DIR . 'languages/swiffle-grid-embed-data-anywhere-' . $target_locale . '.mo';
            if ( file_exists($mo_file) ) {
                switch_to_locale( $target_locale );
                unload_textdomain('swiffle-grid-embed-data-anywhere');
                load_textdomain('swiffle-grid-embed-data-anywhere', $mo_file);
                $switched_locale = true;
            }
        }

        // 2) Load raw data
        $swiffleTerms = '{"terms": {}}';
        include(SWIFFLE_SRV_PL_DIR . 'swiffle_intl_data.php');

        $jswiffleTerms = json_decode($swiffleTerms, true);
        $domains = array_keys($jswiffleTerms['terms']);

        // 3) Build translate array
        $intl = [];

        // Translates a curated, finite list of known UI strings (all
        // already present in the .po files) at runtime, for the JS side
        // (Gutenberg) — these labels aren't static PHP source text, they're
        // read from this list at request time, so a compile-time gettext
        // wrapper call isn't the right tool here; this lower-level
        // WordPress core API performs the same lookup directly.
        $translations = get_translations_for_domain('swiffle-grid-embed-data-anywhere');

        foreach ($domains as $dom) {
            foreach ($jswiffleTerms['terms'][$dom] as $key) {
                $intl[$key] = $translations->translate($key);
            }
        }

        // 4) Add data to system
        // The client compares this against its own "origin + pathname" (no
        // scope suffix) to decide whether the current page is an authorized
        // remote embed site. Only the entries that concern the asking page
        // are sent (same matching rule as class_swiffle_api_core.php's
        // gate), never the whole list: a visitor must not be able to read
        // the other sites this one works with. A page of this same site
        // needs none (the client does not look it up there).
        $sx_page   = ( $jreq && isset($jreq->replyto) && is_string($jreq->replyto) ) ? $jreq->replyto : '';
        $sx_host   = wp_parse_url($sx_page)['host'] ?? '';
        $sx_self   = isset($_SERVER['HTTP_HOST']) ? sanitize_text_field(wp_unslash($_SERVER['HTTP_HOST'])) : '';
        $sx_editor = $jreq && isset($jreq->iseditor) && $jreq->iseditor === 'y';
        $intl['sx_internal'] = ( $sx_page === '' || $sx_host === $sx_self )
            ? []
            : array_values(array_map(
                function ($site) { return $site['url']; },
                Swiffle_Utilities::allowed_sites_for_page($sx_page, $sx_editor)
            ));
        $intl['gl_version'] = SWIFFLE_PLUGIN_VERSION;

        // WooCommerce ON/OFF
        $intl['won'] = (class_exists('WooCommerce') && function_exists('is_plugin_active') && is_plugin_active('woocommerce/woocommerce.php'))
            ? 'true'
            : 'false';

        // Extension point: additional code can add its own entries to the
        // intl payload sent to the client without this file needing to
        // know about it. Same pattern as
        // swiffle_extend_admin_page/swiffle_extend_register_settings —
        // a no-op by default, nothing added unless something hooks in.
        $intl = apply_filters('swiffle_extend_intl_data', $intl);

        // Restore the server's ambient locale, only if we switched it above —
        // never call this without a matching switch_to_locale(), or WordPress
        // throws a doing_it_wrong notice.
        if ( $switched_locale ) {
            restore_previous_locale();
        }

        // 5) Return everything the editor needs in one shot — post
        //    categories included, so edit.js needs no separate AJAX call.
        //    Extension point (a no-op unless something hooks in): any
        //    plugin listening on 'swiffle_extend_intl_response' can add
        //    extra top-level keys here, e.g. a category list for a data
        //    source it registers.
        $response = [
            "intl"          => base64_encode(wp_json_encode($intl)),
            "wp_categories" => $wp_categories,
        ];

        return apply_filters('swiffle_extend_intl_response', $response, $jreq);
    }
}

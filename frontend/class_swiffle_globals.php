<?php
if (!defined('ABSPATH')) exit;

class Swiffle_Globals {
    /**
     * Swiffle global variables and functions
     * 
     * Base 64 encoded usefull variables and functions in client side (javascript)
     * SWIFFLE_CLI_CS_DIR: path of plugin css files
     * SWIFFLE_CLI_JS_DIR: path of plugin js files
     * SWIFFLE_EMBED_SCRIPT_URL: URL of the web component script to reference
     *   in exported embed code (filterable via 'swiffle_embed_script_url' —
     *   another active plugin may hook this filter to point exported
     *   snippets at its own script instead)
     * SWIFFLE_V_CSS: version of the css for the cache handling
     * SWIFFLE_AJAX_URL: ajax URL
     * SWIFFLE_WOO_ON: true if WooCommerce is installed and activated
     * SWIFFLE_INTL: Array of English to Local sentences translations
     * bx() and bxd() functions to safely encapsulate data in base64 in URLs
     * _swiffle__(): translate function
     * 
     * @since    1.0.0
     */
    public function enqueue_swiffle_globals(){
        // Every value below is base64-encoded purely to pass it safely
        // into a JS string literal via plain string concatenation — none
        // of it is secret or executable, it's URLs, paths and translation
        // JSON that may contain quotes/special characters. bxd() decodes
        // it client-side back into ordinary text/JSON.
        $js = [];
        $js[] = "var SWIFFLE_AJAX_URL = '" . base64_encode(admin_url('admin-ajax.php')) . "';";
        $js[] = "var SWIFFLE_CLI_CS_DIR = '" . base64_encode(SWIFFLE_CLI_CS_DIR) . "';";
        $js[] = "var SWIFFLE_CLI_JS_DIR = '" . base64_encode(SWIFFLE_CLI_JS_DIR) . "';";
        $embed_script_url = apply_filters('swiffle_embed_script_url', SWIFFLE_CLI_JS_DIR . 'swifflegrid.js');
        $js[] = "var SWIFFLE_EMBED_SCRIPT_URL = '" . base64_encode($embed_script_url) . "';";
        // Scripts of the optional setup bar added to exported embed code (js/swiffle_setup_bar.js). Filterable via
        // 'swiffle_setup_bar_scripts' so that other code can add files that register more settings in the bar.
        $setup_bar_scripts = apply_filters('swiffle_setup_bar_scripts', [SWIFFLE_CLI_JS_DIR . 'swiffle_setup_bar.js']);
        $js[] = "var SWIFFLE_SETUP_BAR_SCRIPTS = '" . base64_encode(wp_json_encode(array_values(array_map('esc_url_raw', (array) $setup_bar_scripts)))) . "';";
        $js[] = "var SWIFFLE_CACHE_VERSION = '" . SWIFFLE_PLUGIN_VERSION . "';";
        $woo_on = class_exists('WooCommerce') && function_exists('is_plugin_active') && is_plugin_active('woocommerce/woocommerce.php') ? 'true' : 'false';
        $js[] = "var SWIFFLE_WOO_ON = " . $woo_on . ";";
        $js[] = 'var bx = str => btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) => String.fromCharCode(\'0x\' + p1)));
    var bxd = str => decodeURIComponent(atob(str).split(\'\').map(c => \'%\' + (\'00\' + c.charCodeAt(0).toString(16)).slice(-2)).join(\'\'));';

        // ---------------------------------------------------------
        // 1) Gutenberg bloc translation for render
        // ---------------------------------------------------------
        if ( is_admin() ) {
            // Broadcasts the ambient locale this call relies on (no
            // explicit switch here) — see the identical extension point
            // fired a few lines below for why this is needed.
            do_action( 'swiffle_locale_switched', get_locale() );
            $swiffleIntl = Swiffle_Utilities::build_intl();
        } else {
            $swiffleIntl = [];
        }

        $intl_encoded = base64_encode(wp_json_encode($swiffleIntl));
        $js[] = "var SWIFFLE_INTL = JSON.parse(bxd('" . $intl_encoded . "'));";
        $js[] = "window._swiffle__ = (t, d = null) => SWIFFLE_INTL[t] || t;";

        // ---------------------------------------------------------
        // 2) Site language translations (for Gutenberg setting side)
        // ---------------------------------------------------------
        if ( is_admin() ) {
            $site_locale = get_option('WPLANG') ?: 'en_US';
            if ( ! preg_match( '/^[a-zA-Z]{2,3}(_[a-zA-Z]{2,4})?$/', $site_locale ) ) {
                $site_locale = 'en_US';
            }

            // Extension point: broadcasts the locale this call is actually
            // building its translation table in, since get_locale()/
            // determine_locale() don't reliably reflect it here — a no-op
            // by default, nothing happens unless something hooks in. Same
            // reasoning as the identical call in handlers/get/get_get_intl.php.
            do_action( 'swiffle_locale_switched', $site_locale );

            switch_to_locale( $site_locale );
            $mo_file = SWIFFLE_SRV_PL_DIR . 'languages/swiffle-grid-embed-data-anywhere-' . $site_locale . '.mo';

            if ( file_exists($mo_file) ) {
                unload_textdomain('swiffle-grid-embed-data-anywhere');
                load_textdomain('swiffle-grid-embed-data-anywhere', $mo_file);
            }

            $swiffleIntlSite = Swiffle_Utilities::build_intl();
            restore_previous_locale();

            $intl_site_encoded = base64_encode(wp_json_encode($swiffleIntlSite));
            $js[] = "var SWIFFLE_INTL_SITE = JSON.parse(bxd('" . $intl_site_encoded . "'));";
            $js[] = "window._swiffle_site__ = (t, d = null) => SWIFFLE_INTL_SITE[t] || t;";
        }

        // JS injection
        wp_register_script('swiffle-globals', '', [], SWIFFLE_PLUGIN_VERSION, true);
        wp_enqueue_script('swiffle-globals');
        wp_add_inline_script('swiffle-globals', implode("\n", $js));

    }
}
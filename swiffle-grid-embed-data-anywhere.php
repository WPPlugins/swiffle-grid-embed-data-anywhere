<?php
/*
Plugin Name:       Swiffle Grid – Flip & Swipe Cards from Posts, CSV, Excel & RSS
Description:       Any source. Any view. Anywhere. Swipe & flip grids from WordPress posts, CSV, XLSX and RSS/YouTube feeds — in Gutenberg or Elementor.
Plugin URI:        https://swiffle-grid.com
Version:           1.22
Requires at least: 6.3
Requires PHP:      8.0
Author:            CharmettesBros
License:           GPL-3.0-or-later
License URI:       https://www.gnu.org/licenses/gpl-3.0.html
Text Domain:       swiffle-grid-embed-data-anywhere
Domain Path:       /languages
*/

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/*
 * Constants PATHs & URLs
 */
define( 'SWIFFLE_PLUGIN_FILE', __FILE__ );
// Read straight from the plugin header's own version field above
define( 'SWIFFLE_PLUGIN_VERSION', get_file_data( __FILE__, [ 'Version' => 'Version' ] )['Version'] );
if (!defined('SWIFFLE_SRV_PL_DIR')){
    define( 'SWIFFLE_SRV_PL_DIR', plugin_dir_path( __FILE__ ) );
}
define( 'SWIFFLE_SRV_LG_DIR', dirname( plugin_basename( __FILE__ ) ) . '/languages/');
define( 'SWIFFLE_CLI_PL_DIR', plugin_dir_url ( __FILE__ ) );
define( 'SWIFFLE_CLI_IM_DIR', SWIFFLE_CLI_PL_DIR . 'img/' );
define( 'SWIFFLE_SRV_IM_DIR', SWIFFLE_SRV_PL_DIR . 'img/' );
define( 'SWIFFLE_CLI_JS_DIR', SWIFFLE_CLI_PL_DIR . 'js/' );
define( 'SWIFFLE_CLI_BK_DIR', SWIFFLE_CLI_PL_DIR . 'blocks/' );
define( 'SWIFFLE_CLI_CS_DIR', SWIFFLE_CLI_PL_DIR. 'css/' );

/**
 * The .mo/.po files are bundled (not left to WordPress.org's community
 * translation system) because of a feature that system fundamentally can't
 * serve: each individual Swiffle Grid block can request its own display
 * language via its "blockLang" setting, independently of the site's own
 * configured locale — e.g. an English-language site can still embed one
 * block that renders in German. translate.wordpress.org only ever supplies
 * the SITE's single active locale to core's auto-loader; it has no notion
 * of a per-block override. Concretely, get_get_intl.php's handling of the
 * per-request "locale" parameter (switch_to_locale() + load_textdomain()
 * against a specific requested .mo file) depends on that exact .mo file
 * existing locally, for every supported language, regardless of the site's
 * own locale — so the files must ship with the plugin, not be left to
 * central translation delivery.
 *
 * This manual load_plugin_textdomain() call, specifically, is a smaller,
 * separate concern: it only loads the plugin's OWN ambient-locale strings
 * (e.g. admin settings page UI), which WordPress core auto-loads instead
 * once a plugin is hosted on translate.wordpress.org. For any site not
 * pulling translations from there, core has nothing to auto-load, so this
 * call is kept, hooked on init as recommended; it becomes a harmless no-op
 * once core's own automatic loading takes over.
 */
if (!function_exists('swiffle_load_po')) {
    function swiffle_load_po(){
        load_plugin_textdomain(
            'swiffle-grid-embed-data-anywhere',
            false,
            basename(dirname(__FILE__)) . '/languages'
        );
    }
    add_action( 'init', 'swiffle_load_po' );
}


/**
 * Minimal XLSX (Excel) file reader (core/class_swiffle_xlsx_reader.php) —
 * an original implementation; no third-party library is bundled.
 */
if ( ! class_exists( 'Swiffle_Xlsx_Reader' ) ) {
    require_once SWIFFLE_SRV_PL_DIR . 'core/class_swiffle_xlsx_reader.php';
}


/**
 * GLOBALS (JS variables)
 */
require_once SWIFFLE_SRV_PL_DIR . 'frontend/class_swiffle_globals.php';
$swiffle_globals = new Swiffle_Globals();
add_action('wp_enqueue_scripts', [$swiffle_globals, 'enqueue_swiffle_globals']);
add_action('admin_enqueue_scripts', [$swiffle_globals, 'enqueue_swiffle_globals']);


/**
 * UTILITIES (off autoload)
 */
require_once SWIFFLE_SRV_PL_DIR . 'core/class_swiffle_utilities.php';

/**
 * DISPATCHER + SOURCE LOADER (off autoload)
 * These two classes do NOT follow the autoloader naming convention.
 */
require_once SWIFFLE_SRV_PL_DIR . 'handlers/source/class_swiffle_getposts.php';
require_once SWIFFLE_SRV_PL_DIR . 'handlers/source/class_swiffle_source_loader.php';



/**
 * AUTOLOADER (loads all Swiffle_Handler_* classes automatically)
 */
require_once SWIFFLE_SRV_PL_DIR . 'swiffle_autoload.php';

/**
 * API CORE + ROUTER (off autoload)
 */
require_once SWIFFLE_SRV_PL_DIR . 'includes/api/swiffle_api_router.php';
require_once SWIFFLE_SRV_PL_DIR . 'includes/api/class_swiffle_api_core.php';

// Constructor registers both hooks it needs (init -> swiffle_endpoint,
// template_redirect -> swiffle_broker) — a single instance is enough,
// creating more would just fire those hooks redundantly per request.
new Swiffle_Api_Core();

// Data sources beyond the built-in ones, and any action this router has
// no case for, are reached through the 'swiffle_api_route' and
// 'swiffle_getposts_source' filters; with nothing hooked, the dispatchers
// fall through cleanly.


/**
 * Enqueue front + editor assets for Swiffle Grid
 */
function swiffle_register_assets() {

    // JS global (swifflegrid.js) — safe to defer: it defines the
    // <swiffle-grid> custom element, which upgrades automatically via the
    // browser's own CustomElementRegistry once defined, regardless of
    // whether matching tags already exist in the DOM by then.
    wp_enqueue_script(
        'swifflegrid_js',
        SWIFFLE_CLI_JS_DIR . 'swifflegrid.js',
        array(),
        SWIFFLE_PLUGIN_VERSION,
        array( 'strategy' => 'defer', 'in_footer' => true )
    );

    // Small editor/base stylesheet (block control label sizing + a
    // .hidden helper).
    wp_enqueue_style(
        'swiffle_editor_css',
        SWIFFLE_CLI_CS_DIR . 'swiffle_editor.css',
        array(),
        SWIFFLE_PLUGIN_VERSION
    );
}

// Front-end
add_action( 'wp_enqueue_scripts', 'swiffle_register_assets' );

// Gutenberg editor (admin + front)
add_action( 'enqueue_block_assets', 'swiffle_register_assets' );

// Admin as a visitor on front
add_action( 'admin_enqueue_scripts', 'swiffle_register_assets' );


/**
 * One-time default for swiffle_adm_block_api_v3, computed from the WP
 * core version running at activation time — add_option() only writes if
 * the key doesn't already exist, so this never overrides a choice the
 * site owner (or a previous activation) already made via the settings
 * page toggle.
 *
 * WP >= 7.0 gets apiVersion 3 by default; older versions get the
 * long-stable apiVersion 2. WordPress core's iframe-based block editor,
 * required for apiVersion 3 blocks to render their editor UI correctly,
 * only becomes reliable from WP 7.0 onward. Keep this threshold in sync
 * with WordPress core's own iframe-editor rollout rather than lowering
 * it on assumption.
 */
register_activation_hook( __FILE__, function () {
    global $wp_version;
    $default = version_compare( $wp_version, '7.0', '>=' ) ? '1' : '';
    add_option( 'swiffle_adm_block_api_v3', $default );
} );

/**
 * Registers the GUTENBERG block. Behind the scenes, it registers also all
 * assets so they can be enqueued through the block editor in the
 * corresponding context.
 *
 * @see https://developer.wordpress.org/reference/functions/register_block_type/
 *
 * Reads from the plugin root's block.json (apiVersion 3, iframe editor) by
 * default, or from block-v2/swiffle-metadata.json (apiVersion 2, stable
 * default since WP 5.6) when the swiffle_adm_block_api_v3 setting is off —
 * see swiffle_admin.php. Both declare the exact same block name, so
 * switching this setting never affects already-published pages: only which
 * implementation currently backs that name.
 *
 * The apiVersion-2 metadata file is deliberately NOT registered via its file
 * path: WordPress core's register_block_type_from_metadata() only reads a
 * metadata file when the given path literally ends in "block.json" —
 * anything else is treated as a directory and gets '/block.json' appended,
 * which silently fails to resolve for a differently-named file (confirmed
 * against this exact WordPress version's wp-includes/blocks.php). Reading
 * and decoding the JSON ourselves, then passing the block NAME + a settings
 * array to register_block_type() — register_block_type_from_metadata() is
 * only used for a *file path* argument; a name + args array goes straight
 * to WP_Block_Type_Registry::register() — resolves this without changing
 * behavior on either code path. The apiVersion/name/title/category/
 * description/example/supports/textdomain/attributes → api_version/name/
 * title/category/description/example/supports/textdomain/attributes
 * mapping below matches the same property_mappings table
 * register_block_type_from_metadata() itself uses.
 */
function swiffle_create_block_init() {
    $use_v3 = get_option( 'swiffle_adm_block_api_v3' ) === '1';

    if ( $use_v3 ) {
        register_block_type(
            __DIR__ . '/block.json',
            array(
                'render_callback' => 'swiffle_render_block',
            )
        );
        return;
    }

    $metadata_path = __DIR__ . '/block-v2/swiffle-metadata.json';
    if ( ! file_exists( $metadata_path ) ) {
        return;
    }
    $metadata = json_decode( file_get_contents( $metadata_path ), true );
    if ( ! is_array( $metadata ) || empty( $metadata['name'] ) ) {
        return;
    }
    // The apiVersion-3 path above goes through WordPress core's own
    // register_block_type_from_metadata(), which already applies the core
    // 'block_type_metadata' filter to the raw decoded JSON before mapping
    // it to registration args. This path builds that args array itself
    // (see the docblock above), so it applies the same core filter by hand
    // here — letting additional code extend either registration path's
    // attribute schema through one standard WordPress hook.
    $metadata = apply_filters( 'block_type_metadata', $metadata );

    $editor_style_handle = 'swiffle-editor-style-v2';
    wp_register_style(
        $editor_style_handle,
        SWIFFLE_CLI_PL_DIR . 'build/swiffle/index.css',
        array(),
        SWIFFLE_PLUGIN_VERSION
    );

    register_block_type(
        $metadata['name'],
        array(
            'api_version'           => $metadata['apiVersion'],
            'title'                 => $metadata['title'],
            'category'              => $metadata['category'],
            'description'           => $metadata['description'],
            'example'               => $metadata['example'],
            'supports'              => $metadata['supports'],
            'textdomain'            => $metadata['textdomain'],
            'attributes'            => $metadata['attributes'],
            'editor_script_handles' => array( 'swiffle-editor' ),
            'editor_style_handles'  => array( $editor_style_handle ),
            'render_callback'       => 'swiffle_render_block',
        )
    );
}
add_action( 'init', 'swiffle_create_block_init' );

add_action('init', function() {
    wp_register_script(
        'swiffle-editor',
        plugins_url('build/swiffle/index.js', __FILE__),
        [
            'wp-blocks',
            'wp-element',
            'wp-components',
            'wp-i18n',
            'wp-editor',
            'wp-block-editor',
            'wp-media-utils', // MediaUpload / MediaUploadCheck (CSV/XLSX file picker in DataPanel)
            'wp-hooks' // swiffle.dataSourceOptions filter (any plugin can extend the Data source list)
        ],
        SWIFFLE_PLUGIN_VERSION,
        false // loaded in <head>, deliberately: the block editor needs this registered before it renders its own UI
    );
});

function swiffle_render_block( $attributes ) {

    // 1. bloc ID
    $block_id = $attributes['blockid'] ?? uniqid('swf_');

    // Safety net: the editor normally fills "proxy" in itself, via a
    // handshake with the running web component, shortly after a block is
    // first inserted (see edit.js) — but that round-trip can take several
    // seconds, and a save that happens before it completes persists an
    // empty proxy permanently, with nothing on the front end to self-heal
    // it afterward. Defaulting to this site's own URL here covers that
    // race without changing the editor-side auto-detect at all — it's
    // also the correct value for the overwhelming majority of blocks
    // anyway, since "proxy" only needs to differ from home_url() for the
    // deliberate remote-embed use case.
    if ( empty( $attributes['proxy'] ) ) {
        $attributes['proxy'] = home_url();
    }

    // 2. Rebuild datak from attributs
    $datakl = [];
    foreach ($attributes as $k => $v) {
        $datakl[strtolower($k)] = is_bool($v) ? ($v ? 'true' : 'false') : $v;
    }
    $datak = base64_encode(wp_json_encode($datakl));

    // 3. New container with datak
    return '<div class="swiffle-blockBody" data-id="' . esc_attr($block_id) . '" data-datak="' . esc_attr($datak) . '"></div>';
}

/**
 * ELEMENTOR WIDGET
 */
add_action( 'elementor/widgets/register', function( $widgets_manager ) {
    if ( defined( 'ELEMENTOR_PATH' ) && class_exists( \Elementor\Plugin::class ) ) {
        require_once SWIFFLE_SRV_PL_DIR . 'includes/elementor/widget_swiffle_grid.php';
        $widgets_manager->register(
            new \Swiffle\Elementor\Swiffle_Grid_Elementor_Widget()
        );
    }
}, 10, 1 );

add_action( 'elementor/editor/after_enqueue_styles', function() {
    wp_enqueue_style(
        'swiffle-editor-elementor-style',
        SWIFFLE_CLI_PL_DIR . 'includes/elementor/editor.css',
        [],
        SWIFFLE_PLUGIN_VERSION
    );
});


add_action( 'elementor/editor/after_enqueue_scripts', function() {
    if ( ! defined( 'ELEMENTOR_PATH' ) || ! class_exists( \Elementor\Plugin::class ) ) return;
    if ( ! \Elementor\Plugin::$instance->editor->is_edit_mode() ) return;
    wp_enqueue_script(
        'swiffle-elementor-editor-js',
        SWIFFLE_CLI_PL_DIR . 'includes/elementor/editor.js',
        ['jquery', 'elementor-editor'],
        /*filemtime( plugin_dir_path(__FILE__) . 'includes/elementor/editor.js' ),*/
        SWIFFLE_PLUGIN_VERSION,
        true
    );
} );

// The widget's own render() output (including the .swiffle-embed-wrap
// panel built in widget_swiffle_grid.php) lives inside Elementor's
// *preview iframe* — a separate document from the top-level editor page
// the enqueue above reaches. Without this, editor.js's embed-code panel
// script (includes/elementor/editor.js) never finds .swiffle-embed-wrap
// and the textarea stays empty in both "Full page" and "HTML block"
// modes. Re-enqueuing the same file here is safe: its device-visibility
// half no-ops harmlessly inside the preview iframe (window.elementor
// isn't defined there), and 'elementor-editor' isn't a registered handle
// in this context, so it's left off the dependency list.
add_action( 'elementor/preview/enqueue_scripts', function() {
    wp_enqueue_script(
        'swiffle-elementor-editor-js',
        SWIFFLE_CLI_PL_DIR . 'includes/elementor/editor.js',
        ['jquery'],
        SWIFFLE_PLUGIN_VERSION,
        true
    );
} );

add_action( 'elementor/init', function() {
    // Only if Elementor activated
    if ( defined( 'ELEMENTOR_PATH' ) && class_exists( \Elementor\Plugin::class ) ) {
        \Elementor\Plugin::instance()->elements_manager->add_category(
            'swiffle_category',
            [
                'title' => __( 'Swiffle', 'swiffle-grid-embed-data-anywhere' ),
                'icon'  => 'fa fa-table',
            ],
            0
        );
    }
});

// The widget registers on elementor/widgets/register, which only exists since
// Elementor 3.5 — on an older Elementor that hook never fires and the widget
// silently never appears, with nothing telling the admin why.
add_action( 'admin_notices', function() {
    if ( ! current_user_can( 'activate_plugins' ) ) return;
    if ( ! defined( 'ELEMENTOR_VERSION' ) ) return; // Elementor not active
    if ( version_compare( ELEMENTOR_VERSION, '3.5', '>=' ) ) return;

    printf(
        '<div class="notice notice-warning is-dismissible"><p>%s</p></div>',
        sprintf(
            /* translators: %s: currently installed Elementor version */
            esc_html__( 'Swiffle Grid requires Elementor 3.5 or higher for its widget to appear in the editor. Your current Elementor version is %s — please update Elementor.', 'swiffle-grid-embed-data-anywhere' ),
            esc_html( ELEMENTOR_VERSION )
        )
    );
} );

/**
 * Swiffle grid useful links in plugin menu
 */
add_filter('plugin_action_links_' . plugin_basename(__FILE__), 'swiffle_grid_plugin_links');
function swiffle_grid_plugin_links($links) {
    $custom_links = [
        '<a href="' . esc_url( admin_url('admin.php?page=swiffle_adm_settings') ) . '">'. esc_html__( 'Swiffle Settings', 'swiffle-grid-embed-data-anywhere' ) . '</a>'
    ];
    return array_merge($custom_links, $links);
}

/**
 * WELCOME BANNER & THANKS
 */
register_activation_hook( __FILE__, 'swiffle_grid_activate' );
function swiffle_grid_activate() {
    // Skip when bulk-activating several plugins at once
    // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- fires only via WordPress core's own plugin-activation flow (register_activation_hook), which already requires the 'activate_plugins' capability; not a publicly-reachable endpoint.
    if ( isset( $_GET['activate-multi'] ) ) {
        return;
    }
    set_transient( 'swiffle_show_welcome_notice', true, 60 );
}

add_action( 'admin_notices', 'swiffle_welcome_notice' );
function swiffle_welcome_notice() {
    if ( ! get_transient( 'swiffle_show_welcome_notice' ) ) {
        return;
    }
    delete_transient( 'swiffle_show_welcome_notice' ); // ne s'affiche qu'une fois
    ?>
    <div class="notice notice-success is-dismissible" style="padding:16px 20px;">
        <p style="font-size:15px;margin:0 0 6px;"><strong><?php esc_html_e( 'Swiffle Grid is activated!', 'swiffle-grid-embed-data-anywhere' ); ?></strong></p>
        <p style="margin:0 0 14px;"><?php esc_html_e( 'See it in action in one click: we create a draft page with a grid of your posts as flip and swipe cards. You can then add the Swiffle Grid block to any page the same way.', 'swiffle-grid-embed-data-anywhere' ); ?></p>
        <p style="margin:0;">
            <?php echo wp_kses_post( swiffle_demo_page_button() ); ?>
            &nbsp; <a href="<?php echo esc_url( admin_url( 'admin.php?page=swiffle_adm_settings&swiffle_welcome=1' ) ); ?>"><?php esc_html_e( 'Settings', 'swiffle-grid-embed-data-anywhere' ); ?></a>
        </p>
    </div>
    <?php
}

/**
 * REVIEW REMINDER
 *
 * A dismissible admin notice inviting the site owner to rate the plugin on
 * WordPress.org. Shown only to administrators, only once the plugin has been
 * installed for SWIFFLE_REVIEW_DELAY_DAYS days AND the plugin is actually in
 * use (see swiffle_review_site_uses_grid()) — someone who never used the
 * plugin is never asked. "Maybe later" snoozes it, "Leave a review" and
 * "Don't show again" hide it for good. Choices are stored per user.
 */
define( 'SWIFFLE_REVIEW_DELAY_DAYS', 14 );
define( 'SWIFFLE_REVIEW_SNOOZE_DAYS', 30 );
define( 'SWIFFLE_REVIEW_URL', 'https://wordpress.org/support/plugin/swiffle-grid-embed-data-anywhere/reviews/#new-post' );

// Install date: written on the first admin load (also covers sites that
// already had the plugin before this reminder existed). add_option() never
// overwrites an existing value.
add_action( 'admin_init', 'swiffle_review_record_install_date' );
function swiffle_review_record_install_date() {
    if ( ! get_option( 'swiffle_installed_at' ) ) {
        add_option( 'swiffle_installed_at', time(), '', false );
    }
}

/**
 * Whether the plugin is actually in use on this site:
 *  - at least one remote site is authorized for embeds (a grid can live only
 *    on an external site, its source draft page long deleted — the whitelist
 *    entry is the lasting trace of that use), or
 *  - at least one published grid exists (Gutenberg block or Elementor widget).
 * The database lookup is cached for a day: the reminder is not time-critical.
 */
function swiffle_review_site_uses_grid() {
    if ( '' !== trim( (string) get_option( 'swiffle_remote_url', '' ) ) ) {
        return true;
    }

    $cached = get_transient( 'swiffle_review_in_use' );
    if ( false !== $cached ) {
        return '1' === $cached;
    }

    global $wpdb;
    // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- single LIMIT 1 lookup, result cached in a transient for a day.
    $found = (bool) $wpdb->get_var(
        $wpdb->prepare(
            "SELECT ID FROM {$wpdb->posts} WHERE post_status = 'publish' AND post_content LIKE %s LIMIT 1",
            '%' . $wpdb->esc_like( '<!-- wp:swiffle/swiffle-grid' ) . '%'
        )
    );
    if ( ! $found ) {
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- single LIMIT 1 lookup, result cached in a transient for a day.
        $found = (bool) $wpdb->get_var(
            $wpdb->prepare(
                "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_elementor_data' AND meta_value LIKE %s LIMIT 1",
                '%' . $wpdb->esc_like( '"widgetType":"swiffle_grid"' ) . '%'
            )
        );
    }

    set_transient( 'swiffle_review_in_use', $found ? '1' : '0', DAY_IN_SECONDS );
    return $found;
}

add_action( 'admin_notices', 'swiffle_review_notice' );
function swiffle_review_notice() {
    if ( ! current_user_can( 'manage_options' ) ) {
        return;
    }
    $user_id = get_current_user_id();
    if ( get_user_meta( $user_id, 'swiffle_review_dismissed', true ) ) {
        return;
    }
    $snooze_until = (int) get_user_meta( $user_id, 'swiffle_review_snooze_until', true );
    if ( $snooze_until && time() < $snooze_until ) {
        return;
    }
    $installed_at = (int) get_option( 'swiffle_installed_at' );
    if ( ! $installed_at || time() - $installed_at < SWIFFLE_REVIEW_DELAY_DAYS * DAY_IN_SECONDS ) {
        return;
    }
    if ( ! swiffle_review_site_uses_grid() ) {
        return;
    }

    $action_url = function ( $choice ) {
        return wp_nonce_url( add_query_arg( 'swiffle_review', $choice ), 'swiffle_review_' . $choice );
    };
    ?>
    <div class="notice notice-info">
        <p><?php esc_html_e( 'You have been using Swiffle Grid for a while. If it is useful to you, a review on WordPress.org would help us a lot.', 'swiffle-grid-embed-data-anywhere' ); ?></p>
        <p>
            <a class="button button-primary" href="<?php echo esc_url( $action_url( 'rate' ) ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Leave a review', 'swiffle-grid-embed-data-anywhere' ); ?></a>
            <a class="button" href="<?php echo esc_url( $action_url( 'later' ) ); ?>"><?php esc_html_e( 'Maybe later', 'swiffle-grid-embed-data-anywhere' ); ?></a>
            <a href="<?php echo esc_url( $action_url( 'never' ) ); ?>" style="margin-left:8px;"><?php esc_html_e( "Don't show again", 'swiffle-grid-embed-data-anywhere' ); ?></a>
        </p>
    </div>
    <?php
}

add_action( 'admin_init', 'swiffle_review_handle_choice' );
function swiffle_review_handle_choice() {
    if ( ! isset( $_GET['swiffle_review'] ) ) {
        return;
    }
    $choice = sanitize_key( wp_unslash( $_GET['swiffle_review'] ) );
    if ( ! in_array( $choice, array( 'rate', 'later', 'never' ), true ) ) {
        return;
    }
    check_admin_referer( 'swiffle_review_' . $choice );
    if ( ! current_user_can( 'manage_options' ) ) {
        return;
    }

    $user_id = get_current_user_id();
    if ( 'later' === $choice ) {
        update_user_meta( $user_id, 'swiffle_review_snooze_until', time() + SWIFFLE_REVIEW_SNOOZE_DAYS * DAY_IN_SECONDS );
    } else {
        update_user_meta( $user_id, 'swiffle_review_dismissed', 1 );
    }

    if ( 'rate' === $choice ) {
        // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- fixed external URL: the plugin's review form on WordPress.org.
        wp_redirect( SWIFFLE_REVIEW_URL );
        exit;
    }
    wp_safe_redirect( remove_query_arg( array( 'swiffle_review', '_wpnonce' ) ) );
    exit;
}

/**
 * Admin
 */
require_once SWIFFLE_SRV_PL_DIR . 'swiffle_admin.php';

/**
 * Onboarding (one-click demo page) and deactivation feedback
 */
require_once SWIFFLE_SRV_PL_DIR . 'includes/onboarding.php';
require_once SWIFFLE_SRV_PL_DIR . 'includes/deactivation-feedback.php';

/**
 * Swiffle blocks category
 */
add_filter('block_categories_all', function($categories) {
    $categories[] = [
        'slug'  => 'swiffle_category',
        'title' => __('Swiffle', 'swiffle-grid-embed-data-anywhere'),
    ];
    return $categories;
});
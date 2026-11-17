<?php
if (!defined('ABSPATH')) exit;

/**
 * Swiffle Grid — admin
 * All Swiffle Grid setup options are here.
 */

// ═══════════════════════════════════════════════════════════════════
// SWIFFLE_ADMIN CLASS
// ═══════════════════════════════════════════════════════════════════

if ( ! class_exists( 'Swiffle_Admin' ) ) :

class Swiffle_Admin {

    private static $instance = null;

    private function __construct() {
        add_action('admin_menu',             [$this, 'swiffle_adm_add_admin_menu']);
        add_action('admin_init',             [$this, 'swiffle_adm_register_settings']);
        add_action('admin_enqueue_scripts',  [$this, 'swiffle_adm_enqueue_admin_script']);
    }

    public static function get_instance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    // ─── Admin menu ────────────────────────────────────────────────

    public function swiffle_adm_add_admin_menu() {
        $icon_path = SWIFFLE_SRV_IM_DIR . 'logo_swiffle_grid.svg';
        $icon_svg  = file_exists( $icon_path ) ? file_get_contents( $icon_path ) : '';
        add_menu_page(
            'Swiffle Grid',
            'Swiffle Grid',
            'manage_options',
            'swiffle_adm_settings',
            [self::get_instance(), 'swiffle_adm_settings_page'],
            'data:image/svg+xml;base64,' . base64_encode($icon_svg),
            58.9
        );
    }

    // ─── Settings registration ─────────────────────────────────────

    public function swiffle_adm_register_settings() {
        // Base settings
        register_setting(
            'swiffle_adm_options_group',
            'swiffle_remote_url',
            [
                'type'              => 'string',
                'sanitize_callback' => function ($input) {
                    // The settings page renders one row per URL, each row
                    // submitting `swiffle_remote_url[<row_key>][url]` and
                    // `swiffle_remote_url[<row_key>][scope][]` together —
                    // row_key is an arbitrary, JS-assigned string, so rows
                    // can be added/removed freely without needing to stay
                    // sequential.
                    //
                    // Each entry is stored as a comma-separated list, with
                    // an optional explicit source scope appended per entry
                    // as "~LETTERS" (e.g. "https://example.com/~AX"
                    // authorizes only Articles + XLSX for that URL remotely
                    // — see swiffle_scope_letter_for_source() in
                    // class_swiffle_api_core.php for what each letter maps
                    // to). No "~" at all means nothing is authorized
                    // remotely for that entry.
                    $allowed_letters = array_keys( apply_filters( 'swiffle_scope_options', [
                        'A' => '', 'X' => '', 'C' => '', 'R' => '',
                    ] ) );

                    // WordPress core runs a registered sanitize_callback
                    // TWICE per save: once explicitly in options.php, then
                    // again inside update_option()'s own internal
                    // sanitize_option() call — the second time around,
                    // $input is this very function's OWN previously
                    // sanitized string output rather than the raw posted
                    // array. Normalize both possible shapes into the same
                    // [url, scope[]] row format up front, then validate
                    // every row identically regardless of where it came
                    // from — a direct update_option() call with an
                    // attacker-controlled string must be re-validated
                    // exactly like the array case, never assumed
                    // already-safe just because it's a string.
                    $rows = [];
                    if (is_array($input)) {
                        foreach ($input as $row) {
                            if (!is_array($row)) {
                                continue;
                            }
                            $rows[] = [
                                'url'   => (string) ($row['url'] ?? ''),
                                'scope' => (isset($row['scope']) && is_array($row['scope'])) ? $row['scope'] : [],
                            ];
                        }
                    } elseif (is_string($input)) {
                        foreach (explode(',', $input) as $entry) {
                            $entry = trim($entry);
                            if ($entry === '') {
                                continue;
                            }
                            $parts = explode('~', $entry, 2);
                            $rows[] = [
                                'url'   => $parts[0],
                                'scope' => isset($parts[1]) ? str_split($parts[1]) : [],
                            ];
                        }
                    }

                    $clean_urls = [];
                    foreach ($rows as $row) {
                        $url = esc_url_raw(trim($row['url']), ['http', 'https']);
                        if ($url === '') {
                            continue;
                        }
                        $scope = '';
                        foreach ($row['scope'] as $letter) {
                            $letter = sanitize_text_field($letter);
                            if (in_array($letter, $allowed_letters, true) && strpos($scope, $letter) === false) {
                                $scope .= $letter;
                            }
                        }
                        $clean_urls[] = $url . ($scope !== '' ? '~' . $scope : '');
                    }
                    return implode(',', $clean_urls);
                }
            ]
        );

        register_setting('swiffle_adm_options_group', 'swiffle_adm_block_api_v3', [
            'type'              => 'string',
            'sanitize_callback' => function ($input) {
                // Whitelist the exact checkbox value the settings form
                // submits (see the <input type="checkbox" ... value="1">
                // below) rather than accepting any non-empty input.
                return $input === '1' ? '1' : '';
            },
        ]);

        do_action('swiffle_extend_register_settings');
    }

    // ─── Script / style enqueue ────────────────────────────────────

    public function swiffle_adm_enqueue_admin_script($hook) {
        $screen = get_current_screen();
        if (!$screen || $screen->id !== 'toplevel_page_swiffle_adm_settings') {
            return;
        }
        wp_enqueue_script(
            'swiffle_adm_autocomplete',
            SWIFFLE_CLI_JS_DIR . 'swiffle_adm_autocomplete.js',
            [],
            SWIFFLE_PLUGIN_VERSION,
            true
        );
        wp_localize_script('swiffle_adm_autocomplete', 'SwiffleAdmREST', [
            'pagesEndpoint' => esc_url_raw(rest_url('wp/v2/pages')),
        ]);
        wp_enqueue_script(
            'swiffle_adm_remote_urls',
            SWIFFLE_CLI_JS_DIR . 'swiffle_adm_remote_urls.js',
            [],
            SWIFFLE_PLUGIN_VERSION,
            true
        );
        wp_enqueue_style('swiffle_adm_css', SWIFFLE_CLI_CS_DIR . 'swiffle_adm.css', [], SWIFFLE_PLUGIN_VERSION);
    }

    // ─── Settings page rendering ───────────────────────────────────

    public function swiffle_adm_settings_page() {
        $stored_urls = get_option('swiffle_remote_url', '');
        $urls_array  = array_filter(array_map('trim', explode(',', $stored_urls)));

        // Scope letter → label mapping for the per-URL "allowed sources"
        // checkboxes. Lists the data sources this plugin serves; the
        // 'swiffle_scope_options' filter lets additional code add more.
        // Keep the letters in sync with swiffle_scope_letter_for_source()
        // in class_swiffle_api_core.php.
        $swiffle_scope_options = apply_filters('swiffle_scope_options', [
            'A' => __('Articles', 'swiffle-grid-embed-data-anywhere'),
            'X' => __('XLSX files', 'swiffle-grid-embed-data-anywhere'),
            'C' => __('CSV files', 'swiffle-grid-embed-data-anywhere'),
            'R' => __('RSS feeds', 'swiffle-grid-embed-data-anywhere'),
        ]);

        ?>
        <div class="wrap">
            <h1><?php echo esc_html__('Swiffle Settings', 'swiffle-grid-embed-data-anywhere'); ?></h1>
            <?php settings_errors('swiffle_messages'); ?>
            <?php settings_errors('swiffle_messages_invalid'); ?>

            <?php
            // Welcome notice (?swiffle_welcome=...) — shown for any non-empty
            // value. 
            // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- benign display-only flag (shows/hides a welcome banner), no state change; sanitized below.
            if (isset($_GET['swiffle_welcome']) && sanitize_text_field(wp_unslash($_GET['swiffle_welcome'])) !== '') {
                $swiffle_welcome_title = apply_filters(
                    'swiffle_welcome_title',
                    __('Welcome to Swiffle Grid', 'swiffle-grid-embed-data-anywhere') . ' 🎉'
                );
                echo '
                <div class="notice notice-success swiffle-welcome is-dismissible" style="padding:50px;">
                    <div style="display:flex;align-items:center;gap:15px;">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
                            <rect x="0" y="0" width="64" height="64" rx="12" fill="#f0f0f0"/>
                            <g transform="translate(64,0) scale(-1,1)">
                                <ellipse cx="32" cy="58" rx="10" ry="3" fill="#0057b7" opacity="0.2"/>
                                <rect x="10" y="14" width="28" height="36" rx="4" fill="#ffffff" stroke="#0057b7" stroke-width="2"/>
                                <line x1="14" y1="36" x2="30" y2="36" stroke="#0057b7" stroke-width="2"/>
                                <line x1="14" y1="42" x2="24" y2="42" stroke="#0057b7" stroke-width="2"/>
                                <rect x="16" y="10" width="28" height="36" rx="4" fill="#ffffff" stroke="#0057b7" stroke-width="2" transform="rotate(20 32 62)"/>
                                <g transform="scale(1,-1) translate(-2,-68)">
                                    <path d="M22 48 C30 52, 44 40, 46 28" fill="none" stroke="#0057b7" stroke-width="2" marker-end="url(#arrowhead)"/>
                                </g>
                            </g>
                            <defs>
                                <marker id="arrowhead" markerWidth="6" markerHeight="6" refX="3" refY="2.5" orient="auto">
                                    <polygon points="0 0, 6 2.5, 0 5" fill="#0057b7"/>
                                </marker>
                            </defs>
                        </svg>
                        <div>
                            <h2 style="margin:0;font-size:1.4em;">' . esc_html($swiffle_welcome_title) . '</h2>
                            <p style="margin:4px 0 0;">' . esc_html__('Thanks for installing! The fastest way to see what it does: create a demo page, your posts appear as cards right away.', 'swiffle-grid-embed-data-anywhere') . '</p>
                            <p style="margin:14px 0 0;">' . wp_kses_post(swiffle_demo_page_button()) . ' &nbsp; ' . esc_html__('or consult the', 'swiffle-grid-embed-data-anywhere') . ' <a href="https://swiffle-grid.com/prerequisites/" target="_blank" style="text-decoration:underline;">' . esc_html__('documentation', 'swiffle-grid-embed-data-anywhere') . '</a>.</p>
                        </div>
                    </div>
                </div>';
            } elseif (function_exists('swiffle_review_site_uses_grid') && !swiffle_review_site_uses_grid()) {
                // No grid published anywhere yet: keep the shortest path in sight.
                echo '<div class="notice notice-info" style="padding:12px 16px;"><p style="margin:0 0 10px;">'
                    . esc_html__('New to Swiffle Grid? Create a demo page in one click to see your posts as flip and swipe cards.', 'swiffle-grid-embed-data-anywhere')
                    . '</p><p style="margin:0;">' . wp_kses_post(swiffle_demo_page_button()) . '</p></div>';
            } else {
                // Grids already in use: the demo page stays one discreet click away.
                echo '<p style="margin:12px 0 4px;">'
                    . esc_html__('Want a quick example to start from?', 'swiffle-grid-embed-data-anywhere')
                    . ' <a class="button button-secondary" href="' . esc_url(swiffle_demo_page_url()) . '">'
                    . esc_html__('Create a demo page', 'swiffle-grid-embed-data-anywhere') . '</a></p>';
            }

            ?>

            <form method="post" class="swiffle-adm-form" action="options.php">
                <?php settings_fields('swiffle_adm_options_group'); ?>
                <table class="form-table">

                    <!-- ── Remote embed URLs ───────────────────── -->
                    <tr>
                        <th scope="row"><?php echo esc_html__('URLs allowed to embed', 'swiffle-grid-embed-data-anywhere'); ?> :</th>
                        <td>
                            <p class="description"><?php echo esc_html__('The URLs allowed to integrate Swiffle blocks remotely from this server.', 'swiffle-grid-embed-data-anywhere'); ?></p>
                            <div id="swiffle-remote-url-rows">
                                <?php
                                $row_index = 0;
                                $row_entries = !empty($urls_array) ? array_values($urls_array) : [''];
                                foreach ($row_entries as $row_entry):
                                    $row_tilde = strrpos($row_entry, '~');
                                    $row_url   = $row_tilde !== false ? substr($row_entry, 0, $row_tilde) : $row_entry;
                                    $row_scope = $row_tilde !== false ? substr($row_entry, $row_tilde + 1) : '';
                                    $row_key   = 'r' . $row_index;
                                    $row_index++;
                                ?>
                                <div class="swiffle-remote-url-row" style="margin-bottom:14px;padding:10px 12px;background:#f6f7f7;border-radius:4px;">
                                    <div style="display:flex;gap:8px;align-items:center;">
                                        <input type="url" name="swiffle_remote_url[<?php echo esc_attr($row_key); ?>][url]"
                                            value="<?php echo esc_attr($row_url); ?>"
                                            style="width:90%;max-width:480px;" placeholder="https://..." />
                                        <button type="button" class="button swiffle-remove-url-row"><?php echo esc_html__('Remove', 'swiffle-grid-embed-data-anywhere'); ?></button>
                                    </div>
                                    <?php if (strpos($row_url, '*') !== false): ?>
                                        <p class="description" style="color:#b32d2e;margin-top:6px;"><?php echo esc_html__('This address contains "*": every page of every site whose address matches it can show your grids, not only yours. Use "*" only for a host that changes its own address on each load (Google Sites), never for a domain shared by several owners.', 'swiffle-grid-embed-data-anywhere'); ?></p>
                                    <?php endif; ?>
                                    <fieldset style="margin-top:8px;">
                                        <legend style="font-weight:600;margin-bottom:4px;"><?php echo esc_html__('Allowed sources', 'swiffle-grid-embed-data-anywhere'); ?></legend>
                                        <?php foreach ($swiffle_scope_options as $letter => $label): ?>
                                            <label style="display:inline-block;margin-right:14px;">
                                                <input type="checkbox" name="swiffle_remote_url[<?php echo esc_attr($row_key); ?>][scope][]" value="<?php echo esc_attr($letter); ?>"
                                                    <?php checked(strpos($row_scope, $letter) !== false); ?> />
                                                <?php echo esc_html($label); ?>
                                            </label>
                                        <?php endforeach; ?>
                                        <p class="description"><?php echo esc_html__('Only checked sources are exposed to this URL remotely. Leaving all unchecked authorizes nothing.', 'swiffle-grid-embed-data-anywhere'); ?></p>
                                    </fieldset>
                                </div>
                                <?php endforeach; ?>
                            </div>
                            <template id="swiffle-remote-url-row-template">
                                <div class="swiffle-remote-url-row" style="margin-bottom:14px;padding:10px 12px;background:#f6f7f7;border-radius:4px;">
                                    <div style="display:flex;gap:8px;align-items:center;">
                                        <input type="url" data-name-template="swiffle_remote_url[%KEY%][url]"
                                            style="width:90%;max-width:480px;" placeholder="https://..." />
                                        <button type="button" class="button swiffle-remove-url-row"><?php echo esc_html__('Remove', 'swiffle-grid-embed-data-anywhere'); ?></button>
                                    </div>
                                    <fieldset style="margin-top:8px;">
                                        <legend style="font-weight:600;margin-bottom:4px;"><?php echo esc_html__('Allowed sources', 'swiffle-grid-embed-data-anywhere'); ?></legend>
                                        <?php foreach ($swiffle_scope_options as $letter => $label): ?>
                                            <label style="display:inline-block;margin-right:14px;">
                                                <input type="checkbox" data-name-template="swiffle_remote_url[%KEY%][scope][]" value="<?php echo esc_attr($letter); ?>" />
                                                <?php echo esc_html($label); ?>
                                            </label>
                                        <?php endforeach; ?>
                                    </fieldset>
                                </div>
                            </template>
                            <button type="button" class="button" id="swiffle-add-url-row" style="margin-top:8px;"><?php echo esc_html__('+ Add another URL', 'swiffle-grid-embed-data-anywhere'); ?></button>
                        </td>
                    </tr>

                    <tr>
                        <th scope="row"><?php echo esc_html__('Swiffle Grid Pro', 'swiffle-grid-embed-data-anywhere'); ?> :</th>
                        <td>
                            <div class="swiffle_info_mini_block_detail" style="padding:12px 15px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;max-width:480px;">
                                <strong style="font-size:15px;display:block;margin-bottom:6px;">
                                    <?php echo esc_html__('Swiffle Grid Pro', 'swiffle-grid-embed-data-anywhere'); ?>
                                </strong>
                                <p style="margin:0 0 10px 0;font-size:13px;opacity:0.85;">
                                    <?php echo esc_html__('A separate, paid plugin that adds WooCommerce and Custom data source connectors, plus live Google Sheets integration.', 'swiffle-grid-embed-data-anywhere'); ?>
                                </p>
                                <a href="https://swiffle-grid.com/plans" target="_blank"
                                    style="display:inline-block;padding:7px 14px;background:#2563eb;color:white;border-radius:4px;text-decoration:none;font-weight:600;font-size:13px;">
                                    <?php echo esc_html__('View PRO Plans', 'swiffle-grid-embed-data-anywhere'); ?>
                                </a>
                            </div>
                        </td>
                    </tr>

                    <!-- Extension point: additional code can hook here to
                         render its own settings rows in the same table. -->
                    <?php do_action('swiffle_extend_admin_page'); ?>

                    <!-- ── Block editor API version ─────────────────── -->
                    <tr>
                        <th scope="row"><?php echo esc_html__('Use Block API v3 (experimental)', 'swiffle-grid-embed-data-anywhere'); ?> :</th>
                        <td>
                            <input type="checkbox" name="swiffle_adm_block_api_v3" value="1"
                                <?php checked(get_option('swiffle_adm_block_api_v3'), 1); ?> />
                            <p class="description"><?php echo esc_html__('Switches the block editor to the newer Block API v3 (iframe editor), the direction WordPress is moving toward. Turned on automatically for WordPress 7.0+ at activation, off by default on older versions — change it either way at any time without affecting already-published pages.', 'swiffle-grid-embed-data-anywhere'); ?></p>
                        </td>
                    </tr>

                </table>

                <?php submit_button(); ?>
            </form>
        </div>

        <?php
    }

}

Swiffle_Admin::get_instance();

endif; // class_exists Swiffle_Admin


/**
 * Stub — kept for back-compat in case anything references it
 */
function swiffle_load_intl() {
    /* Moved to component */
}
add_action('admin_head', 'swiffle_load_intl');
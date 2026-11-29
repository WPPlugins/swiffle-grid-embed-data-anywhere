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
        add_action('wp_ajax_swiffle_sites_save',   [$this, 'swiffle_adm_ajax_sites_save']);
        add_action('wp_ajax_swiffle_sites_remove', [$this, 'swiffle_adm_ajax_sites_remove']);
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
        // The allow list (swiffle_allowed_sites) is NOT a registered
        // setting of this group on purpose: options.php empties every
        // registered option missing from the posted form, so saving the
        // other settings of the page would wipe it. Each site is saved on
        // its own instead (swiffle_adm_ajax_sites_save()).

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
        wp_add_inline_script(
            'swiffle_adm_remote_urls',
            'var SwiffleAdmSites = ' . wp_json_encode([
                'ajaxUrl' => admin_url('admin-ajax.php'),
                'nonce'   => wp_create_nonce('swiffle_sites'),
                'sites'   => Swiffle_Utilities::allowed_sites(),
                'letters' => $this->swiffle_adm_scope_labels(),
                'i18n'    => [
                    /* translators: %d: number of addresses in the list */
                    'title'      => __('URLs allowed to embed (%d)', 'swiffle-grid-embed-data-anywhere'),
                    /* translators: 1: number of addresses shown, 2: number of addresses in the list */
                    'shown'      => __('%1$d of %2$d shown', 'swiffle-grid-embed-data-anywhere'),
                    'noMatch'    => __('No address matches this filter.', 'swiffle-grid-embed-data-anywhere'),
                    'empty'      => __('No address yet. Add the first site allowed to show your grids.', 'swiffle-grid-embed-data-anywhere'),
                    'edit'       => __('Edit', 'swiffle-grid-embed-data-anywhere'),
                    'remove'     => __('Remove', 'swiffle-grid-embed-data-anywhere'),
                    'save'       => __('Save this site', 'swiffle-grid-embed-data-anywhere'),
                    'cancel'     => __('Cancel', 'swiffle-grid-embed-data-anywhere'),
                    'sources'    => __('Allowed sources', 'swiffle-grid-embed-data-anywhere'),
                    'sourcesTip' => __('Only checked sources are exposed to this URL remotely. Leaving all unchecked authorizes nothing.', 'swiffle-grid-embed-data-anywhere'),
                    'noSource'   => __('Nothing allowed', 'swiffle-grid-embed-data-anywhere'),
                    'star'       => __('This address contains "*": every page of every site whose address matches it can show your grids, not only yours. Use "*" only for a host that changes its own address on each load (Google Sites), never for a domain shared by several owners.', 'swiffle-grid-embed-data-anywhere'),
                    'confirmDel' => __('Remove this address from the list?', 'swiffle-grid-embed-data-anywhere'),
                    'exists'     => __('This address is already in the list.', 'swiffle-grid-embed-data-anywhere'),
                    'invalid'    => __('Enter a full address starting with https:// or http://.', 'swiffle-grid-embed-data-anywhere'),
                    'saved'      => __('Site saved.', 'swiffle-grid-embed-data-anywhere'),
                    'removed'    => __('Removed.', 'swiffle-grid-embed-data-anywhere'),
                    'failed'     => __('The change could not be saved. Reload the page and try again.', 'swiffle-grid-embed-data-anywhere'),
                ],
            ]) . ';',
            'before'
        );
        wp_enqueue_style('swiffle_adm_css', SWIFFLE_CLI_CS_DIR . 'swiffle_adm.css', [], SWIFFLE_PLUGIN_VERSION);
    }

    // ─── Allow list: labels and AJAX saving ────────────────────────

    /**
     * Scope letter → label for the per-URL "allowed sources" checkboxes.
     * The 'swiffle_scope_options' filter lets additional code add more.
     * Keep the letters in sync with swiffle_scope_letter_for_source() in
     * class_swiffle_api_core.php.
     */
    private function swiffle_adm_scope_labels() {
        return apply_filters('swiffle_scope_options', [
            'A' => __('Articles', 'swiffle-grid-embed-data-anywhere'),
            'X' => __('XLSX files', 'swiffle-grid-embed-data-anywhere'),
            'C' => __('CSV files', 'swiffle-grid-embed-data-anywhere'),
            'R' => __('RSS feeds', 'swiffle-grid-embed-data-anywhere'),
        ]);
    }

    private function swiffle_adm_sites_deny() {
        wp_send_json_error(['code' => 'denied'], 403);
    }

    /**
     * Add one site, or change one ('original' = its address before the
     * change). Answers with the whole updated list.
     */
    public function swiffle_adm_ajax_sites_save() {
        if (!check_ajax_referer('swiffle_sites', 'nonce', false) || !current_user_can('manage_options')) {
            $this->swiffle_adm_sites_deny();
        }
        $url      = isset($_POST['url']) ? sanitize_text_field(wp_unslash($_POST['url'])) : '';
        $original = isset($_POST['original']) ? sanitize_text_field(wp_unslash($_POST['original'])) : '';
        $scope    = isset($_POST['scope']) && is_array($_POST['scope'])
            ? array_map('sanitize_text_field', wp_unslash($_POST['scope']))
            : [];
        $site = Swiffle_Utilities::clean_site($url, $scope);
        if ($site === null || !preg_match('#^https?://[^/\s]+#i', $site['url'])) {
            wp_send_json_error(['code' => 'invalid']);
        }
        $sites = Swiffle_Utilities::allowed_sites();
        $index = null;
        foreach ($sites as $i => $s) {
            if ($original !== '' && Swiffle_Utilities::same_site_url($s['url'], $original)) {
                $index = $i;
            } elseif (Swiffle_Utilities::same_site_url($s['url'], $site['url'])) {
                wp_send_json_error(['code' => 'exists', 'url' => $s['url']]);
            }
        }
        if ($index === null) {
            array_unshift($sites, $site);
        } else {
            $sites[$index] = $site;
        }
        wp_send_json_success(['sites' => Swiffle_Utilities::save_allowed_sites($sites), 'url' => $site['url']]);
    }

    public function swiffle_adm_ajax_sites_remove() {
        if (!check_ajax_referer('swiffle_sites', 'nonce', false) || !current_user_can('manage_options')) {
            $this->swiffle_adm_sites_deny();
        }
        $url   = isset($_POST['url']) ? sanitize_text_field(wp_unslash($_POST['url'])) : '';
        $sites = array_values(array_filter(Swiffle_Utilities::allowed_sites(), function ($s) use ($url) {
            return !Swiffle_Utilities::same_site_url($s['url'], $url);
        }));
        wp_send_json_success(['sites' => Swiffle_Utilities::save_allowed_sites($sites)]);
    }

    // ─── Settings page rendering ───────────────────────────────────

    public function swiffle_adm_settings_page() {
        $swiffle_sites = Swiffle_Utilities::allowed_sites();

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
                            <details id="swiffle-allowed-sites" class="swiffle-sites"<?php echo empty($swiffle_sites) ? ' open' : ''; ?>>
                                <summary class="swiffle-sites-summary"><?php
                                    /* translators: %d: number of addresses in the list */
                                    echo esc_html(sprintf(__('URLs allowed to embed (%d)', 'swiffle-grid-embed-data-anywhere'), count($swiffle_sites)));
                                ?></summary>
                                <p class="description"><?php echo esc_html__('The URLs allowed to integrate Swiffle blocks remotely from this server.', 'swiffle-grid-embed-data-anywhere'); ?></p>
                                <p class="description"><?php echo esc_html__('Each site is saved as soon as you click Save this site.', 'swiffle-grid-embed-data-anywhere'); ?></p>
                                <div class="swiffle-sites-bar">
                                    <input type="search" id="swiffle-sites-filter" class="regular-text" autocomplete="off"
                                        placeholder="<?php echo esc_attr__('Filter the list', 'swiffle-grid-embed-data-anywhere'); ?>"
                                        aria-label="<?php echo esc_attr__('Filter the list', 'swiffle-grid-embed-data-anywhere'); ?>" />
                                    <button type="button" class="button" id="swiffle-sites-add"><?php echo esc_html__('+ Add another URL', 'swiffle-grid-embed-data-anywhere'); ?></button>
                                </div>
                                <p class="swiffle-sites-count" id="swiffle-sites-count" aria-live="polite"></p>
                                <div class="swiffle-sites-list" id="swiffle-sites-list"></div>
                                <p class="swiffle-sites-msg" id="swiffle-sites-msg" role="status" aria-live="polite"></p>
                                <noscript><p><?php echo esc_html__('JavaScript is needed to change this list.', 'swiffle-grid-embed-data-anywhere'); ?></p></noscript>
                            </details>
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
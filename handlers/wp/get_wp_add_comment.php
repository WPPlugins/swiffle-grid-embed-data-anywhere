<?php
if (!defined('ABSPATH')) exit;

/**
 * Handler: Add a New WordPress Comment
 *
 */

class Swiffle_Handler_WP_Add_Comment {

    public static function run($jreq) {

        $jreq->params = '';

        // Switch to the block's own language (blockLang/locale), if one was
        // requested and it isn't "wp" (site default — nothing to switch).
        $requested_locale = ( isset($jreq->locale) && is_string($jreq->locale) ) ? $jreq->locale : '';
        $switched_locale = false;

        // "wp" (or nothing specified) means "follow the site's own
        // configured language" — resolve that EXPLICITLY via get_locale()
        // rather than silently relying on whatever locale happens to
        // already be ambient in this specific request context. The same
        // short block is repeated in each handler that switches locale
        // (e.g. get_get_intl.php) rather than shared across files.
        $target_locale = ( $requested_locale !== '' && $requested_locale !== 'wp' )
            ? $requested_locale
            : get_locale();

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

        try {

            /* ---------------------------------------------------------
             * 1) Validate comment length
             * --------------------------------------------------------- */
            if (strlen(sanitize_text_field($jreq->comment ?? '')) < 10) {
                /* translators: %s: name of the field that must not be empty */
                $jreq->ERROR = htmlspecialchars_decode(sprintf(esc_attr__("%s cannot be empty.", 'swiffle-grid-embed-data-anywhere'), ""));
                $ajreq = json_decode(wp_json_encode($jreq), true);

                // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
                if (isset($_POST["jreq"])) {
                    wp_send_json_success($ajreq);
                }
                return $ajreq;
            }

            /* ---------------------------------------------------------
             * 2) Validate nonce
             * --------------------------------------------------------- */
            $target_id = absint($jreq->target ?? 0);
            $parent_id = absint($jreq->id ?? 0);

            if (!Swiffle_Utilities::validate_nonce(
                $jreq->nonce ?? '',
                'addcomment_' . $target_id . $parent_id
            )) {
                $jreq->ERROR = 'expired';
                $ajreq = json_decode(wp_json_encode($jreq), true);

                // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
                if (isset($_POST["jreq"])) {
                    wp_send_json_success($ajreq);
                }
                return $ajreq;
            }

            /* ---------------------------------------------------------
             * 3) Check if comments are open
             * --------------------------------------------------------- */
            if (comments_open($target_id)) {

                // This plugin has no form fields to collect a name/email
                // from an anonymous commenter, so if the site requires them
                // ("require_name_email"), only a logged-in user (whose
                // name/email come from their account) can proceed — same
                // as when registration is required outright.
                $anonymous_allowed = get_option('comment_registration') == 0 && ! get_option('require_name_email');

                if (is_user_logged_in() || $anonymous_allowed) {
                    // Allowed
                } else {
                    $current_url = esc_url(isset($_SERVER['HTTP_REFERER']) ? sanitize_text_field(wp_unslash($_SERVER['HTTP_REFERER'])) : '');
                    $login_url = wp_login_url($current_url);

                    $jreq->ERROR = htmlspecialchars_decode(
                        sprintf(
                            /* translators: %s: login page URL */
                            esc_attr__("You must be <a href=\"%s\">logged in</a> to post a comment.", 'swiffle-grid-embed-data-anywhere'),
                            $login_url
                        )
                    );

                    $ajreq = json_decode(wp_json_encode($jreq), true);

                    // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
                    if (isset($_POST["jreq"])) {
                        wp_send_json_success($ajreq);
                    }
                    return $ajreq;
                }

            } else {
                $jreq->ERROR = 'closed';
                $ajreq = json_decode(wp_json_encode($jreq), true);

                // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
                if (isset($_POST["jreq"])) {
                    wp_send_json_success($ajreq);
                }
                return $ajreq;
            }

            /* ---------------------------------------------------------
             * 4) Insert comment
             * --------------------------------------------------------- */
            try {
                $current_user = wp_get_current_user();
                $time = current_time('mysql');

                $data = [
                    'comment_post_ID'      => $target_id,
                    'comment_author'       => $current_user->display_name,
                    'comment_author_email' => $current_user->user_email,
                    'comment_author_url'   => '',
                    'comment_agent'        => isset($_SERVER['HTTP_USER_AGENT']) ? sanitize_text_field(wp_unslash($_SERVER['HTTP_USER_AGENT'])) : '',
                    'comment_author_IP'    => isset($_SERVER['REMOTE_ADDR']) ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'])) : '',
                    'comment_content'      => sanitize_text_field($jreq->comment ?? ''),
                    'user_id'              => $current_user->ID,
                    'comment_date'         => $time,
                    'comment_type'         => 'comment',
                    'comment_parent'       => $parent_id
                ];

                // wp_new_comment() (rather than wp_insert_comment()) runs the
                // comment through WordPress's own pipeline — wp_allow_comment()
                // (moderation/flood-control/disallowed-words list) and Akismet
                // if active — instead of inserting it unconditionally.
                $comment_id = wp_new_comment($data, true);

                if (is_wp_error($comment_id)) {
                    $jreq->ERROR = 'expired';
                    $ajreq = json_decode(wp_json_encode($jreq), true);

                    // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
                    if (isset($_POST["jreq"])) {
                        wp_send_json_success($ajreq);
                    }
                    return $ajreq;
                }

                $jreq->ERROR = 'success';
                $ajreq = json_decode(wp_json_encode($jreq), true);

                // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
                if (isset($_POST["jreq"])) {
                    wp_send_json_success($ajreq);
                }
                return $ajreq;

            } catch (Exception $e) {

                $jreq->ERROR = 'expired';
                $ajreq = json_decode(wp_json_encode($jreq), true);

                // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
                if (isset($_POST["jreq"])) {
                    wp_send_json_success($ajreq);
                }
                return $ajreq;
            }

            /* ---------------------------------------------------------
             * 5) Final return
             * --------------------------------------------------------- */
            $ajreq = json_decode(wp_json_encode($jreq), true);

            // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
            if (isset($_POST["jreq"])) {
                wp_send_json_success(["params" => $ajreq]);
            }

            return ["params" => $ajreq];

        } finally {
            // Restore the server's ambient locale, only if we switched it above.
            if ( $switched_locale ) {
                restore_previous_locale();
            }
        }
    }
}
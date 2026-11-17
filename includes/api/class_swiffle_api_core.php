<?php
if (!defined('ABSPATH')) exit;
class Swiffle_Api_Core {

    /**
     * Origin/Referer header check against the allowed remote entries.
     * $replyto_host is the host the request itself claims to be replying
     * to (from $jreq->replyto) — when it matches $current_host, a missing
     * Origin/Referer is tolerated (a same-host request needs no cross-site
     * authorization in the first place, and some legitimate same-site
     * requests omit both headers under a strict Referrer-Policy or privacy
     * extension). A request that instead claims a *different*, cross-host
     * replyto with no verifying header at all cannot be trusted the same
     * way, so it's rejected outright rather than defaulting to allowed.
     */
    private static function swiffle_origin_header_ok($current_host, $replyto_host = null, $origin_token = '') {
        $header = '';
        if (!empty($_SERVER['HTTP_ORIGIN'])) {
            $header = sanitize_text_field(wp_unslash($_SERVER['HTTP_ORIGIN']));
        } elseif (!empty($_SERVER['HTTP_REFERER'])) {
            $header = sanitize_text_field(wp_unslash($_SERVER['HTTP_REFERER']));
        } else {
            // No Origin/Referer at all — this is expected for a request
            // whose initiating document is a blob: URL (e.g. the block
            // editor's own iframed canvas), which browsers don't attach a
            // referrer to. The client separately fires a real
            // navigator.sendBeacon() from window.parent (a real, non-blob
            // document) carrying the same $origin_token, letting
            // swiffle_verify_origin_ping() below witness a genuine header
            // for that token. Reusing that proof here is equivalent to
            // having received the header on this request directly.
            if ($origin_token !== '') {
                $verified_host = self::swiffle_lookup_origin_token($origin_token);
                if ($verified_host && $verified_host === $replyto_host) {
                    return true;
                }
            }
            return $replyto_host === $current_host;
        }
        $header_host = wp_parse_url($header)['host'] ?? '';
        if ($header_host === $current_host) {
            return true;
        }
        foreach (Swiffle_Utilities::allowed_remote_entries() as $r) {
            $entry = Swiffle_Utilities::parse_whitelist_entry($r);
            if (Swiffle_Utilities::host_matches(wp_parse_url($entry['url'])['host'] ?? '', $header_host)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Endpoint for the sendBeacon() ping fired from
     * window.parent when the main data request has no Origin/Referer
     * (blob: editor canvas — see swiffle_origin_header_ok()). Records,
     * for a short-lived window, which host this specific token was really
     * seen from via a genuine browser header — never trusts the token
     * itself for anything beyond that correlation.
     */
    public function swiffle_verify_origin_ping() {
        $token = isset($_GET['boqVpod_verify']) ? sanitize_key(wp_unslash($_GET['boqVpod_verify'])) : '';
        if ($token !== '' && preg_match('/^[a-f0-9]{32}$/', $token)) {
            $header = '';
            if (!empty($_SERVER['HTTP_ORIGIN'])) {
                $header = sanitize_text_field(wp_unslash($_SERVER['HTTP_ORIGIN']));
            } elseif (!empty($_SERVER['HTTP_REFERER'])) {
                $header = sanitize_text_field(wp_unslash($_SERVER['HTTP_REFERER']));
            }
            $host = $header !== '' ? (wp_parse_url($header)['host'] ?? '') : '';
            if ($host !== '') {
                self::swiffle_store_origin_token($token, $host);
            }
        }
        status_header(204);
        exit;
    }

    /**
     * All verified origin tokens live under this ONE transient, as a small
     * pruned map (token => [host, exp]) — never one transient per token.
     * A dynamic/per-value transient key is a known WP.org review flag: with
     * no persistent object cache (most shared hosting), an expired
     * transient's wp_options rows are only cleaned up when re-read under
     * the SAME key, which a one-shot token never is — so they'd otherwise
     * accumulate forever. Bounding to 50 entries and pruning on every
     * write keeps this to one well-known, self-cleaning transient.
     */
    private static function swiffle_store_origin_token($token, $host) {
        $store = get_transient('swiffle_origin_tokens');
        if (!is_array($store)) $store = [];
        $now = time();
        foreach ($store as $t => $entry) {
            if (!isset($entry['exp']) || $entry['exp'] < $now) unset($store[$t]);
        }
        if (count($store) >= 50) {
            uasort($store, function($a, $b) { return $a['exp'] <=> $b['exp']; });
            array_shift($store);
        }
        $store[$token] = ['host' => $host, 'exp' => $now + 30];
        set_transient('swiffle_origin_tokens', $store, 60);
    }

    private static function swiffle_lookup_origin_token($token) {
        $store = get_transient('swiffle_origin_tokens');
        if (!is_array($store) || !isset($store[$token]) || $store[$token]['exp'] < time()) {
            return null;
        }
        return $store[$token]['host'];
    }

    private static function swiffle_nonce_ok($jreq) {
        /**
         * Actions that must carry a valid 'swiffle_login' nonce. Empty by
         * default — a plugin adding nonce-guarded actions registers them
         * here. The handler for each such action is still expected to
         * re-validate the nonce itself; this is the broker-level gate.
         */
        $required = apply_filters('swiffle_nonce_required_actions', []);
        if (!in_array($jreq->action ?? '', (array) $required, true)) {
            return true;
        }
        return Swiffle_Utilities::validate_nonce($jreq->nonce ?? '', 'swiffle_login');
    }

    public function __construct() {
        // REST-like endpoint via rewrite rules
        add_action('init', [$this, 'swiffle_endpoint']);
        // Broker for boqVpod_call
        add_action('template_redirect', [$this, 'swiffle_broker']);
    }
    /**
     * Register Swiffle API rewrite endpoints
     */
    public function swiffle_endpoint() {
        // API
        add_rewrite_tag('%boqVpod_call%', '([^&]+)');
        add_rewrite_rule('boqVpod_call/([^&]+)/?', 'index.php?boqVpod_call=$matches[1]', 'top');
    }
    /**
     * API call dispatcher for boqVpod_call
     */
    public function swiffle_broker() {
        if (isset($_GET['boqVpod_verify'])) {
            $this->swiffle_verify_origin_ping();
        }
        global $wp_query;
        $boqVpod = $wp_query->get('boqVpod_call');
        if ($boqVpod) {
            try {
                $jreq = json_decode(base64_decode($boqVpod));
                if (!is_object($jreq)) {
                    wp_send_json((object) []);
                }
                if (!isset($jreq->params)) {
                    $jreq->params = $jreq;
                }
            }
            catch (\Throwable $e){
                wp_send_json((object) []);
            }
            if (!isset($jreq->action))  wp_send_json((object) []);
            if (!isset($jreq->replyto) || !is_string($jreq->replyto)) wp_send_json((object) []);
            /**
             * Check allowed remote access
             */
            $parsed = wp_parse_url($jreq->replyto);
            $host = $parsed['host'] ?? '';
            $current_host = isset($_SERVER['HTTP_HOST']) ? sanitize_text_field(wp_unslash($_SERVER['HTTP_HOST'])) : '';

            // Names the exact address to add to the allow list: the page
            // address the request replies to (an embed host such as CodePen
            // uses addresses the site owner can't guess).
            $denied_url = rtrim($jreq->replyto, '/');
            $json = ["alert" => __('Service denied','swiffle-grid-embed-data-anywhere') . (strpos($denied_url, 'http') === 0
                ? '<br>' . sprintf(
                    /* translators: %s: address of the page showing the grid */
                    __('To allow this page, add this address to "URLs allowed to embed" in the Swiffle Grid settings: %s', 'swiffle-grid-embed-data-anywhere'),
                    '<span style="user-select:all;word-break:break-all;">' . esc_html($denied_url) . '</span>'
                )
                : '')];
            $is_editor_context = isset($jreq->iseditor) && $jreq->iseditor === 'y';
            // Matched whitelist entry's scope letters, if any.
            $matched_scope = null;
            // The Origin/Referer and nonce checks gate everything below: on
            // failure $json stays the "Service denied" alert declared above
            // and falls straight through to the common response path, so
            // the caller is still notified via the postMessage bridge —
            // the bridge is a hidden <iframe> expecting an HTML response
            // with an inline script, not a bare JSON body, so dying here
            // with wp_send_json() would leave the caller with no response
            // at all (its 'message' listener never fires).
            $origin_token = isset($jreq->originToken) && is_string($jreq->originToken) ? sanitize_key($jreq->originToken) : '';
            if (self::swiffle_origin_header_ok($current_host, $host, $origin_token) && self::swiffle_nonce_ok($jreq)) {
                if ($host !== $current_host) {
                    foreach (Swiffle_Utilities::allowed_remote_entries() as $r) {
                        $entry = Swiffle_Utilities::parse_whitelist_entry($r);
                        if ($is_editor_context) {
                            $r_parsed = wp_parse_url($entry['url']);
                            if (Swiffle_Utilities::host_matches($r_parsed['host'] ?? '', $host)) {
                                $json = null;
                                $matched_scope = $entry['scope'];
                            }
                        } elseif (Swiffle_Utilities::url_matches($entry['url'], $jreq->replyto)) {
                            $json = null;
                            $matched_scope = $entry['scope'];
                        }
                    }

                    if ($json === null && $jreq->action === 'getposts' && isset($jreq->params->cardSource)) {
                        $letter = $this->swiffle_scope_letter_for_source($jreq->params->cardSource);
                        if ($letter === null || strpos((string) $matched_scope, $letter) === false) {
                            $json = ["alert" => __('No data','swiffle-grid-embed-data-anywhere')];
                        }
                    }
                }
                else {
                    $json = null;
                }
            }
            // Execute API request
            if ($json === null) {
                $json = Swiffle_Api_Router::route($jreq);
            }
            else {
                $jreq->callback = preg_replace('/^[^,]+/', 'notify', is_string($jreq->callback ?? null) ? $jreq->callback : '');
            }
            // Add info to result
            $json["callback"] = $jreq->callback ?? '';
            $json["bridge"]   = $jreq->bridge ?? '';

            // Extensibility hook: a plugin can attach extra top-level keys
            // to the response payload before it is sent back to the
            // cross-domain client (e.g. a token for follow-up calls). The
            // client-side handler for generic content actions (get_intl,
            // getposts...) validates a strict response schema, so a
            // listener must only add keys for the actions it owns.
            $json = apply_filters('swiffle_api_response', $json, $jreq);
            // This response IS the entire page — we die() right below, so
            // wp_head()/wp_footer() never fire and a normal wp_enqueue_script()
            // call would sit in the queue forever, unprinted. Use the
            // no-file "anchor handle" pattern (register a handle with a
            // false src, then wp_add_inline_script() onto it) to carry the
            // inline script through WordPress's real script API, then print
            // that one handle directly since nothing else in this request will.
            wp_register_script('swiffle-api-core-bridge', false, [], SWIFFLE_PLUGIN_VERSION, true);
            wp_enqueue_script('swiffle-api-core-bridge');

            // Kept value: a grid shown inside a frame whose address changes
            // on each load (Google Sites) loses its own storage every time.
            // When it asks for it (keep=y), this response page, which is on
            // this site's own address, keeps one value in this site's
            // storage and hands it back on the next load. The value comes
            // from the 'swiffle_api_bridge_keep' filter (empty by default):
            // ['value' => string, 'new' => bool]. A new value never replaces
            // one already kept.
            $keep_on = isset($jreq->keep) && $jreq->keep === 'y';
            $keep    = $keep_on ? apply_filters('swiffle_api_bridge_keep', ['value' => '', 'new' => false], $jreq) : [];
            $keep_v  = (is_array($keep) && isset($keep['value']) && is_string($keep['value']) && preg_match('/^[A-Za-z0-9_-]{16,128}$/', $keep['value'])) ? $keep['value'] : '';

            wp_localize_script('swiffle-api-core-bridge', 'swiffleApiCoreBridgeData', [
                'data'    => base64_encode(wp_json_encode($json, JSON_UNESCAPED_SLASHES)),
                'isblob'  => $jreq->isblob ?? '',
                'replyto' => $jreq->replyto,
                'keepon'  => $keep_on ? 'y' : 'n',
                'keep'    => $keep_v,
                'keepnew' => (!empty($keep['new'])) ? 'y' : 'n',
            ]);

            wp_add_inline_script('swiffle-api-core-bridge', "
(function(){
    var D = swiffleApiCoreBridgeData;
    var payload = { type: 'swiffle', data: D.data };
    if (D.keepon === 'y') {
        try {
            var old = window.localStorage.getItem('swiffle_kept');
            if (D.keep && (!old || D.keepnew !== 'y')) {
                window.localStorage.setItem('swiffle_kept', D.keep);
                old = D.keep;
            }
            if (old) payload.kept = old;
        } catch (e) {}
    }
    var target = (swiffleApiCoreBridgeData.isblob === 'y') ? window.top : window.parent;
    target.postMessage(payload, swiffleApiCoreBridgeData.replyto);
    document.head.innerHTML = '';
})();
");

            wp_print_scripts('swiffle-api-core-bridge');

            die();
        }
    }


    /**
     * Maps a getposts cardSource prefix to its single-letter scope code.
     * Mirrors the prefixes Swiffle_Handler_GetPosts::run() dispatches on;
     * the 'swiffle_scope_source_letters' filter lets additional code register
     * the same mapping for any source prefix it adds.
     */
    private function swiffle_scope_letter_for_source($source) {
        if (!is_string($source)) {
            return null;
        }
        $map = apply_filters('swiffle_scope_source_letters', [
            'category:' => 'A', // Articles (WordPress posts)
            'xlsx:'     => 'X',
            'csv:'      => 'C', // CSV (comma) and CSV (semicolon) share
            'csvs:'     => 'C', // one letter — same data family.
            'rss:'      => 'R',
        ]);
        foreach ($map as $prefix => $letter) {
            if (substr($source, 0, strlen($prefix)) === $prefix) {
                return $letter;
            }
        }
        return null;
    }
}
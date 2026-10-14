<?php
if (!defined('ABSPATH')) exit;

/**
 * Swiffle API Router
 *
 * Clean standalone router
 * Each action is delegated to a dedicated handler class located in /handlers/.
 *
 */

class Swiffle_Api_Router {

    /**
     * Main router entry point.
     * Receives the decoded $jreq object and dispatches it to the correct handler.
     */
    public static function route($jreq) {

        if (!isset($jreq->action)) {
            return self::respond(["ERROR" => "No action provided"]);
        }

        /**
         * Give additional code first refusal on the request's declared requestor
         * tag, before falling through to the built-in actions below.
         * Returns the response payload to short-circuit, or null to
         * continue — a listener decides for itself whether the requestor
         * value is one it cares about.
         */
        if (isset($jreq->requestor)) {
            $result = apply_filters('swiffle_api_preroute', null, $jreq->requestor, $jreq);
            if (!empty($result)){
                return $result;
            }
        }

        /**
         * Extensibility hook. A plugin can handle an action this router
         * carries no case for: return the response payload to short-circuit,
         * or null to fall through to the built-in actions below.
         */
        $routed = apply_filters('swiffle_api_route', null, $jreq);
        if ($routed !== null) {
            return $routed;
        }

        switch ($jreq->action) {

            /* --------------------------------------------------------------
             *  GET INTL TRANSLATIONS IN CURRENT LANG
             * -------------------------------------------------------------- */
            case "get_intl":
                return Swiffle_Handler_Get_Intl::run($jreq);

            /* --------------------------------------------------------------
             *  WORDPRESS CATEGORIES
             * -------------------------------------------------------------- */
            case "getcategories":
                return Swiffle_Handler_WP_Categories::run($jreq);

           /* --------------------------------------------------------------
             *  POSTS — dispatched by source prefix (see
             *  Swiffle_Handler_GetPosts::run)
             * -------------------------------------------------------------- */
            case "getposts":
                return Swiffle_Handler_GetPosts::run($jreq);

            /* --------------------------------------------------------------
             *  REVIEWS (COMMENTS)
             * -------------------------------------------------------------- */
            case "reviews":
                return Swiffle_Handler_WP_Reviews::run($jreq);

            case "reviews_mass":
                return Swiffle_Handler_WP_Reviews::run_mass($jreq);

            case "newcomment":
                return Swiffle_Handler_WP_Add_Comment::run($jreq);

            /* --------------------------------------------------------------
             *  DEFAULT FALLBACK
             *  Any action not matched above (and not claimed by a
             *  'swiffle_api_route' listener) is unknown to this router.
             * -------------------------------------------------------------- */
            default:
                return self::respond(["ERROR" => "Unknown action"]);
        }
    }


    /**
     * Unified response helper.
     * If the request comes from AJAX (POST jreq), return JSON.
     * Otherwise return the array directly.
     */
    private static function respond($data) {
        // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
        if (isset($_POST["jreq"])) {
            wp_send_json_success($data);
        }
        return $data;
    }
}

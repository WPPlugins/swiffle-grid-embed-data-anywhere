<?php
if (!defined('ABSPATH')) exit;

/**
 * Handler: Get WordPress Categories
 *
 * Extracts categories from WordPress and returns them in the Swiffle format.
 */
class Swiffle_Handler_WP_Categories {

    public static function run($jreq) {

        // Fetch categories exactly like original code
        $categories = get_categories([
            'hide_empty' => false
        ]);

        // If categories exist
        if (!empty($categories)) {

            $categories_data = [];

            foreach ($categories as $category) {
                $categories_data[] = [
                    'label' => $category->name,
                    'value' => $category->slug
                ];
            }

            // POST request → JSON response
            // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
            if (isset($_POST["jreq"])) {
                wp_send_json_success($categories_data);
            }

            // Internal call → return array
            return $categories_data;
        }

        // No categories found
        // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
        if (isset($_POST["jreq"])) {
            wp_send_json_success([]);
        }

        return [];
    }
}
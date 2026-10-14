<?php
if ( ! defined( 'ABSPATH' ) ) exit;
/**
 * Swiffle Autoloader
 *
 * Auto-loads Swiffle_Handler_* classes from handlers/{group}/, where the
 * group is derived from the class name (e.g. Swiffle_Handler_WP_Posts ->
 * handlers/wp/get_wp_posts.php). Only whatever group folders this plugin
 * actually ships resolve; anything else is a silent no-op.
 */

spl_autoload_register(function ($class) {

    if (strpos($class, 'Swiffle_Handler_') !== 0) {
        return;
    }

    // Automaticaly load handler
    // Example :
    // Swiffle_Handler_WP_Posts
    // become :
    //    group = wp
    //    name  = posts
    // 
    //

    $parts = explode('_', strtolower($class));

    if (count($parts) < 4) {
        return;
    }

    $group = $parts[2];                     // wp, csv, rss, xlsx, get…
    $name  = implode('_', array_slice($parts, 3)); // posts, comma, semicolon…

    // Expected file pattern :
    //   handlers/{group}/get_{group}_{name}.php
    $file = __DIR__ . "/handlers/{$group}/get_{$group}_{$name}.php";

    if (file_exists($file)) {
        require_once $file;
    }
});

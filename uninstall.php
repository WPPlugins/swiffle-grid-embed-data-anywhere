<?php
/**
 * Uninstall: removes the cache folder (uploads/swiffle-cache), which only holds
 * copies of spreadsheets and feeds that can be rebuilt. Settings and the files of
 * the Media Library are left untouched.
 */
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

require_once ABSPATH . 'wp-admin/includes/file.php';
if ( get_filesystem_method() === 'direct' && WP_Filesystem() ) {
	global $wp_filesystem;
	$swiffle_up  = wp_upload_dir( null, false );
	$swiffle_dir = trailingslashit( $swiffle_up['basedir'] ) . 'swiffle-cache';
	if ( $wp_filesystem->is_dir( $swiffle_dir ) ) {
		$wp_filesystem->rmdir( $swiffle_dir, true );
	}
}

<?php
/**
 * ONBOARDING: one-click demo page
 *
 * Gives a new user the shortest path to a working grid: one click creates a
 * DRAFT page that already contains a Swiffle Grid, then opens it in the
 * editor. Nothing is created or redirected automatically on activation; the
 * page only exists once an administrator clicks the button.
 *
 * - Elementor active: the page is built with the Swiffle Grid Elementor
 *   widget and opens in the Elementor editor.
 * - Otherwise: the page holds the swiffle/swiffle-grid block and opens in
 *   the block editor (or in preview when the block editor is disabled for
 *   pages, e.g. by the Classic Editor plugin).
 * - The grid shows the site's own posts when at least
 *   SWIFFLE_DEMO_MIN_POSTS published posts have a featured image. A fresh or
 *   test site usually has only "Hello world!", so in that case the grid uses
 *   the sample spreadsheet shipped in demo/wonders-demo.csv (copied once into
 *   the Media Library, where the CSV source reads its files), with a short
 *   explanation above it. Its image, gallery and video columns hold full
 *   URLs, so nothing but the small CSV file itself is added to the site.
 * - Clicking again reopens the existing demo page instead of creating a
 *   second one (as long as it hasn't been trashed).
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'SWIFFLE_DEMO_MIN_POSTS', 3 );
define( 'SWIFFLE_DEMO_CSV', 'swiffle-grid-demo-wonders.csv' );
define( 'SWIFFLE_DEMO_META', '_swiffle_demo_page' );

/** URL of the "Create my demo page" action (nonce included). */
function swiffle_demo_page_url() {
	return wp_nonce_url( admin_url( 'admin-post.php?action=swiffle_create_demo_page' ), 'swiffle_create_demo_page' );
}

/** True when Elementor is loaded and able to edit pages. */
function swiffle_demo_elementor_active() {
	return did_action( 'elementor/loaded' ) && class_exists( '\Elementor\Plugin' );
}

/** The "Create my demo page" button, ready to print inside an admin notice. */
function swiffle_demo_page_button() {
	$label = swiffle_demo_elementor_active()
		? __( 'Create my demo page with Elementor', 'swiffle-grid-embed-data-anywhere' )
		: __( 'Create my demo page', 'swiffle-grid-embed-data-anywhere' );
	return '<a class="button button-primary button-hero" href="' . esc_url( swiffle_demo_page_url() ) . '">' . esc_html( $label ) . '</a>';
}

/** True when the site has enough posts with a featured image to make a nice grid. */
function swiffle_demo_site_has_posts() {
	$q = new WP_Query(
		array(
			'post_type'              => 'post',
			'post_status'            => 'publish',
			'posts_per_page'         => SWIFFLE_DEMO_MIN_POSTS,
			'fields'                 => 'ids',
			'no_found_rows'          => true,
			'update_post_meta_cache' => false,
			'update_post_term_cache' => false,
			// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- one small LIMIT 3 lookup, only when an administrator clicks the demo button.
			'meta_query'             => array(
				array(
					'key'     => '_thumbnail_id',
					'compare' => 'EXISTS',
				),
			),
		)
	);
	return count( $q->posts ) >= SWIFFLE_DEMO_MIN_POSTS;
}

/** Existing demo page (draft or published, not trashed), or 0. */
function swiffle_demo_existing_page() {
	$ids = get_posts(
		array(
			'post_type'      => 'page',
			'post_status'    => array( 'draft', 'publish', 'private', 'pending' ),
			'posts_per_page' => 1,
			'fields'         => 'ids',
			// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- one LIMIT 1 lookup, only when an administrator clicks the demo button.
			'meta_key'       => SWIFFLE_DEMO_META,
		)
	);
	return $ids ? (int) $ids[0] : 0;
}

/** Short explanation shown above the sample grid on an almost empty site. */
function swiffle_demo_sample_text() {
	return __( 'This example comes from a sample spreadsheet (a CSV file now in your Media Library), because this site does not have enough posts with a featured image yet. Replace it with your own CSV file, or once you have published a few posts, select the "WordPress" data source in the grid settings and your posts will appear as cards.', 'swiffle-grid-embed-data-anywhere' );
}

/**
 * Attachment id of the sample CSV in the Media Library, copying it there on
 * first use. Reused afterwards as long as the attachment still exists.
 */
function swiffle_demo_csv_attachment() {
	$id = (int) get_option( 'swiffle_demo_csv_id' );
	if ( $id && get_post( $id ) && get_attached_file( $id ) && file_exists( get_attached_file( $id ) ) ) {
		return $id;
	}
	$src = SWIFFLE_SRV_PL_DIR . 'demo/wonders-demo.csv';
	if ( ! is_readable( $src ) ) {
		return 0;
	}
	$upload = wp_upload_bits( SWIFFLE_DEMO_CSV, null, file_get_contents( $src ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- local file shipped with the plugin.
	if ( ! empty( $upload['error'] ) ) {
		return 0;
	}
	$id = wp_insert_attachment(
		array(
			'post_mime_type' => 'text/csv',
			'post_title'     => __( 'Swiffle Grid demo', 'swiffle-grid-embed-data-anywhere' ),
			'post_status'    => 'inherit',
		),
		$upload['file']
	);
	if ( ! $id || is_wp_error( $id ) ) {
		return 0;
	}
	update_option( 'swiffle_demo_csv_id', $id, false );
	return (int) $id;
}

/**
 * Card look of the sample spreadsheet: full-picture cards, no summary, no
 * source icon, no scrolling title (the CSV has no front text; everything
 * else is on the back of the card).
 */
function swiffle_demo_sample_attrs() {
	return array(
		'cardAbstractShow'  => false,
		'cardAbstractShowP' => false,
		'cardIconShow'      => false,
		'cardFlowTitleShow' => false,
		'cardImgPct'        => '100',
		'cardImgPctP'       => '100',
	);
}

/** Random element id in Elementor's own format (7 hex characters). */
function swiffle_demo_elementor_id() {
	return substr( md5( wp_rand() . microtime() ), 0, 7 );
}

/**
 * Elementor document data: one section, one column, the widget(s).
 * $csv_id: attachment id of the sample CSV, or 0 for the site's own posts.
 */
function swiffle_demo_elementor_data( $csv_id ) {
	$widgets = array();
	if ( $csv_id ) {
		$widgets[] = array(
			'id'         => swiffle_demo_elementor_id(),
			'elType'     => 'widget',
			'widgetType' => 'text-editor',
			'settings'   => array( 'editor' => '<p>' . esc_html( swiffle_demo_sample_text() ) . '</p>' ),
			'elements'   => array(),
		);
	}
	$grid = array(
		'proxy'       => home_url(),
		'postssource' => $csv_id ? 'csv' : 'category',
	);
	if ( $csv_id ) {
		$grid['postsurl_media_csv'] = array(
			'id'  => $csv_id,
			'url' => wp_get_attachment_url( $csv_id ),
		);
		// Same card look as the block version (see swiffle_demo_sample_attrs()).
		$grid += array(
			'cardabstractshow'  => '',
			'cardabstractshowp' => '',
			'cardiconshow'      => '',
			'cardflowtitleshow' => '',
			'cardimgpct'        => array( 'unit' => '%', 'size' => 100 ),
			'cardimgpctp'       => array( 'unit' => '%', 'size' => 100 ),
		);
	}
	$widgets[] = array(
		'id'         => swiffle_demo_elementor_id(),
		'elType'     => 'widget',
		'widgetType' => 'swiffle_grid',
		'settings'   => $grid,
		'elements'   => array(),
	);

	return array(
		array(
			'id'       => swiffle_demo_elementor_id(),
			'elType'   => 'section',
			'settings' => array(),
			'elements' => array(
				array(
					'id'       => swiffle_demo_elementor_id(),
					'elType'   => 'column',
					'settings' => array( '_column_size' => 100 ),
					'elements' => $widgets,
				),
			),
		),
	);
}

/**
 * Block editor content: optional paragraph + the Swiffle Grid block.
 * $csv_id: attachment id of the sample CSV, or 0 for the site's own posts.
 */
function swiffle_demo_block_content( $csv_id ) {
	$attrs = array(
		'proxy'         => home_url(),
		'componentPath' => SWIFFLE_CLI_CS_DIR,
		'postsSource'   => $csv_id ? 'csv' : 'category',
		'postsCategory' => '*',
	);
	if ( $csv_id ) {
		// The CSV source reads a bare file name, resolved against the Media Library.
		$attrs['postsUrl'] = wp_basename( get_attached_file( $csv_id ) );
		$attrs            += swiffle_demo_sample_attrs();
	}

	$content = '';
	if ( $csv_id ) {
		$content .= "<!-- wp:paragraph -->\n<p>" . esc_html( swiffle_demo_sample_text() ) . "</p>\n<!-- /wp:paragraph -->\n\n";
	}
	$content .= '<!-- wp:swiffle/swiffle-grid ' . wp_json_encode( $attrs, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . ' /-->';
	return $content;
}

/** Where to send the user once the demo page exists. */
function swiffle_demo_redirect_url( $page_id, $elementor ) {
	if ( $elementor ) {
		return admin_url( 'post.php?post=' . $page_id . '&action=elementor' );
	}
	$post = get_post( $page_id );
	if ( $post && function_exists( 'use_block_editor_for_post' ) && use_block_editor_for_post( $post ) ) {
		return get_edit_post_link( $page_id, 'raw' );
	}
	return get_preview_post_link( $page_id );
}

add_action( 'admin_post_swiffle_create_demo_page', 'swiffle_create_demo_page' );
function swiffle_create_demo_page() {
	if ( ! current_user_can( 'edit_pages' ) ) {
		wp_die( esc_html__( 'Sorry, you are not allowed to create pages.', 'swiffle-grid-embed-data-anywhere' ), '', array( 'response' => 403 ) );
	}
	check_admin_referer( 'swiffle_create_demo_page' );

	$elementor = swiffle_demo_elementor_active();

	$existing = swiffle_demo_existing_page();
	if ( $existing ) {
		$was_elementor = 'builder' === get_post_meta( $existing, '_elementor_edit_mode', true );
		wp_safe_redirect( swiffle_demo_redirect_url( $existing, $was_elementor && $elementor ) );
		exit;
	}

	// Sample spreadsheet only when the site's own posts can't make a nice
	// grid yet; if copying it fails, fall back to the posts anyway.
	$csv_id = swiffle_demo_site_has_posts() ? 0 : swiffle_demo_csv_attachment();

	$page_id = wp_insert_post(
		array(
			'post_type'    => 'page',
			'post_status'  => 'draft',
			'post_title'   => __( 'Swiffle Grid demo', 'swiffle-grid-embed-data-anywhere' ),
			'post_content' => $elementor ? '' : swiffle_demo_block_content( $csv_id ),
		),
		true
	);
	if ( is_wp_error( $page_id ) ) {
		wp_die( esc_html( $page_id->get_error_message() ) );
	}
	update_post_meta( $page_id, SWIFFLE_DEMO_META, $csv_id ? 'sample' : 'posts' );

	if ( $elementor ) {
		update_post_meta( $page_id, '_elementor_edit_mode', 'builder' );
		update_post_meta( $page_id, '_elementor_template_type', 'wp-page' );
		if ( defined( 'ELEMENTOR_VERSION' ) ) {
			update_post_meta( $page_id, '_elementor_version', ELEMENTOR_VERSION );
		}
		update_post_meta( $page_id, '_elementor_data', wp_slash( wp_json_encode( swiffle_demo_elementor_data( $csv_id ) ) ) );
	}

	wp_safe_redirect( swiffle_demo_redirect_url( $page_id, $elementor ) );
	exit;
}

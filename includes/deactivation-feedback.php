<?php
/**
 * DEACTIVATION FEEDBACK (optional)
 *
 * When an administrator clicks "Deactivate" for this plugin on the Plugins
 * screen, a small dialog asks why. Answering is optional: "Skip & deactivate"
 * is always offered with the same weight as "Submit & deactivate", and
 * deactivation itself is never blocked.
 *
 * Only if the user clicks "Submit & deactivate" is anything sent, and only:
 * the chosen reason, the optional comment the user typed, and the plugin
 * version. No site URL, no e-mail address, no other data. The dialog says so
 * before sending, and the readme documents it under "External services".
 *
 * The request goes from this server (not the browser) to
 * SWIFFLE_FEEDBACK_ENDPOINT, non-blocking, so a slow or unreachable endpoint
 * never delays the deactivation. Can be turned off entirely with the
 * 'swiffle_deactivation_feedback_enabled' filter.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'SWIFFLE_FEEDBACK_ENDPOINT', 'https://swiffle-grid.com/wp-json/swiffle/v1/feedback' );

/** Reason keys accepted by the endpoint, with their labels. */
function swiffle_feedback_reasons() {
	return array(
		'how_to_start' => __( "I couldn't figure out how to get started", 'swiffle-grid-embed-data-anywhere' ),
		'not_expected' => __( "It doesn't display what I expected", 'swiffle-grid-embed-data-anywhere' ),
		'other_plugin' => __( 'I found another plugin', 'swiffle-grid-embed-data-anywhere' ),
		'just_testing' => __( 'I was just trying it out', 'swiffle-grid-embed-data-anywhere' ),
		'temporary'    => __( "It's a temporary deactivation (troubleshooting)", 'swiffle-grid-embed-data-anywhere' ),
		'other'        => __( 'Other reason', 'swiffle-grid-embed-data-anywhere' ),
	);
}

function swiffle_feedback_enabled() {
	return (bool) apply_filters( 'swiffle_deactivation_feedback_enabled', true );
}

add_action( 'admin_enqueue_scripts', 'swiffle_feedback_enqueue' );
function swiffle_feedback_enqueue( $hook ) {
	if ( 'plugins.php' !== $hook || ! swiffle_feedback_enabled() || ! current_user_can( 'activate_plugins' ) ) {
		return;
	}
	wp_enqueue_script(
		'swiffle-deactivation-feedback',
		SWIFFLE_CLI_JS_DIR . 'swiffle_deactivation_feedback.js',
		array(),
		SWIFFLE_PLUGIN_VERSION,
		true
	);
	wp_localize_script(
		'swiffle-deactivation-feedback',
		'swiffleFeedback',
		array(
			'plugin'  => plugin_basename( SWIFFLE_PLUGIN_FILE ),
			'ajaxUrl' => admin_url( 'admin-ajax.php' ),
			'nonce'   => wp_create_nonce( 'swiffle_deactivation_feedback' ),
			'reasons' => swiffle_feedback_reasons(),
			'i18n'    => array(
				'title'       => __( 'Why are you deactivating Swiffle Grid?', 'swiffle-grid-embed-data-anywhere' ),
				'intro'       => __( 'Optional. Your answer helps us make the plugin easier to use.', 'swiffle-grid-embed-data-anywhere' ),
				'comment'     => __( 'Anything you want to add? (optional)', 'swiffle-grid-embed-data-anywhere' ),
				'privacy'     => __( 'If you click "Submit", only your answer and the plugin version are sent, anonymously, to swiffle-grid.com. No site address and no e-mail.', 'swiffle-grid-embed-data-anywhere' ),
				'submit'      => __( 'Submit & deactivate', 'swiffle-grid-embed-data-anywhere' ),
				'skip'        => __( 'Skip & deactivate', 'swiffle-grid-embed-data-anywhere' ),
				'cancel'      => __( 'Cancel', 'swiffle-grid-embed-data-anywhere' ),
				'pickReason'  => __( 'Please pick a reason, or click "Skip & deactivate".', 'swiffle-grid-embed-data-anywhere' ),
			),
		)
	);
}

add_action( 'wp_ajax_swiffle_deactivation_feedback', 'swiffle_feedback_ajax' );
function swiffle_feedback_ajax() {
	check_ajax_referer( 'swiffle_deactivation_feedback', 'nonce' );
	if ( ! current_user_can( 'activate_plugins' ) || ! swiffle_feedback_enabled() ) {
		wp_send_json_error( null, 403 );
	}

	$reason = sanitize_key( wp_unslash( $_POST['reason'] ?? '' ) );
	if ( ! array_key_exists( $reason, swiffle_feedback_reasons() ) ) {
		wp_send_json_error( null, 400 );
	}
	$comment = sanitize_textarea_field( wp_unslash( $_POST['comment'] ?? '' ) );
	$comment = mb_substr( $comment, 0, 500 );

	wp_remote_post(
		SWIFFLE_FEEDBACK_ENDPOINT,
		array(
			'timeout'  => 3,
			'blocking' => false,
			'headers'  => array( 'Content-Type' => 'application/json' ),
			'body'     => wp_json_encode(
				array(
					'reason'  => $reason,
					'comment' => $comment,
					'version' => SWIFFLE_PLUGIN_VERSION,
				)
			),
		)
	);
	wp_send_json_success();
}

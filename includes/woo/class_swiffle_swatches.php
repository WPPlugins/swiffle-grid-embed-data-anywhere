<?php
/**
 * Colour swatches for WooCommerce variable products.
 *
 * - Attribute screen: a "Show as color swatches" checkbox per attribute.
 * - Attribute values (terms): a color picker, stored in the term meta
 *   "swiffle_color".
 * - Product page: the variation dropdown of a swatch attribute is replaced
 *   by clickable swatches. The original <select> stays in the page (hidden)
 *   and keeps driving WooCommerce's own variation script, so price, image,
 *   stock and "Clear" keep working exactly as before.
 *
 * Older data is still read: attributes whose slug ends with "_is_color" are
 * treated as swatch attributes, and a color saved as JSON in the term
 * description ({"color":"#rrggbb",...}) is used when no term meta exists.
 * Nothing is ever deleted from the description.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class Swiffle_Swatches {

    const OPTION      = 'swiffle_swatch_attributes';
    const META        = 'swiffle_color';
    const LEGACY_TAIL = '_is_color';
    const NONCE       = 'swiffle_swatch_term';

    /** Wires every hook. Called once, only when WooCommerce is active. */
    public static function init() {

        // Attribute screens (Products > Attributes).
        add_action( 'woocommerce_after_add_attribute_fields', [ __CLASS__, 'attribute_field_add' ] );
        add_action( 'woocommerce_after_edit_attribute_fields', [ __CLASS__, 'attribute_field_edit' ] );
        add_action( 'woocommerce_attribute_added', [ __CLASS__, 'attribute_saved' ], 10, 1 );
        add_action( 'woocommerce_attribute_updated', [ __CLASS__, 'attribute_saved' ], 10, 1 );
        add_action( 'woocommerce_attribute_deleted', [ __CLASS__, 'attribute_deleted' ], 10, 1 );

        // Term screens of every swatch attribute.
        add_action( 'admin_init', [ __CLASS__, 'register_term_hooks' ] );

        // Product page.
        add_filter( 'woocommerce_dropdown_variation_attribute_options_args', [ __CLASS__, 'dropdown_args' ], 20 );
        add_filter( 'woocommerce_dropdown_variation_attribute_options_html', [ __CLASS__, 'dropdown_html' ], 20, 2 );
        add_action( 'wp_enqueue_scripts', [ __CLASS__, 'register_assets' ] );
    }

    /* ------------------------------------------------------------------
     * Data
     * ---------------------------------------------------------------- */

    /** Ids of the attributes ticked as swatches. */
    protected static function ticked_ids() {
        $ids = get_option( self::OPTION, [] );
        return is_array( $ids ) ? array_map( 'absint', $ids ) : [];
    }

    /** True when an attribute taxonomy ("pa_color") shows swatches. */
    public static function is_swatch_taxonomy( $taxonomy ) {
        static $cache = [];
        if ( isset( $cache[ $taxonomy ] ) ) {
            return $cache[ $taxonomy ];
        }
        $yes = false;
        if ( is_string( $taxonomy ) && strpos( $taxonomy, 'pa_' ) === 0 && function_exists( 'wc_attribute_taxonomy_id_by_name' ) ) {
            $name = substr( $taxonomy, 3 );
            $id   = (int) wc_attribute_taxonomy_id_by_name( $taxonomy );
            $yes  = ( $id && in_array( $id, self::ticked_ids(), true ) ) || self::has_legacy_tail( $name );
        }
        return $cache[ $taxonomy ] = $yes;
    }

    protected static function has_legacy_tail( $name ) {
        $len = strlen( self::LEGACY_TAIL );
        return strlen( $name ) > $len && substr( $name, -$len ) === self::LEGACY_TAIL;
    }

    /** "#rrggbb" (lower case) or '' when the value is not a color. */
    public static function clean_color( $value ) {
        $value = trim( (string) $value );
        if ( preg_match( '/^#([0-9a-f]{3})$/i', $value, $m ) ) {
            $c = strtolower( $m[1] );
            return '#' . $c[0] . $c[0] . $c[1] . $c[1] . $c[2] . $c[2];
        }
        return preg_match( '/^#[0-9a-f]{6}$/i', $value ) ? strtolower( $value ) : '';
    }

    /**
     * Color of an attribute value: term meta first, then the older JSON
     * description. '' when none.
     *
     * @param WP_Term|int $term
     */
    public static function term_color( $term ) {
        $term = is_numeric( $term ) ? get_term( (int) $term ) : $term;
        if ( ! $term instanceof WP_Term ) {
            return '';
        }
        $color = self::clean_color( get_term_meta( $term->term_id, self::META, true ) );
        if ( $color !== '' ) {
            return $color;
        }
        if ( $term->description !== '' && $term->description[0] === '{' ) {
            $json = json_decode( $term->description );
            if ( is_object( $json ) && isset( $json->color ) ) {
                return self::clean_color( $json->color );
            }
        }
        return '';
    }

    /* ------------------------------------------------------------------
     * Attribute screens
     * ---------------------------------------------------------------- */

    public static function attribute_field_add() {
        ?>
        <div class="form-field">
            <label for="swiffle_swatch">
                <input name="swiffle_swatch" id="swiffle_swatch" type="checkbox" value="1">
                <?php esc_html_e( 'Show as color swatches', 'swiffle-grid-embed-data-anywhere' ); ?>
            </label>
            <p class="description"><?php esc_html_e( 'On the product page, the values of this attribute are shown as clickable color dots instead of a dropdown. Then set the color of each value of this attribute.', 'swiffle-grid-embed-data-anywhere' ); ?></p>
        </div>
        <?php
    }

    public static function attribute_field_edit() {
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only: which attribute this edit screen shows.
        $id   = isset( $_GET['edit'] ) ? absint( $_GET['edit'] ) : 0;
        $attr = $id ? wc_get_attribute( $id ) : null;
        $on   = $attr && ( in_array( $id, self::ticked_ids(), true ) || self::has_legacy_tail( substr( $attr->slug, 3 ) ) );
        ?>
        <tr class="form-field">
            <th scope="row" valign="top"><label for="swiffle_swatch"><?php esc_html_e( 'Color swatches', 'swiffle-grid-embed-data-anywhere' ); ?></label></th>
            <td>
                <label>
                    <input name="swiffle_swatch" id="swiffle_swatch" type="checkbox" value="1" <?php checked( $on ); ?>>
                    <?php esc_html_e( 'Show as color swatches', 'swiffle-grid-embed-data-anywhere' ); ?>
                </label>
                <p class="description"><?php esc_html_e( 'On the product page, the values of this attribute are shown as clickable color dots instead of a dropdown. Then set the color of each value of this attribute.', 'swiffle-grid-embed-data-anywhere' ); ?></p>
            </td>
        </tr>
        <?php
    }

    /**
     * Fires from WooCommerce's own attribute add / update, after WooCommerce
     * has checked its nonce and the manage_product_terms capability.
     */
    public static function attribute_saved( $id ) {
        $id = absint( $id );
        if ( ! $id || ! current_user_can( 'manage_product_terms' ) ) {
            return;
        }
        $ids = self::ticked_ids();
        // phpcs:ignore WordPress.Security.NonceVerification.Missing -- WooCommerce verified its own attribute form nonce before firing this action.
        $on  = ! empty( $_POST['swiffle_swatch'] );
        $ids = array_values( array_diff( $ids, [ $id ] ) );
        if ( $on ) {
            $ids[] = $id;
        }
        update_option( self::OPTION, $ids, false );
    }

    public static function attribute_deleted( $id ) {
        update_option( self::OPTION, array_values( array_diff( self::ticked_ids(), [ absint( $id ) ] ) ), false );
    }

    /* ------------------------------------------------------------------
     * Term screens (Configure terms)
     * ---------------------------------------------------------------- */

    public static function register_term_hooks() {
        if ( ! function_exists( 'wc_get_attribute_taxonomies' ) ) {
            return;
        }
        foreach ( wc_get_attribute_taxonomies() as $a ) {
            $tax = wc_attribute_taxonomy_name( $a->attribute_name );
            if ( ! self::is_swatch_taxonomy( $tax ) ) {
                continue;
            }
            add_action( "{$tax}_add_form_fields", [ __CLASS__, 'term_field_add' ] );
            add_action( "{$tax}_edit_form_fields", [ __CLASS__, 'term_field_edit' ] );
            add_action( "created_{$tax}", [ __CLASS__, 'term_saved' ] );
            add_action( "edited_{$tax}", [ __CLASS__, 'term_saved' ] );
            add_filter( "manage_edit-{$tax}_columns", [ __CLASS__, 'term_columns' ] );
            add_filter( "manage_{$tax}_custom_column", [ __CLASS__, 'term_column' ], 10, 3 );
        }
    }

    public static function term_field_add() {
        ?>
        <div class="form-field">
            <label for="swiffle_color"><?php esc_html_e( 'Color', 'swiffle-grid-embed-data-anywhere' ); ?></label>
            <input type="color" id="swiffle_color" name="swiffle_color" value="#ffffff">
            <?php wp_nonce_field( self::NONCE, 'swiffle_color_nonce' ); ?>
        </div>
        <?php
    }

    public static function term_field_edit( $term ) {
        $color = self::term_color( $term );
        ?>
        <tr class="form-field">
            <th scope="row"><label for="swiffle_color"><?php esc_html_e( 'Color', 'swiffle-grid-embed-data-anywhere' ); ?></label></th>
            <td>
                <input type="color" id="swiffle_color" name="swiffle_color" value="<?php echo esc_attr( $color !== '' ? $color : '#ffffff' ); ?>">
                <?php wp_nonce_field( self::NONCE, 'swiffle_color_nonce' ); ?>
            </td>
        </tr>
        <?php
    }

    public static function term_saved( $term_id ) {
        if ( ! isset( $_POST['swiffle_color_nonce'] )
            || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['swiffle_color_nonce'] ) ), self::NONCE )
            || ! current_user_can( 'manage_product_terms' ) ) {
            return;
        }
        $color = isset( $_POST['swiffle_color'] ) ? self::clean_color( sanitize_text_field( wp_unslash( $_POST['swiffle_color'] ) ) ) : '';
        if ( $color === '' ) {
            delete_term_meta( $term_id, self::META );
        } else {
            update_term_meta( $term_id, self::META, $color );
        }
    }

    public static function term_columns( $columns ) {
        $out = [];
        foreach ( $columns as $key => $label ) {
            if ( $key === 'name' ) {
                $out['swiffle_color'] = esc_html__( 'Color', 'swiffle-grid-embed-data-anywhere' );
            }
            $out[ $key ] = $label;
        }
        return $out;
    }

    public static function term_column( $content, $column, $term_id ) {
        if ( $column !== 'swiffle_color' ) {
            return $content;
        }
        $color = self::term_color( (int) $term_id );
        if ( $color === '' ) {
            return $content;
        }
        return $content . '<span style="display:inline-block;width:20px;height:20px;border-radius:50%;border:1px solid #c3c4c7;background:' . esc_attr( $color ) . '"></span>';
    }

    /* ------------------------------------------------------------------
     * Product page
     * ---------------------------------------------------------------- */

    public static function register_assets() {
        wp_register_style( 'swiffle-swatches', SWIFFLE_CLI_CS_DIR . 'swiffle_swatches.css', [], SWIFFLE_PLUGIN_VERSION );
        wp_register_script( 'swiffle-swatches', SWIFFLE_CLI_JS_DIR . 'swiffle_swatches.js', [], SWIFFLE_PLUGIN_VERSION, [ 'in_footer' => true, 'strategy' => 'defer' ] );
    }

    /** Marks the dropdown of a swatch attribute, so the CSS can hide it. */
    public static function dropdown_args( $args ) {
        if ( ! empty( $args['attribute'] ) && self::is_swatch_taxonomy( $args['attribute'] ) ) {
            $args['class'] = trim( ( $args['class'] ?? '' ) . ' swiffle-swatches-select' );
        }
        return $args;
    }

    public static function dropdown_html( $html, $args ) {

        $taxonomy = $args['attribute'] ?? '';
        $product  = $args['product'] ?? null;
        if ( ! $product || ! self::is_swatch_taxonomy( $taxonomy ) || ! taxonomy_exists( $taxonomy ) ) {
            return $html;
        }

        $options = $args['options'] ?? [];
        if ( empty( $options ) ) {
            $all     = $product->get_variation_attributes();
            $options = $all[ $taxonomy ] ?? [];
        }
        if ( empty( $options ) ) {
            return $html;
        }

        $terms = wc_get_product_terms( $product->get_id(), $taxonomy, [ 'fields' => 'all' ] );
        $label = wc_attribute_label( $taxonomy, $product );

        $buttons = '';
        foreach ( $terms as $term ) {
            if ( ! in_array( $term->slug, $options, true ) ) {
                continue;
            }
            $color = self::term_color( $term );
            $name  = $term->name;
            if ( $color !== '' ) {
                $buttons .= sprintf(
                    '<button type="button" class="swiffle-swatch" data-value="%1$s" aria-pressed="false" aria-label="%2$s" title="%2$s" style="--swiffle-swatch:%3$s"></button>',
                    esc_attr( $term->slug ),
                    esc_attr( $name ),
                    esc_attr( $color )
                );
            } else {
                $buttons .= sprintf(
                    '<button type="button" class="swiffle-swatch swiffle-swatch--text" data-value="%1$s" aria-pressed="false">%2$s</button>',
                    esc_attr( $term->slug ),
                    esc_html( $name )
                );
            }
        }
        if ( $buttons === '' ) {
            return $html;
        }

        wp_enqueue_style( 'swiffle-swatches' );
        wp_enqueue_script( 'swiffle-swatches' );

        return '<div class="swiffle-swatches-wrap">' . $html
            . '<div class="swiffle-swatches" role="group" aria-label="' . esc_attr( $label ) . '">' . $buttons . '</div>'
            . '<span class="swiffle-swatches-name" aria-live="polite"></span>'
            . '</div>';
    }
}

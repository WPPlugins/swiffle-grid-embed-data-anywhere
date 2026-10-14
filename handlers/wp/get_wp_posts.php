<?php
if (!defined('ABSPATH')) exit;

/**
 * Handler WordPress for cardSource = "category:..."
 * 
 */
class Swiffle_Handler_WP_Posts {

    public static function run($jreq, $pagesize, $ret_posts = []) {

        /* ------------------------------
         *  ORDER / ORDERBY
         * ------------------------------ */
        $orderby = "date";
        $order   = "DESC";

        if (isset($jreq->params->order) && is_string($jreq->params->order)) {
            $aorder = explode(",", $jreq->params->order);
            $orderby = $aorder[0];
            if (count($aorder) === 2) {
                $order = $aorder[1];
            }
        }

        /* ------------------------------
         *  ARGUMENTS WP_Query
         * ------------------------------ */
        $args = [
            // Posts only — never pages or other post types. WP_Query with a
            // search term ('s') and no explicit post_type falls back to
            // 'any', which pulls in pages and public CPTs; without a search
            // term it defaults to 'post'. Pin it so the filtered and
            // unfiltered results stay consistent (this source's category
            // list is the 'category' taxonomy, which is post-only anyway).
            'post_type'      => 'post',
            'posts_per_page' => $pagesize + 1,
            'offset'         => $pagesize * (isset($jreq->pg) ? absint($jreq->pg) : 0),
            'post_status'    => 'publish',
            'orderby'        => [$orderby => $order, 'ID' => 'DESC'],
        ];

        /* ------------------------------
         *  CATÉGORIES (slugs → term_ids)
         * ------------------------------ */
        $els = explode(':', $jreq->params->cardSource);
        $cat = $els[1];
        $cat_ids = [];

        if (!empty($els[1])) {
            $slugs = explode(',', $cat);
            foreach ($slugs as $slug) {
                $term = get_term_by('slug', trim($slug), 'category');
                if ($term && !is_wp_error($term)) {
                    $cat_ids[] = $term->term_id;
                }
            }
            if (!empty($cat_ids)) {
                $args['category__in'] = $cat_ids;
            }
        }

        /* ------------------------------
         *  SEARCH / FILTERTITLE
         * ------------------------------ */
        if (isset($jreq->filtertitle) && is_string($jreq->filtertitle) && strlen($jreq->filtertitle) > 0) {
            $args['s'] = $jreq->filtertitle;
        }

        /* ------------------------------
         *  GET POSTS
         * ------------------------------ */
        $have_more = 'n';
        $query = new WP_Query($args);

        if ($query->have_posts()) {

            if ($query->post_count === $pagesize + 1) {
                $have_more = "y";
            }

            $shown = 0;
            // $query->the_post() is WordPress core's own way of setting up
            // the $post global and calling setup_postdata() for template
            // tags (apply_filters('the_content'), Elementor, Divi…) — the
            // plugin itself never assigns $post directly.
            while ($query->have_posts() && $shown < $pagesize) {
                $query->the_post();
                $p = get_post();
                $shown++;

                $params = new \StdClass;
                $params->ID        = $p->ID;
                $params->category  = ($cat === "") ? "All content" : $cat;
                $params->url       = get_permalink($p->ID);
                $params->navurl    = get_post_meta($p->ID, 'NAV_URL', true) ?? '';
                $params->status    = $p->post_status;
                // post_password_required() is what get_the_content() checks
                // internally — 'publish' status alone says nothing about a
                // per-post password, and this response goes to an
                // unauthenticated endpoint, so the title/content below must
                // gate on it explicitly rather than assume "publish" means
                // "public".
                $is_protected      = post_password_required($p);
                $params->title     = $is_protected
                    /* translators: %s: protected post title */
                    ? sprintf(__('Protected: %s', 'swiffle-grid-embed-data-anywhere'), $p->post_title)
                    : $p->post_title;
                $params->author    = get_the_author_meta('display_name', $p->post_author);
                $params->name      = $p->post_name;
                $params->date_mod  = $p->post_modified;
                $params->date_mod_gmt = $p->post_modified_gmt;

                // Images
                $params->img           = get_the_post_thumbnail_url($p->ID, 'large');
                $params->img_medium    = get_the_post_thumbnail_url($p->ID, 'medium');
                $params->img_thumbnail = get_the_post_thumbnail_url($p->ID, 'thumbnail');

                if ($is_protected) {
                    // Never send the real content (or run it through
                    // 'the_content' — some filters, like excerpt generation
                    // in other plugins, read straight from the raw field
                    // regardless of the password gate).
                    $params->content = '';
                } else {
                    // apply_filters('the_content') is safe here: $post global
                    // is set to $p, so Elementor and other builders render the right post.
                    $content = get_post_field('post_content', $p->ID);
                    $content = apply_filters('the_content', $content);
                    $content = str_replace(']]>', ']]&gt;', $content);
                    $params->content = $content;
                }

                $ret_posts[] = $params;
            }

            // Restore the global $post to whatever it was before this loop,
            // so nothing outside this handler is affected.
            wp_reset_postdata();
        }

        /* ------------------------------
         *  WP HEADERS (optional)
         * ------------------------------ */
        $site_header = "";
        $site_footer = "";

        if (($jreq->headers ?? '') === 'y') {
            if (!isset($jreq->pg) || $jreq->pg == 0) {

                ob_start();
                wp_head();
                $html = ob_get_clean();
                $site_header = base64_encode($html);

                ob_start();
                wp_footer();
                $html = ob_get_clean();
                $site_footer = base64_encode($html);
            }
        }

        /* ------------------------------
         *  JSON RESPONSE
         * ------------------------------ */
        $RET = [
            "posts"       => $ret_posts,
            "have_more"   => $have_more,
            "site_header" => $site_header,
            "site_footer" => $site_footer
        ];

        // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
        if (isset($_POST["jreq"])) {
            wp_send_json_success($RET);
        }

        return $RET;
    }
}

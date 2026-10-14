<?php
if (!defined('ABSPATH')) exit;

class Swiffle_Handler_WP_Reviews {

    public static function run($jreq) {
        return [
            "params" => self::getReviews($jreq)
        ];
    }

    public static function run_mass($jreq) {
        $massrevs = [];

        // Cap how many cards one request can pull reviews for — each
        // iteration runs its own recursive comment-tree query, so this is
        // an unauthenticated endpoint and the cap avoids letting a single
        // request trigger an unbounded number of them.
        $ids = is_array($jreq->ids ?? null) ? array_slice($jreq->ids, 0, 50) : [];

        foreach ($ids as $id) {
            $jreq->carddata = $id;
            $massrevs[] = [
                "params" => self::getReviews($jreq)
            ];
        }

        return [
            "massrevs" => $massrevs
        ];
    }

    private static function getReviews($jreq) {

        $pg = isset($jreq->pg) ? absint($jreq->pg) : 1;
        if ($pg < 1) {
            $pg = 1;
        }
        $npg = $pg + 1;
        $pgs = 10;

        $Istart = ($pg - 1) * $pgs;
        $Iend   = $Istart + $pgs - 1;

        $params = new \StdClass;
        $params->id = absint($jreq->carddata ?? 0);
        $params->pg = $pg;
        $params->can_comment = "cant";
        $params->revs = [];

        // This runs on an unauthenticated endpoint — a private, draft, or
        // password-protected post's approved comments must not be exposed
        // just because its ID is guessable, the same way get_wp_posts.php
        // already gates that post's own content.
        if (get_post_status($params->id) !== 'publish' || post_password_required($params->id)) {
            return $params;
        }

        $params->nonce = Swiffle_Utilities::make_nonce('addcomment_' . $params->id . '0');

        if (comments_open($params->id)) {
            if (get_option('comment_registration') == 0 || is_user_logged_in()) {
                $params->can_comment = "";
            } else {
                $current_url = esc_url(isset($_SERVER['HTTP_REFERER']) ? sanitize_text_field(wp_unslash($_SERVER['HTTP_REFERER'])) : '');
                $login_url = wp_login_url($current_url);
                $params->can_comment = str_replace(
                    '<a ',
                    '<a class="no-flip" ',
                    htmlspecialchars_decode(
                        sprintf(
                            /* translators: %s: login page URL */
                            esc_attr__("You must be <a href=\"%s\">logged in</a> to post a comment.", 'swiffle-grid-embed-data-anywhere'),
                            $login_url
                        )
                    )
                );
            }
        } else {
            $params->can_comment = "";
        }

        $tree = [];
        self::build_tree($tree, 0, $params->id, 0);

        if (count($tree) > $pgs * $pg) {
            $params->more = '<span class="swiffle-btn no-flip more-comment" data-carddata="' . esc_attr($params->id) . '" data-npg="' . absint($npg) . '">More</span>';
        }

        $params->revs = array_slice($tree, $Istart, $pgs);

        for ($i = 0; $i < count($params->revs); $i++) {
            $params->revs[$i]->comment = str_replace(
                '~BR~',
                '<br>',
                sanitize_text_field(
                    htmlspecialchars(
                        str_replace(["\n", "<\r"], '~BR~', $params->revs[$i]->comment)
                    )
                )
            );

            $params->revs[$i]->nonce = Swiffle_Utilities::make_nonce(
                'addcomment_' . $params->id . $params->revs[$i]->id
            );
        }

        return $params;
    }

    private static function build_tree(&$tree, $level, $post_id, $parent_id) {

        $args = [
            'post_id' => $post_id,
            'orderby' => 'comment_date_gmt',
            'order'   => 'DESC',
            'status'  => 'approve',
            'parent'  => $parent_id
        ];

        $comments = get_comments($args);

        foreach ($comments as $comment) {

            $oneitem = new \StdClass;
            $oneitem->level  = $level;
            $oneitem->id     = $comment->comment_ID;
            $oneitem->avatar = get_avatar($comment->comment_author_email, 50);
            $oneitem->author = $comment->comment_author;
            $oneitem->rating = get_comment_meta($comment->comment_ID, 'rating', true);
            $oneitem->date   = get_comment_date(get_option('date_format'), $comment->comment_ID);
            $oneitem->format = get_option('date_format');
            $oneitem->title  = get_comment_meta($comment->comment_ID, "title", true);
            $oneitem->comment = $comment->comment_content;

            $tree[] = $oneitem;

            self::build_tree($tree, $level + 1, $post_id, $comment->comment_ID);
        }

        return $tree;
    }
}

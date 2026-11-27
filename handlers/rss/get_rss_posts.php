<?php
if (!defined('ABSPATH')) exit;

/**
 * Handler: Get RSS / Atom Feed Data
 *
 * Loads an RSS/Atom feed, extracts items, normalizes fields,
 * cleans HTML, handles images, and returns paginated results
 * in the Swiffle format.
 *
 */

class Swiffle_Handler_Rss_Posts {

    public static function run($jreq, $pagesize) {

        // Use the caller's (Swiffle_Handler_GetPosts) $pagesize — the same
        // value already echoed back in this response's "pagesize" field —
        // instead of re-deriving a possibly different one from $jreq->ps.
        $pg = isset($jreq->pg) ? intval($jreq->pg) : 0;

        // Get file content
        // cardSource = "rss:URL"
        $cardSource = is_string($jreq->cardSource ?? null) ? $jreq->cardSource : '';
        if (substr($cardSource, 0, 4) !== 'rss:') {
            return self::respond(["posts" => [], "alert" => __('No data','swiffle-grid-embed-data-anywhere')]);
        }
        $url = substr($cardSource, 4);
        // Block options for the description: "d" = full description (no
        // cut), "l" = keep the feed's links. Both off by default.
        $rssopts    = is_string($jreq->rssopts ?? null) ? $jreq->rssopts : '';
        $full_desc  = strpos($rssopts, 'd') !== false;
        $show_links = strpos($rssopts, 'l') !== false;
        // The only source allowed to fetch a remote URL's content. The feed is
        // kept 2 minutes, so the next pages do not download it again.
        $cache_key = 'feed:' . $url;
        $response  = Swiffle_Source_Loader::cache_get($cache_key, '', (int) apply_filters('swiffle_feed_cache_seconds', 2 * MINUTE_IN_SECONDS));
        if (!is_string($response) || $response === '') {
            $response = Swiffle_Source_Loader::get($url, 'content', 'full', true);
            if (is_string($response) && $response !== '') {
                Swiffle_Source_Loader::cache_set($cache_key, $response);
            }
        }
        if (!$response || !is_string($response)) {
            return self::respond(["posts" => [], "alert" => __('No data','swiffle-grid-embed-data-anywhere')]);
        }
        // ISO‑8859‑1 → UTF‑8
        if (strpos($response, 'ISO-8859-1') !== false) {
            $response = mb_convert_encoding($response, 'UTF-8', 'ISO-8859-1');
        }

        // Namespaces cleaning
        $response = preg_replace('/<(\/?media|\/?yt):([^>]+>)/', '<$1_$2', $response);

        libxml_use_internal_errors(true);
        $xml = simplexml_load_string($response,'SimpleXMLElement',LIBXML_NOCDATA | LIBXML_NONET);

        if (!$xml) {
            return self::respond(["posts" => [], "alert" => __('No data','swiffle-grid-embed-data-anywhere')]);
        }

        // Pagination
        $start = $pagesize * $pg;
        $end   = $start + $pagesize;
        $i     = 0;

        $ret_posts = [];

        // Extract source logo if present
        $source_logo = '';
        if (isset($xml->channel->image->url)) {
            $source_logo = (string)$xml->channel->image->url;
        }
        elseif (isset($xml->image->url)) {
            $source_logo = (string)$xml->image->url;
        }

        // -------------------------
        //      RSS 2.0
        // -------------------------
        if (isset($xml->channel) && isset($xml->channel->item)) {

            foreach ($xml->channel->item as $entry) {

                if ($i >= $start && $i <= $end) {

                    $p = new \StdClass;
                    $p->tag    = (string) ($xml->channel->title ?? '');
                    $p->author = $p->tag;

                    $dc = $entry->children('http://purl.org/dc/elements/1.1/');
                    if (!empty($dc->creator)) {
                        $p->author = trim((string)$dc->creator);
                    }

                    $p->title  = (string)$entry->title;

                    $p->url    = (string)$entry->link;

                    $p->img = "";

                    $media   = $entry->children('http://search.yahoo.com/mrss/');
                    $content = $entry->children('http://purl.org/rss/1.0/modules/content/');

                    // 1) media:content (namespace)
                    if ($p->img === "" && isset($media->content->attributes()->url)) {
                        $p->img = (string)$media->content->attributes()->url;
                    }

                    // 1b) media:content multiples avec medium="image"
                    if ($p->img === "") {
                        foreach ($media->content as $mc) {
                            $attrs = $mc->attributes();
                            if (isset($attrs['medium']) && (string)$attrs['medium'] === 'image' && isset($attrs['url'])) {
                                $p->img = (string)$attrs['url'];
                                break;
                            }
                        }
                    }

                    // 2) media:thumbnail
                    if ($p->img === "" && isset($media->thumbnail->attributes()->url)) {
                        $p->img = (string)$media->thumbnail->attributes()->url;
                    }

                    // 3) fallback if renamed in media_thumbnail
                    if ($p->img === "" && isset($entry->media_thumbnail['url'])) {
                        $p->img = (string)$entry->media_thumbnail['url'];
                    }

                    // 4) media_content (without namespace, broken flow
                    if ($p->img === "" && isset($entry->media_content['url'])) {
                        $p->img = (string)$entry->media_content['url'];
                    }

                    // 5) enclosure image/*
                    if ($p->img === "" && isset($entry->enclosure)) {
                        $type = (string)$entry->enclosure['type'];
                        if (strpos($type, 'image/') === 0 && isset($entry->enclosure['url'])) {
                            $p->img = (string)$entry->enclosure['url'];
                        }
                    }

                    // 6) <figure><img> in content:encoded
                    if ($p->img === "" && !empty($content->encoded)) {
                        if (preg_match('/<figure[^>]*>\s*<img[^>]+src="([^"]+)"/i', (string)$content->encoded, $m)) {
                            $p->img = $m[1];
                        }
                    }

                    // 7) <img> in content:encoded
                    if ($p->img === "" && !empty($content->encoded)) {
                        if (preg_match('/<img[^>]+src="([^"]+)"/i', (string)$content->encoded, $m)) {
                            $p->img = $m[1];
                        }
                    }

                    // 8) data-src / srcset in content:encoded
                    if ($p->img === "" && !empty($content->encoded)) {
                        $html = (string)$content->encoded;
                        if (preg_match('/data-src="([^"]+)"/i', $html, $m)) {
                            $p->img = $m[1];
                        } elseif (preg_match('/srcset="([^"]+)"/i', $html, $m)) {
                            $p->img = explode(' ', trim($m[1]))[0];
                        }
                    }

                    // 9) <img> in description (double then simple quotes)
                    if ($p->img === "" && preg_match('/<img[^>]+src="([^"]+)"/i', (string)$entry->description, $m)) {
                        $p->img = $m[1];
                    }
                    if ($p->img === "" && preg_match('/<img[^>]+src=\'([^\']+)\'/i', (string)$entry->description, $m)) {
                        $p->img = $m[1];
                    }

                    // 10) no picture in the feed: the article page's own share
                    // picture, or the default one (see the end of run()).
                    $p->img = self::usable_image($p->img, $p->url);

                    // description: the feed's own short summary is preferred.
                    // When it holds no real text (empty, "..."), a short
                    // excerpt of the full article (content:encoded) is used
                    // instead, so a card never carries a whole post.
                    $p->description = wp_kses_post((string)$entry->description);
                    if (!preg_match('/[\p{L}\p{N}]/u', wp_strip_all_tags($p->description)) && !empty($content->encoded)) {
                        $p->description = esc_html(wp_trim_words(wp_strip_all_tags((string)$content->encoded), 55));
                    }

                    // publication date
                    $p->date = self::format_date((string)$entry->pubDate);
                    if ($p->date === '' && !empty($dc->date)) {
                        $p->date = self::format_date((string)$dc->date);
                    }

                    // Everything above this point is untrusted remote feed
                    // data — plain-text fields are stripped of markup, URLs
                    // are scheme-restricted, right before this handler's
                    // response reaches the client.
                    $p->tag    = sanitize_text_field($p->tag);
                    $p->author = sanitize_text_field($p->author);
                    $p->title  = sanitize_text_field($p->title);
                    $p->url    = esc_url_raw($p->url);

                    // Add source logo
                    $p->source_logo = esc_url_raw($source_logo);
                    // Author line of the card: author, feed name, date.
                    $p->author_display = self::author_line($p);

                    $ret_posts[] = $p;
                }

                $i++;
            }
        }

        // -------------------------
        //          ATOM
        // -------------------------
        else {

            foreach ($xml->entry as $entry) {

                if ($i >= $start && $i <= $end) {

                    $p = new \StdClass;

                    // Tag (feed title)
                    $p->tag = (string) ($xml->title ?? '');

                    // Author
                    $p->author = '';
                    if (!empty($entry->author->name)) {
                        $p->author = (string)$entry->author->name;
                    } elseif (!empty($xml->author->name)) {
                        $p->author = (string)$xml->author->name;
                    }

                    // Title
                    $p->title = (string)$entry->title;

                    // URL
                    $p->url = '';
                    foreach ($entry->link as $link) {
                        $rel = (string)$link['rel'];
                        if ($rel === 'alternate') {
                            $p->url = (string)$link['href'];
                            break;
                        }
                        if (!$p->url) {
                            $p->url = (string)$link['href'];
                        }
                    }
                    if (!$p->url && isset($entry->link['href'])) {
                        $p->url = (string)$entry->link['href'];
                    }

                    $p->img = "";

                    // media:group namespace (YouTube, Google News, etc.)
                    $media = $entry->children('http://search.yahoo.com/mrss/');

                    // 1) media:thumbnail
                    if ($p->img === "" && isset($media->thumbnail['url'])) {
                        $p->img = (string)$media->thumbnail['url'];
                    }

                    // 2) media:content (ATOM may have)
                    if ($p->img === "" && isset($media->content['url'])) {
                        $p->img = (string)$media->content['url'];
                    }

                    // 3) media:group > media_thumbnail (YouTube)
                    if ($p->img === "" && isset($entry->media_group->media_thumbnail['url'])) {
                        $p->img = (string)$entry->media_group->media_thumbnail['url'];
                    }

                    // 4) <img> in media_description
                    if ($p->img === "" && isset($entry->media_group->media_description)) {
                        if (preg_match('/<img[^>]+src="([^"]+)"/i', (string)$entry->media_group->media_description, $m)) {
                            $p->img = $m[1];
                        }
                    }

                    // 5) <img> in content
                    if ($p->img === "" && isset($entry->content)) {
                        if (preg_match('/<img[^>]+src="([^"]+)"/i', (string)$entry->content, $m)) {
                            $p->img = $m[1];
                        }
                    }

                    // 6) no picture in the feed: the article page's own share
                    // picture, or the default one (see the end of run()).
                    $p->img = self::usable_image($p->img, $p->url);

                    // -------------------------
                    // Description
                    // -------------------------

                    $p->description = "";

                    // summary
                    if ($entry->summary) {

                        $type = (string)$entry->summary['type'];
                        $raw  = (string)$entry->summary;

                        if ($type === 'html') {
                            $p->description = wp_kses_post($raw);
                        } else {
                            $p->description = nl2br(esc_html($raw));
                        }
                    }

                    // content
                    if ($entry->content) {
                        $txt = wp_kses((string)$entry->content, [
                            'p'      => [],
                            'br'     => [],
                            'em'     => [],
                            'strong' => [],
                            'a'      => ['href' => true, 'title' => true, 'target' => true, 'rel' => true],
                        ]);
                        $p->description .= ($p->description ? "<br>" : "") . $txt;
                    }

                    // media:description (YouTube and other video feeds): plain
                    // text, only when the entry has no summary or content.
                    if (!preg_match('/[\p{L}\p{N}]/u', wp_strip_all_tags($p->description)) && isset($entry->media_group->media_description)) {
                        $p->description = nl2br(esc_html(trim((string)$entry->media_group->media_description)));
                    }

                    // publication date
                    $p->date = self::format_date((string)($entry->published ?? ''));
                    if ($p->date === '') {
                        $p->date = self::format_date((string)($entry->updated ?? ''));
                    }

                    // YouTube video — the feed is a remote, untrusted source;
                    // a real video ID is always this exact shape, so anything
                    // else is rejected rather than concatenated into markup.
                    if (isset($entry->yt_videoId) && preg_match('/^[A-Za-z0-9_-]{6,20}$/', (string)$entry->yt_videoId)) {
                        $p->video =
                            '<iframe width="100%" style="min-height:40vh" src="https://www.youtube.com/embed/' .
                            (string)$entry->yt_videoId .
                            '" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
                    }

                    // Everything above this point is untrusted remote feed
                    // data — plain-text fields are stripped of markup, URLs
                    // are scheme-restricted, right before this handler's
                    // response reaches the client.
                    $p->tag    = sanitize_text_field($p->tag);
                    $p->author = sanitize_text_field($p->author);
                    $p->title  = sanitize_text_field($p->title);
                    $p->url    = esc_url_raw($p->url);

                    // Add source logo
                    $p->source_logo = esc_url_raw($source_logo);
                    // Author line of the card: author, feed name, date.
                    $p->author_display = self::author_line($p);

                    $ret_posts[] = $p;
                }

                $i++;
            }
        }

        // Descriptions: links kept or turned into plain text, then cut to a
        // short text unless the block asks for the full description.
        foreach ($ret_posts as $p) {
            $p->description = self::shape_description((string) $p->description, $full_desc, $show_links);
        }

        // Final pagination
        $have_more = 'n';
        if (count($ret_posts) === $pagesize + 1) {
            $have_more = 'y';
            array_pop($ret_posts);
        }

        // Items of this page with no picture in the feed: the share picture of
        // their article page (og:image), read once and kept (see
        // Swiffle_Source_Loader::page_images()). Developers can turn this off
        // with the swiffle_rss_page_images filter.
        $default = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'><rect width='600' height='400' fill='%23e0e0e0'/><circle cx='460' cy='110' r='40' fill='%23c8c8c8'/><polygon points='80,320 200,220 300,300 420,180 520,320' fill='%23b0b0b0'/></svg>";
        $missing = [];
        foreach ($ret_posts as $p) {
            if ($p->img === "" && $p->url !== "") {
                $missing[] = $p->url;
            }
        }
        $page_images = ($missing && apply_filters('swiffle_rss_page_images', true, $url))
            ? Swiffle_Source_Loader::page_images($missing)
            : [];
        foreach ($ret_posts as $p) {
            if ($p->img === "") {
                $p->img = !empty($page_images[$p->url]) ? $page_images[$p->url] : $default;
            }
        }

        return self::respond([
            "posts"     => $ret_posts,
            "have_more" => $have_more,
            "pagesize"  => $pagesize
        ]);
    }

    /**
     * Author line of a card: "Author, Feed name, date". The author is left
     * out when it is the feed name itself (a YouTube channel, for example).
     */
    protected static function author_line($p) {
        $parts = [];
        if ($p->author !== '') {
            $parts[] = $p->author;
        }
        if ($p->tag !== '' && strcasecmp(trim($p->tag), trim($p->author)) !== 0) {
            $parts[] = $p->tag;
        }
        if (($p->date ?? '') !== '') {
            $parts[] = $p->date;
        }
        return implode(', ', $parts);
    }

    /**
     * Description of an item, already filtered (wp_kses_post or esc_html).
     * Links: kept only when the block asks for them, as http(s) links that
     * open in a new tab and are marked as external (nofollow, ugc);
     * otherwise their text stays and bare web addresses are removed.
     * Length: cut after about 300 characters of text, at the end of a word,
     * unless the block asks for the full description.
     */
    protected static function shape_description($html, $full, $links) {
        if ($html === '') {
            return '';
        }
        if ($links) {
            // Bare addresses in plain text (YouTube) become links too.
            $html = make_clickable($html);
            $html = preg_replace_callback('#<a\b[^>]*>#i', function ($m) {
                if (!preg_match('#\bhref\s*=\s*(["\'])(.*?)\1#i', $m[0], $h)) {
                    return '<a>';
                }
                $href = esc_url(html_entity_decode($h[2], ENT_QUOTES), ['http', 'https']);
                if ($href === '') {
                    return '<a>';
                }
                return '<a href="' . $href . '" target="_blank" rel="nofollow noopener noreferrer ugc" class="no-flip">';
            }, $html);
        } else {
            $html = preg_replace('#<a\b[^>]*>(.*?)</a>#is', '$1', $html);
            // Bare web addresses in the text (not inside an attribute).
            $html = preg_replace('#(?<![="\'/\w])(?:https?://|www\.)[^\s<]+#i', '', $html);
            // A separator left alone at the end of a line ("Shop now: ", "Code - ").
            $html = preg_replace('#[ \t]+[-:|]+[ \t]*(?=<br|\r|\n|$)#u', '', $html);
            // Lines left empty once their address is gone.
            $html = preg_replace('#(?:\s*<br\s*/?>\s*){3,}#i', '<br><br>', $html);
            $html = preg_replace('#^(?:\s*<br\s*/?>)+|(?:<br\s*/?>\s*)+$#i', '', trim($html));
        }
        if ($full) {
            return $html;
        }
        return self::cut_html($html, (int) apply_filters('swiffle_rss_description_length', 300));
    }

    /**
     * Keeps the first $limit characters of text of an HTML fragment, ending
     * on a whole word followed by an ellipsis, with its tags kept and closed.
     */
    protected static function cut_html($html, $limit) {
        if ($limit <= 0 || mb_strlen(html_entity_decode(wp_strip_all_tags($html), ENT_QUOTES, 'UTF-8')) <= $limit) {
            return $html;
        }
        $parts = preg_split('#(<[^>]+>)#', $html, -1, PREG_SPLIT_DELIM_CAPTURE | PREG_SPLIT_NO_EMPTY);
        $out   = '';
        $count = 0;
        foreach ($parts as $part) {
            if ($part[0] === '<') {
                $out .= $part;
                continue;
            }
            $text = html_entity_decode($part, ENT_QUOTES, 'UTF-8');
            $len  = mb_strlen($text);
            if ($count + $len <= $limit) {
                $out   .= $part;
                $count += $len;
                continue;
            }
            $piece = mb_substr($text, 0, $limit - $count);
            $space = mb_strrpos($piece, ' ');
            if ($space !== false && $space > 0) {
                $piece = mb_substr($piece, 0, $space);
            }
            $out .= esc_html(rtrim($piece, " \t\n\r,;:.-"));
            // No ellipsis alone on a new line: line breaks before it go.
            $out = rtrim(preg_replace('#(?:\s*<br\s*/?>)+\s*$#i', '', $out)) . '…';
            break;
        }
        return force_balance_tags($out);
    }

    /**
     * A picture URL found in the feed, kept only when it is a real http(s)
     * address (a host with a dot); a relative one only when it names an image
     * file, then made absolute against the item's link. Anything else (an
     * embed placeholder such as "visualisation/123", a broken value) gives ''
     * so the item falls back to its article page's share picture.
     */
    protected static function usable_image($img, $base) {
        $img = trim(html_entity_decode((string)$img, ENT_QUOTES));
        if ($img === '') {
            return '';
        }
        if (!preg_match('#^([a-z][a-z0-9+.-]*:|//)#i', $img)) {
            // A relative address is a real picture only when it names an
            // image file; otherwise it is an embed placeholder.
            if ($base === '' || !preg_match('/\.(jpe?g|png|gif|webp|avif|svg)(\?|#|$)/i', $img)) {
                return '';
            }
            $img = \WP_Http::make_absolute_url($img, $base);
        } elseif (strpos($img, '//') === 0) {
            $img = 'https:' . $img;
        }
        $scheme = wp_parse_url($img, PHP_URL_SCHEME);
        $host   = (string) wp_parse_url($img, PHP_URL_HOST);
        if (!in_array($scheme, ['http', 'https'], true) || strpos($host, '.') === false) {
            return '';
        }
        return esc_url_raw($img);
    }

    /**
     * Turns a feed date (RFC 822 for RSS, ISO 8601 for Atom) into the
     * site's date format. Returns '' when the date cannot be read.
     */
    protected static function format_date($raw) {
        $raw = trim((string)$raw);
        if ($raw === '') {
            return '';
        }
        $ts = strtotime($raw);
        if ($ts === false || $ts <= 0) {
            return '';
        }
        return sanitize_text_field(wp_date(get_option('date_format'), $ts));
    }

    protected static function respond($RET) {
        // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- presence check only (deciding AJAX vs internal-call response mode), no value is read or acted upon here.
        if (isset($_POST["jreq"])) {
            \wp_send_json_success($RET);
        }
        return $RET;
    }

}

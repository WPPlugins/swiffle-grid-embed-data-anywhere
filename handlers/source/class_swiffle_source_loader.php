<?php
if (!defined('ABSPATH')) exit;

class Swiffle_Source_Loader {

    /**
     * Return RSS, XLSX, CSV data OR attachment URL/ID.
     *
     * $source may be:
     *   - a remote URL (RSS only — the CSV/XLSX handlers never pass a URL
     *     here, they always resolve a Media Library file first);
     *   - a file name (what the block's "Choose from Media Library" picker
     *     stores for CSV/CSV;/XLSX, and legacy / manual entry): matched
     *     against the Media Library by basename, most recent upload wins —
     *     so re-uploading under the same name keeps the block on the latest
     *     version. WordPress's own wp_unique_filename() never actually lets
     *     the new upload keep that literal name once one already exists (it
     *     appends "-1", "-2", … to avoid a filesystem collision, same as it
     *     appends "-scaled" for a downsized original), so the match allows
     *     exactly those two WordPress-generated suffixes — still anchored to
     *     the full stem so "data" won't match "metadata", just not "data.jpg"
     *     only. A name with no extension falls back to "<base>.<any-ext>".
     *
     * $ret  = 'content' (default), 'url', 'id', 'array'
     * $size = 'full' | 'medium' | 'large' | 'thumbnail'
     * $allow_remote_content = pass true to allow this call to fetch a
     *   remote URL's content server-side. Defaults to false.
     */
    public static function get( $source, $ret = 'content', $size = 'full', $allow_remote_content = false ) {

        // ---------------------------------------------------------
        // 1. remote URL (CSV, XLSX, RSS, JSON…)
        // ---------------------------------------------------------
        if ( filter_var( $source, FILTER_VALIDATE_URL ) ) {

            // Fetching a remote URL server-side and returning its body is
            // a distinct capability, used only by the RSS source
            // (readme.txt, "External services", #1) — every other caller
            // leaves this false.
            if ( ! $allow_remote_content || $ret !== 'content' ) {
                return false;
            }

            $scheme = wp_parse_url( $source, PHP_URL_SCHEME );
            if ( ! in_array( $scheme, [ 'http', 'https' ], true ) ) {
                return false;
            }

            // wp_safe_remote_get() (not wp_remote_get()) rejects loopback,
            // private and link-local addresses (reject_unsafe_urls) — this
            // URL can come from a remotely-embedded block (see the
            // boqVpod_call query var), so it must never be trusted to reach
            // internal hosts.
            $response = wp_safe_remote_get( $source, [
                'timeout' => 10,
                'redirection' => 5,
            ]);

            if ( is_wp_error( $response ) ) {
                return false;
            }

            return wp_remote_retrieve_body( $response );
        }

        // ---------------------------------------------------------
        // 2. Resolve a file NAME against the Media Library
        //    _wp_attached_file holds a path relative to the uploads dir
        //    ("2026/09/data.xlsx", or just "data.xlsx" for un-dated
        //    uploads). Newest matching upload wins (ORDER BY post_date DESC).
        //
        //    The stored basename can carry two WordPress-generated suffixes
        //    on top of the plain "<stem>.<ext>":
        //      - "-scaled" for a downsized original (big_image_size_threshold);
        //      - "-<N>" (N = 1, 2, 3…), which wp_unique_filename() appends
        //        the moment a file of that name already exists in that
        //        month's uploads folder — i.e. on EVERY re-upload meant to
        //        "replace" an existing CSV/XLSX/image by re-using its name,
        //        since the original is never overwritten. Without matching
        //        this, the freshly re-uploaded file can never be found and
        //        the stale original keeps winning "most recent" by default.
        //      - both combined, "-<N>-scaled", when a re-uploaded image is
        //        also above the scaling threshold.
        //    A regex keeps this anchored to the full stem (still not a
        //    loose substring match — "data" won't match "metadata"), unlike
        //    a wildcard LIKE which could not express "digits only".
        // ---------------------------------------------------------
        global $wpdb;

        $filename = sanitize_file_name( $source );
        if ( $filename === '' ) {
            return false;
        }

        $has_ext = (bool) preg_match( '/\.[A-Za-z0-9]+$/', $filename );
        if ( $has_ext ) {
            $ext  = strrchr( $filename, '.' );                          // ".jpg"
            $stem = substr( $filename, 0, - strlen( $ext ) );           // "name"
            $ext_pattern = '\\.' . preg_quote( substr( $ext, 1 ), '/' ); // "\.jpg"
        } else {
            $stem = $filename;
            $ext_pattern = '\\.[A-Za-z0-9]+';                            // "<stem>.<any-ext>"
        }
        $stem_pattern = preg_quote( $stem, '/' );
        $regex = '(^|/)' . $stem_pattern . '(-[0-9]+)?(-scaled)?' . $ext_pattern . '$';

        $cache_key = 'swiffle_media_lookup_' . md5( ( $has_ext ? 'e:' : 'b:' ) . $filename );
        $attachment_id = wp_cache_get($cache_key, 'swiffle_grid');
        if ($attachment_id === false) {
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- WP core tables ($wpdb->posts/$wpdb->postmeta are fixed WP properties, never user input); no higher-level WP API resolves an attachment by stored basename (plus WordPress's own uniquify/scaled suffixes) with "most recent wins"; the pattern is a single bound %s placeholder. Result cached just below.
            $attachment_id = $wpdb->get_var( $wpdb->prepare(
                "SELECT p.ID
                FROM $wpdb->posts p
                INNER JOIN $wpdb->postmeta pm
                    ON p.ID = pm.post_id
                WHERE p.post_type = 'attachment'
                AND pm.meta_key = '_wp_attached_file'
                AND pm.meta_value REGEXP %s
                ORDER BY p.post_date DESC
                LIMIT 1",
                $regex
            ) );
            wp_cache_set($cache_key, $attachment_id ? $attachment_id : 0, 'swiffle_grid', 300);
        }

        if ( ! $attachment_id ) {
            return false;
        }

        return self::resolve_attachment( (int) $attachment_id, $ret, $size );
    }

    /**
     * Shared return logic for a resolved attachment ID: id / url / array /
     * raw file content, with image-size handling for url + array.
     */
    private static function resolve_attachment( $attachment_id, $ret, $size ) {

        // ---------------------------------------------------------
        // 3. ID requested
        // ---------------------------------------------------------
        if ($ret === 'id') {
            return $attachment_id;
        }

        // Original URL (souvent -scaled)
        $url = wp_get_attachment_url($attachment_id);

        // ---------------------------------------------------------
        // 4. ReturnURL with size management
        // ---------------------------------------------------------
        if ($ret === 'url') {

            // If size requested
            if ($size !== 'full') {
                $img = wp_get_attachment_image_src($attachment_id, $size);

                if ($img && !empty($img[0])) {
                    return $img[0];
                }
            }

            // Else full
            return $url;
        }

        // ---------------------------------------------------------
        // 5. Array return requested (id + url) with size handeling
        // ---------------------------------------------------------
        if ($ret === 'array') {

            if ($size !== 'full') {
                $img = wp_get_attachment_image_src($attachment_id, $size);

                if ($img && !empty($img[0])) {
                    return [
                        'id'  => $attachment_id,
                        'url' => $img[0],
                    ];
                }
            }

            return [
                'id'  => $attachment_id,
                'url' => $url,
            ];
        }

        // ---------------------------------------------------------
        // 6. Return content (CSV, XLSX, JSON…)
        // ---------------------------------------------------------
        $path = get_attached_file( $attachment_id );

        if ( ! $path || ! file_exists( $path ) ) {
            return false;
        }

        return file_get_contents( $path );
    }

    /**
     * Resolve a free-text address to "lat,lon" via Nominatim, honoring its
     * usage policy's 1-request/second cap (https://operations.osmfoundation.org/policies/nominatim/)
     * and this plugin's own 30-day cache. Returns the cached/fresh "lat,lon"
     * string, or null if nothing could be resolved.
     */
    public static function geocode( $address ) {
        $clean = trim( (string) $address );
        if ( $clean === '' ) {
            return null;
        }

        if ( preg_match( '/washington/i', $clean ) && ! preg_match( '/district|columbia|usa/i', $clean ) ) {
            $clean = 'Washington, District of Columbia, USA';
        }

        $cache_key = md5( $clean );
        $cached = self::swiffle_geo_cache_get( $cache_key );
        if ( $cached !== null ) {
            return $cached;
        }

        // Applies across concurrent requests too, via a short-lived
        // transient timestamp — a page with many MAP_ rows, or several
        // visitors loading different pages at once, could otherwise burst
        // past Nominatim's 1/second limit.
        $last_call = get_transient( 'swiffle_geo_last_call' );
        if ( $last_call !== false ) {
            $elapsed = microtime( true ) - (float) $last_call;
            if ( $elapsed < 1.1 ) {
                usleep( (int) ( ( 1.1 - $elapsed ) * 1000000 ) );
            }
        }
        set_transient( 'swiffle_geo_last_call', microtime( true ), 5 );

        $response = wp_safe_remote_get(
            'https://nominatim.openstreetmap.org/search?format=json&q=' . urlencode( $clean ),
            [
                'timeout' => 10,
                'headers' => [
                    // Required by Nominatim's usage policy: a real, identifying User-Agent.
                    'User-Agent' => 'SwiffleGrid/' . SWIFFLE_PLUGIN_VERSION . ' (+https://swiffle-grid.com)',
                ],
            ]
        );

        if ( is_wp_error( $response ) ) {
            return null;
        }

        $body = json_decode( wp_remote_retrieve_body( $response ), true );
        $best = null;
        foreach ( (array) $body as $item ) {
            if ( ! empty( $item['lat'] ) && ! empty( $item['lon'] ) ) {
                if ( $best === null || ( $item['importance'] ?? 0 ) > ( $best['importance'] ?? 0 ) ) {
                    $best = $item;
                }
            }
        }

        if ( ! $best ) {
            return null;
        }

        $coords = $best['lat'] . ',' . $best['lon'];
        self::swiffle_geo_cache_set( $cache_key, $coords );
        return $coords;
    }

    /**
     * All geocoded addresses live under this ONE transient, as a small
     * pruned map (md5(address) => [coords, exp]) — never one transient
     * per address. Same pattern, and same reasoning, as
     * swiffle_store_origin_token() in class_swiffle_api_core.php: a
     * dynamic/per-value transient key is a known WP.org review flag,
     * since with no persistent object cache (most shared hosting) an
     * expired transient's wp_options rows are only cleaned up when
     * re-read under the SAME key, which a one-shot address never is —
     * they'd otherwise accumulate forever. Bounding to 500 entries and
     * pruning on every write keeps this to one well-known, self-cleaning
     * transient.
     */
    private static function swiffle_geo_cache_get( $key ) {
        $store = get_transient( 'swiffle_geo_cache' );
        if ( ! is_array( $store ) || ! isset( $store[ $key ] ) || $store[ $key ]['exp'] < time() ) {
            return null;
        }
        return $store[ $key ]['coords'];
    }

    private static function swiffle_geo_cache_set( $key, $coords ) {
        $store = get_transient( 'swiffle_geo_cache' );
        if ( ! is_array( $store ) ) $store = [];
        $now = time();
        foreach ( $store as $k => $entry ) {
            if ( ! isset( $entry['exp'] ) || $entry['exp'] < $now ) unset( $store[ $k ] );
        }
        if ( count( $store ) >= 500 ) {
            uasort( $store, function( $a, $b ) { return $a['exp'] <=> $b['exp']; } );
            array_shift( $store );
        }
        $store[ $key ] = [ 'coords' => $coords, 'exp' => $now + 30 * DAY_IN_SECONDS ];
        set_transient( 'swiffle_geo_cache', $store, 30 * DAY_IN_SECONDS );
    }

    /**
     * Cheap sanity check on the first bytes of a fetched source file,
     * before any parsing, so that picking the wrong file (a JPG, or a
     * comma CSV chosen for the semicolon source, …) fails with a clear
     * message instead of producing garbage cards.
     *
     * $kind : 'csv' (comma) | 'csvs' (semicolon) | 'xlsx'
     * Returns true when the sample looks right, or a human-readable error
     * string when it does not.
     */
    public static function sniff_format( $bytes, $kind ) {

        if ( ! is_string( $bytes ) || $bytes === '' ) {
            return __( 'The selected file is empty.', 'swiffle-grid-embed-data-anywhere' );
        }

        // ---- XLSX: must be a ZIP container (PK magic) --------------------
        if ( $kind === 'xlsx' ) {
            $magic = substr( $bytes, 0, 4 );
            if ( $magic !== "PK\x03\x04" && $magic !== "PK\x05\x06" && $magic !== "PK\x07\x08" ) {
                return __( 'This file is not a valid XLSX spreadsheet. Select an .xlsx file, or use a CSV data source for a .csv file.', 'swiffle-grid-embed-data-anywhere' );
            }
            return true;
        }

        // ---- CSV (comma / semicolon) -----------------------------------
        $sample = substr( $bytes, 0, 4096 );

        // 1) Reject binary / clearly-not-text payloads.
        if ( strpos( $sample, "\0" ) !== false ) {
            return __( 'This file is not a text/CSV file.', 'swiffle-grid-embed-data-anywhere' );
        }
        foreach ( [ "PK\x03\x04", "%PDF", "\xFF\xD8\xFF", "\x89PNG", "GIF8", "\x1F\x8B" ] as $m ) {
            if ( strncmp( $bytes, $m, strlen( $m ) ) === 0 ) {
                return __( 'This file is not a text/CSV file.', 'swiffle-grid-embed-data-anywhere' );
            }
        }
        $head = ltrim( $sample );
        $head_l = strtolower( substr( $head, 0, 15 ) );
        if ( strncmp( $head_l, '<!doctype', 9 ) === 0 || strncmp( $head_l, '<html', 5 ) === 0 || strncmp( $head_l, '<?xml', 5 ) === 0 ) {
            return __( 'This file is not a CSV file (it looks like an HTML or XML document).', 'swiffle-grid-embed-data-anywhere' );
        }
        if ( $head !== '' && ( $head[0] === '{' || $head[0] === '[' ) ) {
            return __( 'This file is not a CSV file (it looks like JSON).', 'swiffle-grid-embed-data-anywhere' );
        }

        // 2) Delimiter check on the first non-empty line.
        $bom = pack( 'CCC', 0xEF, 0xBB, 0xBF );
        if ( substr( $sample, 0, 3 ) === $bom ) {
            $sample = substr( $sample, 3 );
        }
        $sample = str_replace( [ "\r\n", "\r" ], "\n", $sample );
        $first_line = '';
        foreach ( explode( "\n", $sample ) as $ln ) {
            if ( trim( $ln ) !== '' ) { $first_line = $ln; break; }
        }
        if ( $first_line === '' ) {
            return __( 'The selected file has no readable header row.', 'swiffle-grid-embed-data-anywhere' );
        }

        $want    = ( $kind === 'csvs' ) ? ';' : ',';
        $n_want  = count( str_getcsv( $first_line, $want ) );
        $n_other = count( str_getcsv( $first_line, ( $kind === 'csvs' ) ? ',' : ';' ) );

        if ( $n_want < 2 && $n_other >= 2 ) {
            return ( $kind === 'csvs' )
                ? __( 'This looks like a comma-separated file — use the "CSV" data source instead of "CSV (semicolon)".', 'swiffle-grid-embed-data-anywhere' )
                : __( 'This looks like a semicolon-separated file — use the "CSV (semicolon)" data source instead of "CSV".', 'swiffle-grid-embed-data-anywhere' );
        }

        // 3) Soft check: at least one recognised Swiffle column.
        $has_swiffle_col = false;
        foreach ( str_getcsv( $first_line, $want ) as $col ) {
            $c = strtoupper( trim( $col ) );
            foreach ( [ 'TIT_', 'IMG_', 'IMGZ_', 'IMGZFS_', 'SLIDE_', 'SLIDEFULL_', 'SLIDEZOOM_', 'MAP_', 'NAV_', 'HIDDEN_', 'FLT_', 'FLTD_' ] as $t ) {
                if ( strncmp( $c, $t, strlen( $t ) ) === 0 ) { $has_swiffle_col = true; break 2; }
            }
        }
        if ( ! $has_swiffle_col ) {
            return __( 'This CSV has no Swiffle columns (TIT_, IMG_, SLIDE_, MAP_, ...). Check that the right file is selected.', 'swiffle-grid-embed-data-anywhere' );
        }

        return true;
    }

    /**
     * Filter panel for table sources (CSV, Excel and any source read as rows).
     *
     * Columns whose name starts with FLT_ (filter only) or FLTD_ (filter and
     * shown on the card) become filters: the panel lists their values as
     * checkboxes, or a text field when there are more than 30 values. A cell
     * may hold several values separated by commas ("Organic, Local").
     * The search words of the panel are looked for in every column.
     *
     * @param array  $header Column names (first row).
     * @param array  $rows   Data rows, in file order.
     * @param object $jreq   Request: filtertitle (search words) and block_filter
     *                       (base64 JSON, keys c<column index>).
     * @return array [ 'rows' => kept rows, 'filters' => list of filters for the panel ]
     */
    public static function filter_table( $header, $rows, $jreq ) {
        $max_choices = 30;
        $filters     = [];
        foreach ( (array) $header as $idx => $name ) {
            $name = trim( (string) $name );
            if ( ! preg_match( '/^(FLTD?)_(.+)$/i', $name, $m ) ) {
                continue;
            }
            $values = [];
            foreach ( $rows as $row ) {
                foreach ( self::cell_values( $row[ $idx ] ?? '' ) as $v ) {
                    $values[ self::fold( $v ) ] = $v;
                }
            }
            natcasesort( $values );
            $values    = array_values( $values );
            $filters[] = [
                'key'    => 'c' . $idx,
                'label'  => str_replace( '_', ' ', $m[2] ),
                'type'   => count( $values ) > $max_choices ? 'text' : 'choice',
                'values' => count( $values ) > $max_choices ? [] : $values,
            ];
        }

        $crit = [];
        if ( isset( $jreq->block_filter ) && is_string( $jreq->block_filter ) ) {
            $decoded = json_decode( base64_decode( $jreq->block_filter ), true );
            $crit    = is_array( $decoded ) ? $decoded : [];
        }
        $search = isset( $jreq->filtertitle ) && is_string( $jreq->filtertitle ) ? trim( $jreq->filtertitle ) : '';

        $active = [];
        foreach ( $filters as $f ) {
            $want = isset( $crit[ $f['key'] ] ) && is_string( $crit[ $f['key'] ] ) ? trim( $crit[ $f['key'] ] ) : '';
            if ( $want === '' ) {
                continue;
            }
            $active[] = [
                'idx'  => (int) substr( $f['key'], 1 ),
                'type' => $f['type'],
                'want' => $f['type'] === 'text' ? self::fold( $want ) : array_map( [ __CLASS__, 'fold' ], self::cell_values( $want ) ),
            ];
        }

        if ( $search !== '' || $active ) {
            $needle = self::fold( $search );
            $rows   = array_values( array_filter( $rows, function ( $row ) use ( $needle, $active ) {
                if ( $needle !== '' && mb_strpos( self::fold( wp_strip_all_tags( implode( ' ', (array) $row ) ) ), $needle ) === false ) {
                    return false;
                }
                foreach ( $active as $a ) {
                    $cell = $row[ $a['idx'] ] ?? '';
                    if ( $a['type'] === 'text' ) {
                        if ( mb_strpos( self::fold( $cell ), $a['want'] ) === false ) {
                            return false;
                        }
                    } elseif ( ! array_intersect( array_map( [ __CLASS__, 'fold' ], self::cell_values( $cell ) ), $a['want'] ) ) {
                        return false;
                    }
                }
                return true;
            } ) );
        }

        return [ 'rows' => $rows, 'filters' => $filters ];
    }

    /** Text compared without case or accents: "Céramique" matches "ceramique". */
    public static function fold( $text ) {
        return mb_strtolower( remove_accents( (string) $text ) );
    }

    /** Values of a filter cell: comma-separated, trimmed, without empty ones. */
    private static function cell_values( $cell ) {
        return array_values( array_filter( array_map( 'trim', explode( ',', wp_strip_all_tags( (string) $cell ) ) ), 'strlen' ) );
    }

    /* ------------------------------------------------------------------
     * File cache for table and feed sources (uploads/swiffle-cache/).
     * A large spreadsheet is read and split into rows once; the next pages
     * and filter changes reuse that copy. One small JSON file per source,
     * replaced when the source changes.
     * ------------------------------------------------------------------ */

    /** Largest copy kept, in bytes. */
    const CACHE_MAX_BYTES = 20971520;

    /** Cache name of a request's source ("csv:file.csv", "rss:https://..."). */
    public static function source_key( $jreq ) {
        $src = $jreq->cardSource ?? ( $jreq->params->cardSource ?? '' );
        return is_string( $src ) ? $src : '';
    }

    /**
     * Picture of each article page, for feed items that carry none: the page's
     * own share picture (og:image, else twitter:image), as shown when the
     * article is shared on a social network.
     *
     * Same rules as get() for remote content (readme.txt, "External services",
     * #1): only http(s) URLs that wp_http_validate_url() accepts (no loopback,
     * private or link-local host), every redirection target checked the same
     * way (2 at most), at most 256 KB read per page. The pages are read in
     * parallel and each result is kept: 30 days when a picture is found,
     * 1 day when none, so an article is read at most once a day.
     *
     * @param string[] $urls Article URLs, as given by the feed.
     * @return array<string,string> URL => absolute picture URL ('' when none).
     */
    public static function page_images( $urls ) {
        $found = [];
        $todo  = [];
        foreach ( array_unique( array_filter( array_map( 'strval', (array) $urls ) ) ) as $url ) {
            $hit = self::cache_get( 'pageimg:' . $url, '', 30 * DAY_IN_SECONDS );
            if ( is_string( $hit ) && $hit !== '' ) {
                $found[ $url ] = $hit;
                continue;
            }
            if ( self::cache_get( 'pageimg-none:' . $url, '', DAY_IN_SECONDS ) !== null ) {
                $found[ $url ] = '';
                continue;
            }
            $found[ $url ] = '';
            if ( self::safe_remote_url( $url ) ) {
                $todo[ $url ] = $url;
            }
        }
        if ( ! $todo || ! class_exists( '\WpOrg\Requests\Requests' ) ) {
            return $found;
        }

        // $todo: article URL => URL to read now (it changes when a page redirects).
        for ( $hop = 0; $hop <= 2 && $todo; $hop++ ) {
            $requests = [];
            foreach ( $todo as $article => $target ) {
                $requests[ $article ] = [
                    'url'     => $target,
                    'type'    => 'GET',
                    'headers' => [ 'Accept' => 'text/html' ],
                    'options' => [
                        'timeout'          => 5,
                        'follow_redirects' => false,
                        'max_bytes'        => 262144,
                        'useragent'        => 'Mozilla/5.0 (compatible; SwiffleGrid/' . SWIFFLE_PLUGIN_VERSION . '; +' . home_url( '/' ) . ')',
                    ],
                ];
            }
            $next = [];
            try {
                $responses = \WpOrg\Requests\Requests::request_multiple( $requests );
            } catch ( \Exception $e ) {
                $responses = [];
            }
            foreach ( $todo as $article => $target ) {
                $r = $responses[ $article ] ?? null;
                if ( ! $r instanceof \WpOrg\Requests\Response ) {
                    continue;
                }
                $location = $r->headers['location'] ?? '';
                if ( $r->status_code >= 300 && $r->status_code < 400 && is_string( $location ) && $location !== '' ) {
                    $to = \WP_Http::make_absolute_url( $location, $target );
                    if ( self::safe_remote_url( $to ) ) {
                        $next[ $article ] = $to;
                    }
                    continue;
                }
                if ( $r->status_code === 200 ) {
                    $found[ $article ] = self::share_picture( (string) $r->body, $target );
                }
            }
            $todo = $next;
        }

        foreach ( $found as $url => $img ) {
            if ( $img !== '' ) {
                self::cache_set( 'pageimg:' . $url, $img );
            } elseif ( self::cache_get( 'pageimg-none:' . $url, '', DAY_IN_SECONDS ) === null ) {
                self::cache_set( 'pageimg-none:' . $url, 1 );
            }
        }
        return $found;
    }

    /** True for an http(s) URL whose host WordPress considers safe to request. */
    private static function safe_remote_url( $url ) {
        $scheme = wp_parse_url( $url, PHP_URL_SCHEME );
        return in_array( $scheme, [ 'http', 'https' ], true ) && (bool) wp_http_validate_url( $url );
    }

    /** og:image (else twitter:image) of an HTML page, as an absolute http(s) URL, or ''. */
    private static function share_picture( $html, $base ) {
        foreach ( [ 'og:image:secure_url', 'og:image', 'twitter:image', 'twitter:image:src' ] as $name ) {
            $q = preg_quote( $name, '/' );
            if ( preg_match( '/<meta[^>]+(?:property|name)=["\']' . $q . '["\'][^>]*content=["\']([^"\']+)["\']/i', $html, $m )
                || preg_match( '/<meta[^>]+content=["\']([^"\']+)["\'][^>]*(?:property|name)=["\']' . $q . '["\']/i', $html, $m ) ) {
                $img = \WP_Http::make_absolute_url( html_entity_decode( trim( $m[1] ), ENT_QUOTES ), $base );
                if ( in_array( wp_parse_url( $img, PHP_URL_SCHEME ), [ 'http', 'https' ], true ) ) {
                    return esc_url_raw( $img );
                }
            }
        }
        return '';
    }

    /**
     * Data kept for $key, or null.
     * @param string $stamp   When given, the copy is used only if it was made from the same content.
     * @param int    $max_age When given, the copy is used only if it is younger (seconds).
     */
    public static function cache_get( $key, $stamp = '', $max_age = 0 ) {
        $fs   = self::cache_fs();
        $file = self::cache_file( $key );
        if ( ! $fs || $key === '' || ! $fs->exists( $file ) ) {
            return null;
        }
        $entry = json_decode( (string) $fs->get_contents( $file ), true );
        if ( ! is_array( $entry ) || ! array_key_exists( 'data', $entry ) ) {
            return null;
        }
        if ( $stamp !== '' && ( $entry['stamp'] ?? '' ) !== $stamp ) {
            return null;
        }
        if ( $max_age > 0 && time() - (int) ( $entry['time'] ?? 0 ) > $max_age ) {
            return null;
        }
        return $entry['data'];
    }

    /** Keeps $data for $key (replaces the previous copy). Silently does nothing when it cannot. */
    public static function cache_set( $key, $data, $stamp = '' ) {
        $fs = self::cache_fs();
        if ( ! $fs || $key === '' ) {
            return;
        }
        $json = wp_json_encode( [ 'stamp' => $stamp, 'time' => time(), 'data' => $data ], JSON_UNESCAPED_UNICODE );
        if ( ! is_string( $json ) || strlen( $json ) > self::CACHE_MAX_BYTES ) {
            return;
        }
        $dir = dirname( self::cache_file( $key ) );
        if ( ! $fs->is_dir( $dir ) ) {
            wp_mkdir_p( $dir );
            $fs->put_contents( $dir . '/index.php', "<?php\n// Silence is golden.\n", FS_CHMOD_FILE );
        }
        $fs->put_contents( self::cache_file( $key ), $json, FS_CHMOD_FILE );
    }

    private static function cache_file( $key ) {
        $up = wp_upload_dir( null, false );
        return trailingslashit( $up['basedir'] ) . 'swiffle-cache/' . md5( $key ) . '.json';
    }

    /** Direct file access only: no cache when WordPress would need FTP credentials. */
    private static function cache_fs() {
        global $wp_filesystem;
        if ( ! $wp_filesystem ) {
            require_once ABSPATH . 'wp-admin/includes/file.php';
            if ( get_filesystem_method() !== 'direct' || ! WP_Filesystem() ) {
                return null;
            }
        }
        return ( $wp_filesystem && $wp_filesystem->method === 'direct' ) ? $wp_filesystem : null;
    }
}

<?php
if ( ! defined( 'ABSPATH' ) ) exit;
/**
 * Attribute schema for the <swiffle-grid> web component: every attribute
 * it understands, with its `type` (string|boolean) and `default`.
 *
 * Loaded via `include` by includes/elementor/widget_swiffle_grid.php:
 *  - render() feeds it to generate_component_attributes() to build the
 *    base64 `datak` payload written into <swiffle-grid datak="...">,
 *    applying each default and coercing booleans to 'true'/'false';
 *  - register_controls() iterates the keys to auto-generate the
 *    Elementor colour controls.
 *
 * The Gutenberg block declares the same attributes in block.json; keep
 * the two in sync when adding or renaming one.
 */
return [

    'proxy'                  => [ 'type' => 'string',  'default' => home_url() ],
    'postsurl'               => [ 'type' => 'string',  'default' => '' ],
    'postssource'            => [ 'type' => 'string',  'default' => 'category' ],
    'postscategory'          => [ 'type' => 'string',  'default' => '' ],
    'orderby'                => [ 'type' => 'string',  'default' => 'date,DESC' ],
    'filtertitle'            => [ 'type' => 'string',  'default' => '' ],
    'followpagefilter'       => [ 'type' => 'boolean', 'default' => true ],
    'followurlfilter'        => [ 'type' => 'boolean', 'default' => true ],
    'filterbtnshow'          => [ 'type' => 'boolean', 'default' => true ],
    'shownodataerr'          => [ 'type' => 'boolean', 'default' => true],

    'blockdeflayout'   => [ 'type' => 'string',  'default' => 'wrap' ],
    'blockdeflayoutp'  => [ 'type' => 'string',  'default' => 'wrap' ],
    'blockshowlayout'  => [ 'type' => 'string',  'default' => 'all' ],
    'blockshowlayoutp' => [ 'type' => 'string',  'default' => 'all' ],
    'carddirection'    => [ 'type' => 'string',  'default' => 'column' ],
    'carddirectionp'   => [ 'type' => 'string',  'default' => 'column' ],
    'blockcardsperpg'  => [ 'type' => 'string',  'default' => '20' ],
    'blockcardsperpgp'  => [ 'type' => 'string',  'default' => '12' ],
    'blocklang'  => [ 'type' => 'string',  'default' => 'wp' ],

    'cardwidth'         => [ 'type' => 'string',  'default' => '300px' ],
    'cardwidthp'        => [ 'type' => 'string',  'default' => '300px' ],
    'cardwidthmax'      => [ 'type' => 'string',  'default' => '300px' ],
    'cardwidthmaxp'     => [ 'type' => 'string',  'default' => '300px' ],
    'cardheight'        => [ 'type' => 'string',  'default' => '400px' ],
    'cardheightp'       => [ 'type' => 'string',  'default' => '400px' ],
    'cardgap'           => [ 'type' => 'string',  'default' => '10px' ],
    'cardgapp'          => [ 'type' => 'string',  'default' => '10px' ],
    'cardradiuspxl'     => [ 'type' => 'string',  'default' => '5' ],
    'cardradiuspxlp'    => [ 'type' => 'string',  'default' => '5' ],
    'cardimgradiuspxl'  => [ 'type' => 'string',  'default' => '0' ],
    'cardimgradiuspxlp' => [ 'type' => 'string',  'default' => '0' ],
    'cardimgpct'        => [ 'type' => 'string',  'default' => '60' ],
    'cardimgpctp'       => [ 'type' => 'string',  'default' => '60' ],
    'cardclick'         => [ 'type' => 'string',  'default' => 'modal/80' ],
    'cardclickp'        => [ 'type' => 'string',  'default'=> 'flip' ],
    'cardnavurl'        => [ 'type' => 'string',  'default' => '#' ],
    'cardimgadjustin'   => [ 'type' => 'string',  'default' => 'cover' ],
    'cardimgadjustinp'  => [ 'type' => 'string',  'default' => 'cover' ],
    'cardimgsize'       => [ 'type' => 'string',  'default' => 'large' ],
    'cardimgsizep'      => [ 'type' => 'string',  'default' => 'large' ],

    // 🎨 Colors
    'cardbgcolortitle'     => [ 'type' => 'string', 'default' => '#47bcd4' , 'title' => __('Card title background','swiffle-grid-embed-data-anywhere') ],
    'cardftcolortitle'     => [ 'type' => 'string', 'default' => '#ffffff' , 'title' => __('Card title text','swiffle-grid-embed-data-anywhere') ],
    'cardbgcolor'          => [ 'type' => 'string', 'default' => '#ffffff' , 'title' => __('Card background','swiffle-grid-embed-data-anywhere') ],
    'cardftcolor'          => [ 'type' => 'string', 'default' => '#111111' , 'title' => __('Card text','swiffle-grid-embed-data-anywhere') ],
    'cardbgcolorbutton'    => [ 'type' => 'string', 'default' => '#9555af' , 'title' => __('Button background','swiffle-grid-embed-data-anywhere') ],
    'cardftcolorbutton'    => [ 'type' => 'string', 'default' => '#ffffff' , 'title' => __('Button text','swiffle-grid-embed-data-anywhere') ],
    'cardbgcolorcomments'  => [ 'type' => 'string', 'default' => '#f3f3f3' , 'title' => __('Comments background','swiffle-grid-embed-data-anywhere') ],
    // Empty = same as the card itself (cardbgcolor / cardftcolor).
    'cardbgcolorback'      => [ 'type' => 'string', 'default' => '' , 'title' => __('Card back background','swiffle-grid-embed-data-anywhere') ],
    'cardftcolorback'      => [ 'type' => 'string', 'default' => '' , 'title' => __('Card back text','swiffle-grid-embed-data-anywhere') ],

    // 🧠 Options
    'cardnavshow'          => [ 'type' => 'boolean', 'default' => true ],
    'cardabstractshow'     => [ 'type' => 'boolean', 'default' => true ],
    'cardabstractshowp'    => [ 'type' => 'boolean', 'default' => true ],
    'cardiconshow'         => [ 'type' => 'boolean', 'default' => true ],
    'cardiconshowp'        => [ 'type' => 'boolean', 'default' => true ],
    'cardcontentonly'      => [ 'type' => 'boolean', 'default' => false ],
    'blockshowcomments'    => [ 'type' => 'boolean', 'default' => true ],
    'cardflowtitleshow'    => [ 'type' => 'boolean', 'default' => true ],
    'cardtitleoverpicture' => [ 'type' => 'boolean', 'default' => true ],
    'cardtitleoverpicturep'=> [ 'type' => 'boolean', 'default' => true ],
    'cardtitlefontsize'    => [ 'type' => 'string',  'default' => '16px' ],
    'cardtitlefontsizep'   => [ 'type' => 'string',  'default' => '16px' ],
    
    'cardflowtitle'        => [ 'type' => 'string',  'default' => '' ],
    'cardsinglestyle'      => [ 'type' => 'string',  'default' => 'swiffle' ],
    'cardbackstyle'        => [ 'type' => 'string',  'default' => 'clean' ],
    'cardabstractend'      => [ 'type' => 'string',  'default' => 'fade' ],
    'rssfulldescription'   => [ 'type' => 'boolean', 'default' => false ],
    'rssshowlinks'         => [ 'type' => 'boolean', 'default' => false ],
    // Same as the control's own default and the block's: Elementor drops a
    // setting whose condition isn't met (gallery style is only shown for the
    // WordPress source), so RSS/CSV/XLSX grids fall back to this value.
    'cardgallery'          => [ 'type' => 'string',  'default' => 'slide' ],

    // 📦 Component
    'componentpath'        => [ 'type' => 'string',  'default' => plugins_url( 'css/', dirname( plugin_dir_path( __FILE__ ) ) ) ]
];
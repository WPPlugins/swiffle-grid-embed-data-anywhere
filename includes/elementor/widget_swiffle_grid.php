<?php
namespace Swiffle\Elementor;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

use Elementor\Widget_Base;
use Elementor\Controls_Manager;

class Swiffle_Grid_Elementor_Widget extends Widget_Base {

    public function get_name() {
        return 'swiffle_grid';
    }

    public function get_title() {
        return __('Swiffle Grid', 'swiffle-grid-embed-data-anywhere');
    }

    public function get_icon() {
        return 'swiffle-main-icon';
    }

    public function get_categories() {
        return [ 'swiffle_category' ];
    }

    public function get_script_depends() {
        return ['swifflegrid_js'];
    }

    public function get_style_depends() {
        return ['swiffle_editor_css','swiffle-editor-elementor-style'];
    }

    // ─── Helpers ────────────────────────────────────────────────────────────────

    private function get_wp_categories() {
        $terms = get_terms(['taxonomy' => 'category', 'hide_empty' => false]);
        $options = [];
        foreach ($terms as $term) {
            $options[$term->slug] = $term->name;
        }
        return $options;
    }

    /**
     * 'swiffle_source_options' lets any plugin add its own entries via
     * add_filter(); this plugin adds nothing beyond its own 5 sources on
     * its own.
     */
    private function build_source_options(): array {
        return apply_filters( 'swiffle_source_options', [
            'category'    => __('WordPress', 'swiffle-grid-embed-data-anywhere'),
            'rss'         => 'RSS',
            'xlsx'        => 'XLSX',
            'csv'         => 'CSV,CSV',
            'csvs'        => 'CSV;CSV',
        ] );
    }

    /**
     * Extends a control's 'postssource' condition list to include any
     * extra source keys additional code has registered via
     * 'swiffle_source_options' above, for controls whose relevance
     * extends to those sources too. $group lets an extending plugin
     * distinguish which of its sources apply to a given condition,
     * without this class needing to know their names.
     */
    private function cond_sources( array $base, string $group = 'default' ): array {
        return apply_filters( 'swiffle_elementor_condition_sources', $base, $group );
    }

    /**
     * Returns condition for laptop, using the given tab key.
     */
    private function cond_laptop( array $extra = [], string $tab_key = 'device_tab' ): array {
        return array_merge([$tab_key => 'laptop'], $extra);
    }

    /**
     * Returns condition for phone, using the given tab key.
     */
    private function cond_phone( array $extra = [], string $tab_key = 'device_tab' ): array {
        return array_merge([$tab_key => 'phone'], $extra);
    }

    // ─── Controls ───────────────────────────────────────────────────────────────

    public function register_controls() {
        $defs      = include plugin_dir_path(__FILE__) . '/component_attributes.php';
        // Tracks which color keys already have their own manually-placed
        // control below, so the dynamic color loop further down doesn't
        // register a second control for the same key.
        $used_keys = [];

        // ══════════════════════════════════════════════════════════════
        // TAB: DATA
        // ══════════════════════════════════════════════════════════════
        $this->start_controls_section('section_data', [
            'label' => __('Data', 'swiffle-grid-embed-data-anywhere'),
            'tab'   => Controls_Manager::TAB_CONTENT,
        ]);

        $this->add_control('proxy', [
            'label'   => __('Site home URL', 'swiffle-grid-embed-data-anywhere'),
            'type'    => Controls_Manager::TEXT,
            'default' => $defs['proxy']['default'] ?? '',
        ]);

        $this->add_control('postssource', [
            'label'   => __('Data source', 'swiffle-grid-embed-data-anywhere'),
            'type'    => Controls_Manager::SELECT,
            'default' => $defs['postssource']['default'] ?? '',
            'options' => $this->build_source_options()
        ]);

        // ID kept as "postssource_info" (its pre-existing name): a plugin
        // extending this section can anchor extra controls (e.g. a URL
        // field) right after it via start_injection(['of' =>
        // 'postssource_info']), Elementor's own public extension API.
        $this->add_control('postssource_info', [
            'type' => Controls_Manager::RAW_HTML,
            'raw'  => '<div class="swiffle_info_mini_block_detail" style="font-size:12px;opacity:0.75;">'
                . esc_html__('Need Google Sheets, WooCommerce, or a Custom connector? Available in Swiffle Grid PRO.', 'swiffle-grid-embed-data-anywhere')
                . ' <a href="https://swiffle-grid.com/plans" target="_blank">'
                . esc_html__('View PRO Plans', 'swiffle-grid-embed-data-anywhere')
                . '</a></div>',
        ]);

        // RSS: a feed URL, typed in.
        $this->add_control('postsurl', [
            'label'       => __('URL', 'swiffle-grid-embed-data-anywhere'),
            'type'        => Controls_Manager::TEXT,
            'default'     => $defs['postsurl']['default'] ?? '',
            'condition'   => [ 'postssource' => 'rss' ],
        ]);

        $this->add_control('rssfulldescription', [
            'label'     => esc_html__( 'Full description', 'swiffle-grid-embed-data-anywhere' ),
            'type'      => Controls_Manager::SWITCHER,
            'default'   => '',
            'condition' => [ 'postssource' => 'rss' ],
        ]);

        $this->add_control('rssshowlinks', [
            'label'     => esc_html__( 'Show links from the feed', 'swiffle-grid-embed-data-anywhere' ),
            'type'      => Controls_Manager::SWITCHER,
            'default'   => '',
            'condition' => [ 'postssource' => 'rss' ],
        ]);

        $this->add_control('rssoptions_note', [
            'type'            => Controls_Manager::RAW_HTML,
            'raw'             => esc_html__( 'Applies to every RSS feed. Mostly useful for YouTube channels, whose descriptions are long and full of links.', 'swiffle-grid-embed-data-anywhere' ),
            'content_classes' => 'elementor-descriptor',
            'condition'       => [ 'postssource' => 'rss' ],
        ]);

        // CSV / CSV; / XLSX: a Media Library file. Stored as {id,url}; only
        // the file NAME is used at render time (see render()), matched
        // against the Media Library (exact basename, newest upload wins) —
        // a URL would be rejected by the CSV/XLSX handlers' SSRF guard.
        //
        // Elementor's Media control only ever reads media_types[0] — see
        // getMediaType()/getLibraryType() in its editor JS — so ONE control
        // can only ever filter to ONE mime type. It's also the value that
        // gate keeps the "upload" button's click handler: an empty/falsy
        // type makes openFrame() return immediately without opening
        // anything, so unlike postscategory_wp above
        // this can't fall back to a single always-present shared field
        // either — each source needs its own control with its own
        // genuinely non-empty single type, split the same way as those two
        // (Elementor won't register two controls under one id), merged back
        // onto the canonical postsurl_media key in render() below.
        $this->add_control('postsurl_media_xlsx', [
            'label'       => __('File', 'swiffle-grid-embed-data-anywhere'),
            'type'        => Controls_Manager::MEDIA,
            'media_types' => [ 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ],
            'description' => __('Select an XLSX file from the Media Library.', 'swiffle-grid-embed-data-anywhere'),
            'condition'   => [ 'postssource' => [ 'xlsx' ] ],
        ]);
        $this->add_control('postsurl_media_csv', [
            'label'       => __('File', 'swiffle-grid-embed-data-anywhere'),
            'type'        => Controls_Manager::MEDIA,
            'media_types' => [ 'text/csv' ],
            'description' => __('Select a CSV file from the Media Library.', 'swiffle-grid-embed-data-anywhere'),
            'condition'   => [ 'postssource' => [ 'csv', 'csvs' ] ],
        ]);

        $this->add_control('postscategory_wp', [
            'label'     => __('WordPress categories', 'swiffle-grid-embed-data-anywhere'),
            'type'      => Controls_Manager::SELECT2,
            'multiple'  => true,
            'options'   => $this->get_wp_categories(),
            'default'   => '',
            'condition' => [ 'postssource' => 'category' ],
        ]);

        $this->add_control('filtertitle', [
            'label'     => __('Title', 'swiffle-grid-embed-data-anywhere') . ' (' . __('Filter', 'swiffle-grid-embed-data-anywhere') . ')',
            'type'      => Controls_Manager::TEXT,
            'condition' => [ 'postssource' => $this->cond_sources( ['category'], 'group_a' ) ],
            'default'   => '',
        ]);

        $this->add_control('followpagefilter', [
            'label'     => __('Follow the page filter?', 'swiffle-grid-embed-data-anywhere'),
            'type'      => Controls_Manager::SWITCHER,
            'condition' => [ 'postssource' => $this->cond_sources( ['category'], 'group_a' ) ],
            'default'   => 'yes',
        ]);

        $this->add_control('shownodataerr', [
            'label'   => __('Show no data error?', 'swiffle-grid-embed-data-anywhere'),
            'type'    => Controls_Manager::SWITCHER,
            'default' => 'yes',
        ]);

        $this->end_controls_section();

        // ══════════════════════════════════════════════════════════════
        // TAB: BLOCK PROPERTIES  (dual device)
        // ══════════════════════════════════════════════════════════════
        $this->start_controls_section(
            'section_layout_cards',
            [
                'label' => __( 'Block properties', 'swiffle-grid-embed-data-anywhere' ),
                'tab'   => Controls_Manager::TAB_CONTENT,
            ]
        );

        $this->add_control( 'blocklang', [
            'label'   => __( 'Language (applies after save & reload — use same language on all blocks)', 'swiffle-grid-embed-data-anywhere' ),
            'type'    => Controls_Manager::SELECT,
            'default' => 'wp',
            'options' => [
                'wp' => __('Default', 'swiffle-grid-embed-data-anywhere'),
                'fr_FR' => 'FR',
                'en_US' => 'EN',
                'de_DE' => 'DE',
                'es_ES' => 'ES',
                'it_IT' => 'IT',
                'pt_PT' => 'PT',
                'pt_BR' => 'BR',
                'nl_NL' => 'NL',
                'pl_PL' => 'PL',
                'ru_RU' => 'RU',
                'ja' => 'JA',
                'ko_KR' => 'KO',
                'zh_CN' => 'ZH',
                'hi_IN' => 'HI',
                'ar' => 'AR'
            ]
        ]);


        // Page size
        $this->add_control( 'blockcardsperpg', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Cards per page', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
            'type'    => Controls_Manager::NUMBER,
            'default' => 20,
            'min' => 4, 
            'max' => 100, 
            'step' => 1
        ]);

        $this->add_control( 'blockcardsperpgp', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Cards per page', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
            'type'    => Controls_Manager::NUMBER,
            'default' => 12,
            'min' => 4, 
            'max' => 100, 
            'step' => 1
        ]);

        // 🔘 Layout
        $this->add_control( 'blockdeflayout', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Default block layout', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
            'type'    => Controls_Manager::SELECT,
            'default' => 'wrap',
            'options' => [
                'wrap'      => __('Wrap','swiffle-grid-embed-data-anywhere'),
                'swipe'     => __('Swipe','swiffle-grid-embed-data-anywhere'),
                'swipefull' => __('Fixed swipe','swiffle-grid-embed-data-anywhere'),
                'row'       => __('Row','swiffle-grid-embed-data-anywhere'),
            ]
        ]);

        $this->add_control( 'blockdeflayoutp', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Default block layout', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
            'type'    => Controls_Manager::SELECT,
            'default' => 'wrap',
            'options' => [
                'wrap'      => __('Wrap','swiffle-grid-embed-data-anywhere'),
                'swipe'     => __('Swipe','swiffle-grid-embed-data-anywhere'),
                'swipefull' => __('Fixed swipe','swiffle-grid-embed-data-anywhere'),
                'row'       => __('Row','swiffle-grid-embed-data-anywhere'),
            ]
        ]);

        $this->add_control( 'blockshowlayout', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Show block layout button?', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
            'type'    => Controls_Manager::SELECT,
            'default' => 'row',
            'options' => [
                'no'    => __('Do not display','swiffle-grid-embed-data-anywhere'),
                'all'   => __('All options','swiffle-grid-embed-data-anywhere'),
                'wrap'  => __('Wrap','swiffle-grid-embed-data-anywhere'),
                'swipe' => __('Swipe','swiffle-grid-embed-data-anywhere'),
                'swipefull' => __('Fixed swipe','swiffle-grid-embed-data-anywhere'),
                'row'   => __('Row','swiffle-grid-embed-data-anywhere'),
            ]
        ]);

        $this->add_control( 'blockshowlayoutp', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Show block layout button?', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
            'type'    => Controls_Manager::SELECT,
            'default' => 'swipefull',
            'options' => [
                'no'    => __('Do not display','swiffle-grid-embed-data-anywhere'),
                'all'   => __('All options','swiffle-grid-embed-data-anywhere'),
                'wrap'  => __('Wrap','swiffle-grid-embed-data-anywhere'),
                'swipe' => __('Swipe','swiffle-grid-embed-data-anywhere'),
                'swipefull' => __('Fixed swipe','swiffle-grid-embed-data-anywhere'),
                'row'   => __('Row','swiffle-grid-embed-data-anywhere'),
            ]
        ]);

        $this->add_control('filterbtnshow', [
                'label'     => __( 'Show filter button?', 'swiffle-grid-embed-data-anywhere' ),
                'type'      => Controls_Manager::SWITCHER,
                'condition' => [ 'postssource' => $this->cond_sources( ['category'], 'group_b' ) ],
                'default'   => 'yes',
            ]
        );

        $this->end_controls_section();

 
        // ══════════════════════════════════════════════════════════════
        // TAB: CARD PROPERTIES  (dual device)
        // ══════════════════════════════════════════════════════════════
        $this->start_controls_section('section_cards', [
            'label' => __('Cards properties', 'swiffle-grid-embed-data-anywhere'),
            'tab'   => Controls_Manager::TAB_CONTENT,
        ]);

        $this->add_control('cardsubtitle_face_front', [
            'label'     => __('Face of the card', 'swiffle-grid-embed-data-anywhere'),
            'type'      => Controls_Manager::HEADING,
            'separator' => 'before',
        ]);

        $this->add_control('cardsubtitle_content', [
            'type' => Controls_Manager::RAW_HTML,
            'raw'  => '<div class="swiffle-subsection">'. esc_html__('Content', 'swiffle-grid-embed-data-anywhere') .'</div>',
            'separator' => 'before',
        ]);

        $this->add_control( 'carddirection', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Direction of the front of the card', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
            'type'    => Controls_Manager::SELECT,
            'default' => 'column',
            'options' => [
                'row' => __( 'Row', 'swiffle-grid-embed-data-anywhere' ),
                'column' => __( 'Column', 'swiffle-grid-embed-data-anywhere' )
            ]
        ]);

        $this->add_control( 'carddirectionp', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Direction of the front of the card', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
            'type'    => Controls_Manager::SELECT,
            'default' => 'column',
            'options' => [
                'row' => __( 'Row', 'swiffle-grid-embed-data-anywhere' ),
                'column' => __( 'Column', 'swiffle-grid-embed-data-anywhere' )
            ]
        ]);

        $this->add_control( 'cardimgadjustin', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Image adjustment', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
            'type'    => Controls_Manager::SELECT,
            'default' => 'cover',
            'options' => [
                'cover' => __( 'Cover', 'swiffle-grid-embed-data-anywhere' ),
                'height100' => __( 'Height 100%', 'swiffle-grid-embed-data-anywhere' ),
                'width100' => __( 'Width 100%', 'swiffle-grid-embed-data-anywhere' )
            ]
        ]);

        $this->add_control( 'cardimgadjustinp', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Image adjustment', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
            'type'    => Controls_Manager::SELECT,
            'default' => 'cover',
            'options' => [
                'cover' => __( 'Cover', 'swiffle-grid-embed-data-anywhere' ),
                'height100' => __( 'Height 100%', 'swiffle-grid-embed-data-anywhere' ),
                'width100' => __( 'Width 100%', 'swiffle-grid-embed-data-anywhere' )
            ]
        ]);


        $this->add_control( 'cardimgsize', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Image quality', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
            'type'    => Controls_Manager::SELECT,
            'default' => 'large',
            'condition' => [ 'postssource' => $this->cond_sources( ['category'], 'group_a' ) ],
            'options' => [
                'large' => __( 'Max', 'swiffle-grid-embed-data-anywhere' ),
                'medium' => __( 'Medium', 'swiffle-grid-embed-data-anywhere' ),
                'thumbnail' => __( 'Min', 'swiffle-grid-embed-data-anywhere' )
            ]
        ]);

        $this->add_control( 'cardimgsizep', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Image quality', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
            'type'    => Controls_Manager::SELECT,
            'default' => 'large',
            'condition' => [ 'postssource' => $this->cond_sources( ['category'], 'group_a' ) ],
            'options' => [
                'large' => __( 'Max', 'swiffle-grid-embed-data-anywhere' ),
                'medium' => __( 'Medium', 'swiffle-grid-embed-data-anywhere' ),
                'thumbnail' => __( 'Min', 'swiffle-grid-embed-data-anywhere' )
            ]
        ]);



        $this->add_control('cardflowtitleshow', [
                'label'     => __( 'Show card flow title?', 'swiffle-grid-embed-data-anywhere' ),
                'type'      => Controls_Manager::SWITCHER,
                'condition' => [ 'postssource' => ['category', 'rss', 'csv' , 'csvs', 'xlsx'] ],
                'default'   => 'yes',
            ]
        );

        $this->add_control(
            'cardflowtitle',
            [
                'label'   => __( 'Card flow title (auto if empty)', 'swiffle-grid-embed-data-anywhere' ),
                'type'    => Controls_Manager::TEXT,
                'condition' => [ 'postssource' => ['category', 'rss', 'csv' , 'csvs', 'xlsx'] ],
                'default' => ''
            ]
        );

        $this->add_control('cardtitleoverpicture', [
                'label'     => '<div class="half-laptop">' . esc_html__( 'Title over the picture?', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
                'type'      => Controls_Manager::SWITCHER,
                'default'   => 'yes',
            ]
        );

        $this->add_control('cardtitleoverpicturep', [
                'label'     => '<div class="half-phone">' . esc_html__( 'Title over the picture?', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
                'type'      => Controls_Manager::SWITCHER,
                'default'   => 'yes',
            ]
        );

        $this->add_control( 'cardtitlefontsize', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Title font size', 'swiffle-grid-embed-data-anywhere' ) . '(px/vw/vh)' . '</div>',
            'type'    => Controls_Manager::TEXT,
            'default' => '16px',
        ]);

        $this->add_control( 'cardtitlefontsizep', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Title font size', 'swiffle-grid-embed-data-anywhere' ) . '(px/vw/vh)' . '</div>',
            'type'    => Controls_Manager::TEXT,
            'default' => '16px',
        ]);
        
        $this->add_control('cardabstractshow', [
                'label'     => '<div class="half-laptop">' . esc_html__( 'Show card abstract?', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
                'type'      => Controls_Manager::SWITCHER,
                'condition' => [ 'postssource' => $this->cond_sources( ['category', 'rss', 'csv', 'csvs', 'xlsx'], 'group_a' ) ],
                'default'   => 'yes',
            ]
        );

        $this->add_control('cardabstractshowp', [
                'label'     => '<div class="half-phone">' . esc_html__( 'Show card abstract?', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
                'type'      => Controls_Manager::SWITCHER,
                'condition' => [ 'postssource' => $this->cond_sources( ['category', 'rss', 'csv', 'csvs', 'xlsx'], 'group_a' ) ],
                'default'   => 'yes',
            ]
        );

        $this->add_control('cardabstractend', [
            'label'     => esc_html__( 'Long description ending', 'swiffle-grid-embed-data-anywhere' ),
            'type'      => Controls_Manager::SELECT,
            'default'   => 'fade',
            'options'   => [
                'fade'     => __( 'Fade out', 'swiffle-grid-embed-data-anywhere' ),
                'ellipsis' => __( 'Ellipsis', 'swiffle-grid-embed-data-anywhere' ),
                'none'     => __( 'None', 'swiffle-grid-embed-data-anywhere' ),
            ],
            'condition' => [ 'postssource' => $this->cond_sources( ['category', 'rss', 'csv', 'csvs', 'xlsx'], 'group_a' ) ],
        ]);

        $this->add_control('cardbackstyle', [
            'label'       => esc_html__( 'Card back style', 'swiffle-grid-embed-data-anywhere' ),
            'type'        => Controls_Manager::SELECT,
            'default'     => 'clean',
            'options'     => [
                'clean' => __( 'Clean', 'swiffle-grid-embed-data-anywhere' ),
                'bare'  => __( 'Bare', 'swiffle-grid-embed-data-anywhere' ),
            ],
        ]);

        $this->add_control('cardbackstyle_note_clean', [
            'type'            => Controls_Manager::RAW_HTML,
            'raw'             => esc_html__( 'Ready to use. Colors and spacing can still be changed with your own CSS.', 'swiffle-grid-embed-data-anywhere' ),
            'content_classes' => 'elementor-descriptor',
            'condition'       => [ 'cardbackstyle' => 'clean' ],
        ]);

        $this->add_control('cardbackstyle_note_bare', [
            'type'            => Controls_Manager::RAW_HTML,
            'raw'             => esc_html__( 'No styling, only the structure: start from scratch with your own CSS.', 'swiffle-grid-embed-data-anywhere' ),
            'content_classes' => 'elementor-descriptor',
            'condition'       => [ 'cardbackstyle' => 'bare' ],
        ]);

        $this->add_control('cardiconshow', [
                'label'     => '<div class="half-laptop">' . esc_html__( 'Show swipe icon?', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
                'type'      => Controls_Manager::SWITCHER,
                'default'   => 'yes',
            ]
        );

        $this->add_control('cardiconshowp', [
                'label'     => '<div class="half-phone">' . esc_html__( 'Show swipe icon?', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
                'type'      => Controls_Manager::SWITCHER,
                'default'   => 'yes',
            ]
        );

        $this->add_control('cardcontentonly', [
                'label'     => __( 'Card content only', 'swiffle-grid-embed-data-anywhere' ),
                'type'      => Controls_Manager::SWITCHER,
                'default'   => 'no',
            ]
        );

        // 🔘 Cards size

        $this->add_control('cardsubtitle_dimensions', [
            'type' => Controls_Manager::RAW_HTML,
            'raw'  => '<div class="swiffle-subsection">'. esc_html__('Dimensions', 'swiffle-grid-embed-data-anywhere') .'</div>',
            'separator' => 'before',
        ]);

        $this->add_control( 'cardwidth', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Card width', 'swiffle-grid-embed-data-anywhere' ) . '(px/vw/vh)' . '</div>',
            'type'    => Controls_Manager::TEXT,
            'default' => '300px',
        ]);

        $this->add_control( 'cardwidthp', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Card width', 'swiffle-grid-embed-data-anywhere' ) . '(px/vw/vh)' . '</div>',
            'type'    => Controls_Manager::TEXT,
            'default' => '300px',
        ]);

        $this->add_control( 'cardwidthmax', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Max card width', 'swiffle-grid-embed-data-anywhere' ) . '(px/vw/vh)' . '</div>',
            'type'    => Controls_Manager::TEXT,
            'default' => '90vw',
        ]);

        $this->add_control( 'cardwidthmaxp', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Max card width', 'swiffle-grid-embed-data-anywhere' ) . '(px/vw/vh)' . '</div>',
            'type'    => Controls_Manager::TEXT,
            'default' => '90vw',
        ]);

        $this->add_control( 'cardheight', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Card height', 'swiffle-grid-embed-data-anywhere' ) . '(px/vw/vh)' . '</div>',
            'type'    => Controls_Manager::TEXT,
            'default' => '400px',
        ]);

        $this->add_control( 'cardheightp', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Card height', 'swiffle-grid-embed-data-anywhere' ) . '(px/vw/vh)' . '</div>',
            'type'    => Controls_Manager::TEXT,
            'default' => '400px',
        ]);

        $this->add_control( 'cardgap', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Card gap', 'swiffle-grid-embed-data-anywhere' ) . '(px/vw/vh)' . '</div>',
            'type'    => Controls_Manager::TEXT,
            'default' => '10px',
        ]);

        $this->add_control( 'cardgapp', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Card gap', 'swiffle-grid-embed-data-anywhere' ) . '(px/vw/vh)' . '</div>',
            'type'    => Controls_Manager::TEXT,
            'default' => '10px',
        ]);

        $this->add_control( 'cardradiuspxl', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Card radius', 'swiffle-grid-embed-data-anywhere') . '</div>',
            'type'  => Controls_Manager::SLIDER,
            'range' => [
                'px' => [ 'min' => 0, 'max' => 300 ],
            ],
            'default' => ['size' => 5],
        ]);

        $this->add_control( 'cardradiuspxlp', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Card radius', 'swiffle-grid-embed-data-anywhere') . '</div>',
            'type'  => Controls_Manager::SLIDER,
            'range' => [
                'px' => [ 'min' => 0, 'max' => 300 ],
            ],
            'default' => ['size' => 5],
        ]);

        $this->add_control( 'cardimgpct', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Card image percentage', 'swiffle-grid-embed-data-anywhere') . '</div>',
            'type'  => Controls_Manager::SLIDER,
            'range' => [
                'px' => [ 'min' => 0, 'max' => 100 ],
            ],
            'default' => ['size' => 60],
        ]);

        $this->add_control( 'cardimgpctp', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Card image percentage', 'swiffle-grid-embed-data-anywhere') . '</div>',
            'type'  => Controls_Manager::SLIDER,
            'range' => [
                'px' => [ 'min' => 0, 'max' => 100 ],
            ],
            'default' => ['size' => 60],
        ]);


        $this->add_control( 'cardimgradiuspxl', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Card image radius', 'swiffle-grid-embed-data-anywhere') . '</div>',
            'type'  => Controls_Manager::SLIDER,
            'range' => [
                'px' => [ 'min' => 0, 'max' => 300 ],
            ],
            'default' => ['size' => 0],
        ]);

        $this->add_control( 'cardimgradiuspxlp', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Card image radius', 'swiffle-grid-embed-data-anywhere') . '</div>',
            'type'  => Controls_Manager::SLIDER,
            'range' => [
                'px' => [ 'min' => 0, 'max' => 300 ],
            ],
            'default' => ['size' => 0],
        ]);


        $this->add_control('cardsubtitle_actions', [
            'type' => Controls_Manager::RAW_HTML,
            'raw'  => '<div class="swiffle-subsection">'. esc_html__('Actions', 'swiffle-grid-embed-data-anywhere') .'</div>',
            'separator' => 'before',
        ]);

        $this->add_control( 'cardclick', [
            'label'   => '<div class="half-laptop">' . esc_html__( 'Card front click/tap action', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
            'type'    => Controls_Manager::SELECT,
            'default' => 'modal/80',
            'options' => [
                'flip'        => __( 'Flip', 'swiffle-grid-embed-data-anywhere' ),
                'modal/80'    => __( 'Window', 'swiffle-grid-embed-data-anywhere' ) . ' 80%',
                'modal/50'    => __( 'Window', 'swiffle-grid-embed-data-anywhere' ) . ' 50%',
                'modal/100'   => __( 'Window', 'swiffle-grid-embed-data-anywhere' ) . ' 100%',
                'navigate'    => __( 'Navigate', 'swiffle-grid-embed-data-anywhere' ),
                'navigatenew' => __( 'Navigate (new window)', 'swiffle-grid-embed-data-anywhere' ),
                'navigateurl' => __( 'Navigate URL', 'swiffle-grid-embed-data-anywhere' ),
                'navigateurlnew' => __( 'Navigate URL (new window)', 'swiffle-grid-embed-data-anywhere' ),
                'none'        => __( 'No action', 'swiffle-grid-embed-data-anywhere' )
            ]
        ]);

        $this->add_control( 'cardclickp', [
            'label'   => '<div class="half-phone">' . esc_html__( 'Card front click/tap action', 'swiffle-grid-embed-data-anywhere' ) . '</div>',
            'type'    => Controls_Manager::SELECT,
            'default' => 'flip',
            'options' => [
                'flip'        => __( 'Flip', 'swiffle-grid-embed-data-anywhere' ),
                'modal/80'    => __( 'Window', 'swiffle-grid-embed-data-anywhere' ) . ' 80%',
                'modal/50'    => __( 'Window', 'swiffle-grid-embed-data-anywhere' ) . ' 50%',
                'modal/100'   => __( 'Window', 'swiffle-grid-embed-data-anywhere' ) . ' 100%',
                'navigate'    => __( 'Navigate', 'swiffle-grid-embed-data-anywhere' ),
                'navigatenew' => __( 'Navigate (new window)', 'swiffle-grid-embed-data-anywhere' ),
                'navigateurl' => __( 'Navigate URL', 'swiffle-grid-embed-data-anywhere' ),
                'navigateurlnew' => __( 'Navigate URL (new window)', 'swiffle-grid-embed-data-anywhere' ),
                'none'        => __( 'No action', 'swiffle-grid-embed-data-anywhere' )
            ]
        ]);

        $this->add_control(
            'cardnavurl',
            [
                'label'   => __( 'Target URL (for Navigate URL)', 'swiffle-grid-embed-data-anywhere' ),
                'type'    => Controls_Manager::TEXT,
                'condition' => [ 'postssource' => ['rss', 'csv' , 'csvs', 'xlsx'] ],
                'default' => '#'
            ]
        );

        $this->add_control('cardnavshow', [
                'label'     => __( 'Show navigate button?', 'swiffle-grid-embed-data-anywhere' ),
                'type'      => Controls_Manager::SWITCHER,
                'condition' => [ 'postssource' => ['rss', 'csv' , 'csvs', 'xlsx'] ],
                'default'   => 'yes',
            ]
        );

        $this->add_control('cardsubtitle_face_back', [
            'label'     => __('Back of the card', 'swiffle-grid-embed-data-anywhere'),
            'type'      => Controls_Manager::HEADING,
            'condition' => [ 'postssource' => $this->cond_sources( ['category'], 'group_a' ) ],
            'separator' => 'before',
        ]);

        $this->add_control( 'cardgallery', [
            'label'     => __( 'Gallery style', 'swiffle-grid-embed-data-anywhere' ),
            'type'    => Controls_Manager::SELECT,
            'default' => 'slide',
            'condition' => [ 'postssource' => 'category' ],
            'options' => [
                'wp'        => 'WordPress',
                'slidefull' => 'Woo',
                'slide' => 'Swiffle'
            ]
        ]);

        $this->add_control('blockshowcomments', [
                'label'     => __( 'Show Comments?', 'swiffle-grid-embed-data-anywhere' ),
                'type'      => Controls_Manager::SWITCHER,
                'condition' => [ 'postssource' => $this->cond_sources( ['category'], 'group_a' ) ],
                'default'   => 'yes'
            ]
        );



        // =====================================================================
        // END OF SECTION
        // =====================================================================

        $this->end_controls_section(); // section_cards

        
        // ══════════════════════════════════════════════════════════════
        // TAB: COLORS
        // ══════════════════════════════════════════════════════════════
        $this->start_controls_section('section_colors', [
            'label' => __('Colors', 'swiffle-grid-embed-data-anywhere'),
            'tab'   => Controls_Manager::TAB_STYLE,
        ]);

        // This fallback title is generated from a dynamic, extensible list
        // of color definitions, so it can never be a literal string — a
        // gettext wrapper (__()) requires one. get_translations_for_domain()
        // ->translate() performs the same lookup directly, and falls back
        // to the original humanized string unchanged if no matching msgid
        // exists, exactly like __() would.
        $translations = get_translations_for_domain('swiffle-grid-embed-data-anywhere');

        foreach ($defs as $key => $def) {
            if (strpos($key, 'color') !== false && !in_array($key, $used_keys)) {
                $title = $def['title'] ?? $translations->translate(ucwords(str_replace('_', ' ', $key)));
                $control = [
                    'label'   => $title,
                    'type'    => Controls_Manager::COLOR,
                    'default' => $def['default'] ?? '',
                ];
                // The comments-area colour only applies to sources that
                // actually render comments/reviews
                if ($key === 'cardbgcolorcomments') {
                    $control['condition'] = [ 'postssource' => $this->cond_sources( ['category'], 'group_a' ) ];
                }
                $this->add_control($key, $control);
                $used_keys[] = $key;
            }
        }

        $this->end_controls_section();

        // ══════════════════════════════════════════════════════════════
        // TAB: EMBED CODE
        // ══════════════════════════════════════════════════════════════
        // Static markup only — populated and wired up by
        // includes/elementor/editor.js, which reads the actual data from
        // the hidden .swiffle-embed-databridge element render() outputs
        // inside the preview iframe (see the comment there). Kept in its
        // own section, consistent with the Gutenberg block's "Embed code"
        // panel living in InspectorControls rather than the canvas.
        $this->start_controls_section('section_embed', [
            'label' => __('Embed code', 'swiffle-grid-embed-data-anywhere'),
            'tab'   => Controls_Manager::TAB_CONTENT,
        ]);

        $this->add_control('swiffle_embed_code_ui', [
            'type' => Controls_Manager::RAW_HTML,
            'raw'  => '
                <div class="swiffle-embed-panel">
                    <div style="margin-bottom:10px;">
                        <button type="button" class="swiffle-embed-mode-btn" data-mode="full" style="padding:6px 12px;font-size:13px;margin-right:6px;font-weight:bold;">' . esc_html__('Full page', 'swiffle-grid-embed-data-anywhere') . '</button>
                        <button type="button" class="swiffle-embed-mode-btn" data-mode="block" style="padding:6px 12px;font-size:13px;font-weight:normal;">' . esc_html__('HTML block', 'swiffle-grid-embed-data-anywhere') . '</button>
                    </div>
                    <label style="display:flex;align-items:center;gap:6px;margin:0 0 4px;font-size:13px;">
                        <input type="checkbox" class="swiffle-embed-setupbar-cb"> ' . esc_html__('With setup bar', 'swiffle-grid-embed-data-anywhere') . '
                    </label>
                    <p style="margin:0 0 8px;font-size:12px;color:#69727d;">' . esc_html__('Adds a settings panel to the grid, so that the person you share this code with can adjust it on their own page and copy the new code.', 'swiffle-grid-embed-data-anywhere') . '</p>
                    <textarea class="swiffle-embed-textarea" readonly style="width:100%;height:200px;padding:10px;background:#f9f9f9;border:1px solid #ccc;font-family:monospace;"></textarea>
                    <button type="button" class="swiffle-embed-copy-btn" style="margin-top:8px;padding:8px 12px;font-size:14px;">📋 ' . esc_html__('Copy the code', 'swiffle-grid-embed-data-anywhere') . '</button>
                </div>
            ',
        ]);

        $this->end_controls_section();
    }

    // ─── Attribute generation ────────────────────────────────────────────────────

    private function generate_component_attributes( $settings, $defs ) {
        $attributes = [];

        foreach ($defs as $key => $meta) {
            if (isset($settings[$key]['size'])) {
                $value = $settings[$key]['size'];
            } else {
                $value = $settings[$key] ?? ($meta['default'] ?? '');
            }

            if (($meta['type'] ?? '') === 'boolean') {
                $attributes[$key] = ($value === 'yes' || $value === 'true' || $value === true) ? 'true' : 'false';
            } elseif (is_array($value)) {
                $isAssoc = array_keys($value) !== range(0, count($value) - 1);
                $attributes[$key] = implode(',', $isAssoc ? array_keys($value) : $value);
            } elseif (is_scalar($value)) {
                $attributes[$key] = (string) $value;
            } else {
                $attributes[$key] = wp_json_encode($value);
            }
        }

        return $attributes;
    }

    // ─── Render ─────────────────────────────────────────────────────────────────

    protected function render() {
        $settings = $this->get_settings_for_display();
        $defs     = include plugin_dir_path(__FILE__) . '/component_attributes.php';
        // Lets additional code's own Elementor controls (registered the same
        // way this widget's own controls are, via Elementor's native
        // 'elementor/element/{name}/{section}/before_section_end' hook) get
        // their saved values packed into the same datak payload below —
        // without those keys ever being declared in this array.
        $defs = apply_filters( 'swiffle_elementor_component_attributes', $defs );

        $source   = $settings['postssource'] ?? '';
        $selected = [];

        if ($source === 'category') {
            $selected = $settings['postscategory_wp'] ?? [];
        } else {
            // Lets additional code's own injected category-checklist control
            // (added the same way postscategory_wp is here) merge onto the
            // canonical key for its own source(s), without this class
            // needing to know their names.
            $extra_key = apply_filters('swiffle_elementor_category_source_key', null, $source);
            if ($extra_key && isset($settings[$extra_key])) {
                $selected = $settings[$extra_key];
            }
        }

        if (is_array($selected)) {
            $settings['postscategory'] = count($selected) > 0
                ? implode(',', $selected)
                : '';
        }

        // Same pattern as the category-checklist merge above: Elementor
        // won't register two controls under one id, so additional code's
        // own source(s) get their own injected URL field, merged back onto
        // the canonical key here before generate_component_attributes()
        // reads it — without this class needing to know their names.
        $url_key = apply_filters('swiffle_elementor_postsurl_source_key', null, $source);
        if ($url_key && isset($settings[$url_key])) {
            $settings['postsurl'] = $settings[$url_key];
        }

        // CSV / CSV; / XLSX: the file is picked with a Media control,
        // split per-source into postsurl_media_xlsx / postsurl_media_csv
        // (see the two add_control() calls above for why), merged back
        // onto the canonical postsurl_media key read below. Feed its file
        // NAME — never the URL — into the canonical postsurl key:
        // Swiffle_Source_Loader resolves a bare name against the Media
        // Library (exact basename, newest upload wins), while a URL would
        // be rejected by the CSV/XLSX handlers' SSRF guard. Falls back to
        // a name typed straight into postsurl on a widget saved before
        // this control.
        if ($source === 'xlsx' && isset($settings['postsurl_media_xlsx'])) {
            $settings['postsurl_media'] = $settings['postsurl_media_xlsx'];
        } elseif (in_array($source, ['csv', 'csvs'], true) && isset($settings['postsurl_media_csv'])) {
            $settings['postsurl_media'] = $settings['postsurl_media_csv'];
        }
        if (in_array($source, ['csv', 'csvs', 'xlsx'], true)) {
            $media_url = $settings['postsurl_media']['url'] ?? '';
            if ($media_url !== '') {
                $media_path = wp_parse_url($media_url, PHP_URL_PATH);
                if ($media_path) {
                    $settings['postsurl'] = basename($media_path);
                }
            }
        }
        /**
         * Render + Embed
         */
        $attrs  = $this->generate_component_attributes($settings, $defs);
        $datak  = base64_encode(wp_json_encode($attrs, JSON_UNESCAPED_SLASHES));
        echo '<swiffle-grid datak="' . esc_attr($datak) . '"></swiffle-grid>';
        if (\Elementor\Plugin::$instance->editor->is_edit_mode()) {
            $version = SWIFFLE_PLUGIN_VERSION;
            // 'swiffle_embed_script_url' is a generic extension point (see
            // frontend/class_swiffle_globals.php) — another active plugin
            // may hook this filter to point exported snippets at its own
            // script.
            $script_url   = apply_filters( 'swiffle_embed_script_url', SWIFFLE_CLI_JS_DIR . 'swifflegrid.js' ) . '?v=' . $version;
            $loader_url   = SWIFFLE_CLI_JS_DIR . 'swiffle_embed_loader.js?v=' . $version;
            $demo_css_url = SWIFFLE_CLI_CS_DIR . 'swiffle_embed_demo.css?v=' . $version;
            // Optional setup bar scripts, same list as the block editor (see frontend/class_swiffle_globals.php).
            $setup_bar_scripts = array_values( array_map( 'esc_url_raw', (array) apply_filters( 'swiffle_setup_bar_scripts', [ SWIFFLE_CLI_JS_DIR . 'swiffle_setup_bar.js' ] ) ) );
            // Extra data-* attributes for the grid tag of the embed code
            // (extension point, empty by default).
            $grid_attrs = [];
            foreach ( (array) apply_filters( 'swiffle_embed_grid_attributes', [], $settings ) as $k => $v ) {
                if ( is_string( $k ) && preg_match( '/^data-[a-z0-9-]+$/', $k ) && is_scalar( $v ) && trim( (string) $v ) !== '' ) {
                    $grid_attrs[ $k ] = sanitize_text_field( (string) $v );
                }
            }

            // The embed-code UI (mode toggle, textarea, copy button) now
            // lives in the Content tab's "Embed code" section (a RAW_HTML
            // control, added in _register_controls()) — consistent with
            // the Gutenberg block, where the equivalent panel is in
            // InspectorControls, not the canvas. This element only ever
            // carries the raw ingredients as data-* attributes, invisible
            // in the canvas; includes/elementor/editor.js (running in the
            // *parent* editor document, see elementor/editor/after_enqueue_scripts)
            // reads them from here (running inside the *preview iframe*,
            // see elementor/preview/enqueue_scripts) via
            // iframe.contentDocument, matched to the currently-open
            // settings panel by data-element-id, and assembles the two
            // embed-code variants (full page / HTML block) client-side —
            // this file never outputs a literal <script>/<link> tag
            // standing in for the exported snippet's own markup.
            echo '<div class="swiffle-embed-databridge" style="display:none;"
                data-element-id="' . esc_attr( $this->get_id() ) . '"
                data-datak="' . esc_attr( $datak ) . '"
                data-script-url="' . esc_attr( $script_url ) . '"
                data-loader-url="' . esc_attr( $loader_url ) . '"
                data-demo-css-url="' . esc_attr( $demo_css_url ) . '"
                data-setup-bar-scripts="' . esc_attr( wp_json_encode( $setup_bar_scripts ) ) . '"
                data-grid-attrs="' . esc_attr( wp_json_encode( (object) $grid_attrs ) ) . '"
                data-version="' . esc_attr( $version ) . '"></div>';
        }
    }
}
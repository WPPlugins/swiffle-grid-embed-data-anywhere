import getSourceTraits from '../utils/getSourceTraits';
const {
  PanelBody,
  PanelRow,
  TextControl,
  SelectControl,
  ToggleControl,
  RangeControl,
  Slot
} = wp.components;
export default function CardsPropertiesPanel({
  attributes,
  setAttributes,
  isPhone,
  filteredOptions
}) {
  const sourceTraits = getSourceTraits(attributes.postsSource);
  return <PanelBody title={_swiffle_site__('Cards properties')} initialOpen={false}>
            <PanelRow>
                <span style={{
        fontWeight: '700',
        borderBottom: '2px solid #D5DDE7'
      }}> 
                    {_swiffle_site__('Face of the card')}
                </span>
            </PanelRow>

            <div className="swiffle-subsection">
                {_swiffle_site__('Content', 'swiffle')}
            </div>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Direction of the front of the card')}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} options={[{
        label: _swiffle_site__('Row'),
        value: "row"
      }, {
        label: _swiffle_site__('Column'),
        value: "column"
      }]} onChange={e => {
        setAttributes({
          cardDirection: e
        });
      }} value={attributes.cardDirection} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} options={[{
        label: _swiffle_site__('Row'),
        value: "row"
      }, {
        label: _swiffle_site__('Column'),
        value: "column"
      }]} onChange={e => {
        setAttributes({
          cardDirectionP: e
        });
      }} value={attributes.cardDirectionP} />
            </PanelRow>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Image adjustment')}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} options={[{
        label: _swiffle_site__('Cover'),
        value: "cover"
      }, {
        label: _swiffle_site__('Height 100%'),
        value: "height100"
      }, {
        label: _swiffle_site__('Width 100%'),
        value: "width100"
      }]} onChange={e => {
        setAttributes({
          cardimgadjustin: e
        });
      }} value={attributes.cardimgadjustin} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} options={[{
        label: _swiffle_site__('Cover'),
        value: "cover"
      }, {
        label: _swiffle_site__('Height 100%'),
        value: "height100"
      }, {
        label: _swiffle_site__('Width 100%'),
        value: "width100"
      }]} onChange={e => {
        setAttributes({
          cardimgadjustinP: e
        });
      }} value={attributes.cardimgadjustinP} />
            </PanelRow>



            <PanelRow className={attributes.postsSource.includes("category") ? '' : 'hidden'}>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Image quality')}
                </span>
            </PanelRow>
            <PanelRow className={[attributes.postsSource.includes("category") ? '' : 'hidden', 'half-laptop', isPhone ? 'pale' : ''].filter(Boolean).join(' ')}>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} options={[{
        label: _swiffle_site__('Max'),
        value: "large"
      }, {
        label: _swiffle_site__('Medium'),
        value: "medium"
      }, {
        label: _swiffle_site__('Min'),
        value: "thumbnail"
      }]} onChange={e => {
        setAttributes({
          cardimgsize: e
        });
      }} value={attributes.cardimgsize} />
            </PanelRow>
            <PanelRow className={[attributes.postsSource.includes("category") ? '' : 'hidden', 'half-phone', isPhone ? '' : 'pale'].filter(Boolean).join(' ')}>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} options={[{
        label: _swiffle_site__('Max'),
        value: "large"
      }, {
        label: _swiffle_site__('Medium'),
        value: "medium"
      }, {
        label: _swiffle_site__('Min'),
        value: "thumbnail"
      }]} onChange={e => {
        setAttributes({
          cardimgsizeP: e
        });
      }} value={attributes.cardimgsizeP} />
            </PanelRow>







            <PanelRow className={sourceTraits.hidesFlowTitle ? 'hidden' : ''}>
                <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} className="both" label={_swiffle_site__('Show card flow title?')} onChange={e => {
        setAttributes({
          cardFlowTitleShow: e
        });
      }} checked={attributes.cardFlowTitleShow} />
            </PanelRow>

            <PanelRow className={sourceTraits.hidesFlowTitle ? 'hidden' : ''}>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Card flow title (auto if empty)')}
                </span>
            </PanelRow>
            <PanelRow className={(sourceTraits.hidesFlowTitle ? 'hidden ' : '') + 'both'}>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardFlowTitle: e
        });
      }} value={attributes.cardFlowTitle} />
            </PanelRow>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Title over the picture?')}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardTitleOverPicture: e
        });
      }} checked={attributes.cardTitleOverPicture} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardTitleOverPictureP: e
        });
      }} checked={attributes.cardTitleOverPictureP} />
            </PanelRow>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Title font size') + "(px/vw/vh)"}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardTitleFontSize: e
        });
      }} value={attributes.cardTitleFontSize} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardTitleFontSizeP: e
        });
      }} value={attributes.cardTitleFontSizeP} />
            </PanelRow>

            <Slot name="swiffle_slot_cards_1" fillProps={{
      attributes,
      setAttributes,
      isPhone
    }} />

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Show card abstract?')}
                </span>
            </PanelRow>
            <PanelRow className={`${isPhone ? 'pale' : ''} half-laptop`}>
                <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardAbstractShow: e
        });
      }} checked={attributes.cardAbstractShow} />
            </PanelRow>
            
            <PanelRow className={`${isPhone ? '' : 'pale'} half-phone`}>
                <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardAbstractShowP: e
        });
      }} checked={attributes.cardAbstractShowP} />
            </PanelRow>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Long description ending')}
                </span>
            </PanelRow>
            <PanelRow>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} className="both" options={[{
        label: _swiffle_site__('Fade out'),
        value: "fade"
      }, {
        label: _swiffle_site__('Ellipsis'),
        value: "ellipsis"
      }, {
        label: _swiffle_site__('None'),
        value: "none"
      }]} onChange={e => {
        setAttributes({
          cardAbstractEnd: e
        });
      }} value={attributes.cardAbstractEnd || 'fade'} />
            </PanelRow>

            <Slot name="swiffle_slot_cards_2" fillProps={{
      attributes,
      setAttributes,
      isPhone
    }} />

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Show swipe icon?')}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardIconShow: e
        });
      }} checked={attributes.cardIconShow} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardIconShowP: e
        });
      }} checked={attributes.cardIconShowP} />
            </PanelRow>

            <Slot name="swiffle_slot_cards_3" fillProps={{
      attributes,
      setAttributes
    }} />

            <PanelRow>
                <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} className="both" label={_swiffle_site__('Card content only')} onChange={e => {
        setAttributes({
          cardContentOnly: e
        });
      }} checked={attributes.cardContentOnly} />
            </PanelRow>

            <Slot name="swiffle_slot_cards_4" fillProps={{
      attributes,
      setAttributes
    }} />

            <div className="swiffle-subsection">
                {_swiffle_site__('Dimensions', 'swiffle')}
            </div>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Card width') + "(px/vw/vh)"}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardWidth: e
        });
      }} value={attributes.cardWidth} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardWidthP: e
        });
      }} value={attributes.cardWidthP} />
            </PanelRow>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Max card width') + "(px/vw/vh)"}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardWidthMax: e
        });
      }} value={attributes.cardWidthMax} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardWidthMaxP: e
        });
      }} value={attributes.cardWidthMaxP} />
            </PanelRow>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Card height') + "(px/vw/vh)"}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardHeight: e
        });
      }} value={attributes.cardHeight} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardHeightP: e
        });
      }} value={attributes.cardHeightP} />
            </PanelRow>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Card gap')}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardGap: e
        });
      }} value={attributes.cardGap} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardGapP: e
        });
      }} value={attributes.cardGapP} />
            </PanelRow>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Card radius')}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <RangeControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardRadiusPxl: e.toString()
        });
      }} value={parseInt(attributes.cardRadiusPxl)} min={0} max={300} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <RangeControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardRadiusPxlP: e.toString()
        });
      }} value={parseInt(attributes.cardRadiusPxlP)} min={0} max={300} />
            </PanelRow>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Card image percentage')}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <RangeControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardImgPct: e.toString()
        });
      }} value={parseInt(attributes.cardImgPct)} min={0} max={100} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <RangeControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardImgPctP: e.toString()
        });
      }} value={parseInt(attributes.cardImgPctP)} min={0} max={100} />
            </PanelRow>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Card image radius')}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <RangeControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardImgRadiusPxl: e.toString()
        });
      }} value={parseInt(attributes.cardImgRadiusPxl)} min={0} max={300} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <RangeControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          cardImgRadiusPxlP: e.toString()
        });
      }} value={parseInt(attributes.cardImgRadiusPxlP)} min={0} max={300} />
            </PanelRow>
            
            <Slot name="swiffle_slot_cards_5" fillProps={{
      attributes,
      setAttributes,
      isPhone
    }} />

            <div className="swiffle-subsection">
                {_swiffle_site__('Actions', 'swiffle')}
            </div>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Card front click/tap action')}
                </span>
            </PanelRow>

            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} options={filteredOptions} onChange={e => {
        setAttributes({
          cardClick: e
        });
      }} value={attributes.cardClick} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} options={filteredOptions} onChange={e => {
        setAttributes({
          cardClickP: e
        });
      }} value={attributes.cardClickP} />
            </PanelRow>

            <PanelRow className={attributes.postsSource.includes("category") ? 'hidden' : ''}>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} className="both" label={_swiffle_site__('Target URL (for Navigate URL)')} onChange={e => {
        setAttributes({
          cardNavUrl: e
        });
      }} value={attributes.cardNavUrl} />
            </PanelRow>

            <PanelRow className={attributes.postsSource.includes("category") ? 'hidden' : ''}>
                <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} className="both" label={_swiffle_site__('Show navigate button?')} onChange={e => {
        setAttributes({
          cardNavShow: e
        });
      }} checked={attributes.cardNavShow} />
            </PanelRow>


            <PanelRow>
                <span style={{
        fontWeight: '700',
        borderBottom: '2px solid #D5DDE7'
      }}>
                    {_swiffle_site__('Back of the card')}
                </span>
            </PanelRow>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Card back style')}
                </span>
            </PanelRow>
            <PanelRow>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} className="both" options={[{
        label: _swiffle_site__('Clean'),
        value: "clean"
      }, {
        label: _swiffle_site__('Bare'),
        value: "bare"
      }]} help={(attributes.cardBackStyle || 'clean') === 'bare' ? _swiffle_site__('No styling, only the structure: start from scratch with your own CSS.') : _swiffle_site__('Ready to use. Colors and spacing can still be changed with your own CSS.')} onChange={e => {
        setAttributes({
          cardBackStyle: e
        });
      }} value={attributes.cardBackStyle || 'clean'} />
            </PanelRow>
            
            <PanelRow className={attributes.postsSource === "category" ? '' : 'hidden'}>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Gallery style')}
                </span>
            </PanelRow>
            <PanelRow className={attributes.postsSource === "category" ? '' : 'hidden'}>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} className="both" options={[{
        label: _swiffle_site__('WordPress'),
        value: "wp"
      }, {
        label: _swiffle_site__('Woo'),
        value: "slidefull"
      }, {
        label: _swiffle_site__('Swiffle'),
        value: "slide"
      }]} onChange={e => {
        setAttributes({
          cardgallery: e
        });
      }} value={attributes.cardgallery} />
            </PanelRow>
            
            <PanelRow className={`${attributes.postsSource.includes("category") ? '' : 'hidden'} both`}>
                <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} label={_swiffle_site__('Show Comments?')} onChange={e => {
        setAttributes({
          blockShowComments: e
        });
      }} checked={attributes.blockShowComments} />
            </PanelRow>

        </PanelBody>;
}
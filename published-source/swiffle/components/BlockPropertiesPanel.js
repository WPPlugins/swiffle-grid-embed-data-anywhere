import getSourceTraits from '../utils/getSourceTraits';
const {
  PanelBody,
  PanelRow,
  TextControl,
  SelectControl,
  ToggleControl,
  Slot
} = wp.components;
export default function BlockPropertiesPanel({
  attributes,
  setAttributes,
  isPhone
}) {
  const sourceTraits = getSourceTraits(attributes.postsSource);
  return <PanelBody title={_swiffle_site__('Block properties')} initialOpen={false}>

            <PanelRow className={`${sourceTraits.supportsPageFilter ? '' : 'hidden'}`}>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Language (recommended: use the same for all blocks on same page)')}
                </span>
            </PanelRow>

            <PanelRow className={`${sourceTraits.supportsPageFilter ? '' : 'hidden'} both`}>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} options={[{
        label: _swiffle_site__('Default'),
        value: "wp"
      }, {
        label: "FR",
        value: "fr_FR"
      }, {
        label: "EN",
        value: "en_US"
      }, {
        label: "DE",
        value: "de_DE"
      }, {
        label: "ES",
        value: "es_ES"
      }, {
        label: "IT",
        value: "it_IT"
      }, {
        label: "PT",
        value: "pt_PT"
      }, {
        label: "BR",
        value: "pt_BR"
      }, {
        label: "NL",
        value: "nl_NL"
      }, {
        label: "PL",
        value: "pl_PL"
      }, {
        label: "RU",
        value: "ru_RU"
      }, {
        label: "JA",
        value: "ja"
      }, {
        label: "KO",
        value: "ko_KR"
      }, {
        label: "ZH",
        value: "zh_CN"
      }, {
        label: "HI",
        value: "hi_IN"
      }, {
        label: "AR",
        value: "ar"
      }]} onChange={value => {
        setAttributes({
          blockLang: value
        });
        setTimeout(() => {
          window.top.postMessage({
            type: 'swiffle-refresh',
            reason: 'langChange-delayed'
          }, '*');
        }, 600);
      }} value={attributes.blockLang} />
            </PanelRow>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Cards per page')}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <TextControl type="number" min={4} max={100} step={1} __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          blockCardsPerPg: e
        });
      }} value={attributes.blockCardsPerPg} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <TextControl type="number" min={4} max={100} step={1} __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} onChange={e => {
        setAttributes({
          blockCardsPerPgP: e
        });
      }} value={attributes.blockCardsPerPgP} />
            </PanelRow>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Default block layout')}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} options={[{
        label: _swiffle_site__('Wrap'),
        value: "wrap"
      }, {
        label: _swiffle_site__('Swipe'),
        value: "swipe"
      }, {
        label: _swiffle_site__('Fixed swipe'),
        value: "swipefull"
      }, {
        label: _swiffle_site__('Row'),
        value: "row"
      }]} onChange={e => {
        setAttributes({
          blockDefLayout: e
        });
      }} value={attributes.blockDefLayout} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} options={[{
        label: _swiffle_site__('Wrap'),
        value: "wrap"
      }, {
        label: _swiffle_site__('Swipe'),
        value: "swipe"
      }, {
        label: _swiffle_site__('Fixed swipe'),
        value: "swipefull"
      }, {
        label: _swiffle_site__('Row'),
        value: "row"
      }]} onChange={e => {
        setAttributes({
          blockDefLayoutP: e
        });
      }} value={attributes.blockDefLayoutP} />
            </PanelRow>

            <PanelRow>
                <span style={{
        fontWeight: '500'
      }}>
                    {_swiffle_site__('Show block layout button?')}
                </span>
            </PanelRow>
            <PanelRow className={`half-laptop ${isPhone ? 'pale' : ''}`}>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} options={[{
        label: _swiffle_site__('Do not display'),
        value: "no"
      }, {
        label: _swiffle_site__('All options'),
        value: "all"
      }, {
        label: _swiffle_site__('Wrap'),
        value: "wrap"
      }, {
        label: _swiffle_site__('Swipe'),
        value: "swipe"
      }, {
        label: _swiffle_site__('Fixed swipe'),
        value: "swipefull"
      }, {
        label: _swiffle_site__('Row'),
        value: "row"
      }]} onChange={e => {
        setAttributes({
          blockShowLayout: e
        });
      }} value={attributes.blockShowLayout} />
            </PanelRow>
            <PanelRow className={`half-phone ${isPhone ? '' : 'pale'}`}>
            <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} options={[{
        label: _swiffle_site__('Do not display'),
        value: "no"
      }, {
        label: _swiffle_site__('All options'),
        value: "all"
      }, {
        label: _swiffle_site__('Wrap'),
        value: "wrap"
      }, {
        label: _swiffle_site__('Swipe'),
        value: "swipe"
      }, {
        label: _swiffle_site__('Fixed swipe'),
        value: "swipefull"
      }, {
        label: _swiffle_site__('Row'),
        value: "row"
      }]} onChange={e => {
        setAttributes({
          blockShowLayoutP: e
        });
      }} value={attributes.blockShowLayoutP} />
            </PanelRow>
            <PanelRow className={`${sourceTraits.supportsPageFilter ? '' : 'hidden'} both`}>
                <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} label={_swiffle_site__('Show filter button?')} onChange={e => {
        setAttributes({
          filterbtnshow: e
        });
      }} checked={attributes.filterbtnshow} />
            </PanelRow>

            <Slot name="swiffle_slot_block_1" fillProps={{
      attributes,
      setAttributes,
      isPhone
    }} />

        </PanelBody>;
}
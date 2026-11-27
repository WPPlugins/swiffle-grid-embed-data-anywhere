import getSourceTraits from '../utils/getSourceTraits';
const {
  PanelBody,
  ColorPalette,
  Slot
} = wp.components;
export default function ColorsPanel({
  attributes,
  setAttributes
}) {
  const sourceTraits = getSourceTraits(attributes.postsSource);
  return <PanelBody title={_swiffle_site__('Colors')} initialOpen={false}>

            <div className="swiffle-color-item">
                <span>{_swiffle_site__('Card title background')}</span>
                <ColorPalette value={attributes.cardBgColorTitle} onChange={e => setAttributes({
        cardBgColorTitle: e
      })} />
            </div>

            <div className="swiffle-color-item">
                <span>{_swiffle_site__('Card title text')}</span>
                <ColorPalette value={attributes.cardFtColorTitle} onChange={e => setAttributes({
        cardFtColorTitle: e
      })} />
            </div>

            <div className="swiffle-color-item">
                <span>{_swiffle_site__('Card background')}</span>
                <ColorPalette value={attributes.cardBgColor} onChange={e => setAttributes({
        cardBgColor: e
      })} />
            </div>

            <div className="swiffle-color-item">
                <span>{_swiffle_site__('Card text')}</span>
                <ColorPalette value={attributes.cardFtColor} onChange={e => setAttributes({
        cardFtColor: e
      })} />
            </div>

            {}
            <div className="swiffle-color-item">
                <span>{_swiffle_site__('Card back background')}</span>
                <ColorPalette value={attributes.cardBgColorBack} onChange={e => setAttributes({
        cardBgColorBack: e || ''
      })} />
            </div>

            <div className="swiffle-color-item">
                <span>{_swiffle_site__('Card back text')}</span>
                <ColorPalette value={attributes.cardFtColorBack} onChange={e => setAttributes({
        cardFtColorBack: e || ''
      })} />
            </div>

            <div className="swiffle-color-item">
                <span>{_swiffle_site__('Button background')}</span>
                <ColorPalette value={attributes.cardBgColorButton} onChange={e => setAttributes({
        cardBgColorButton: e
      })} />
            </div>

            <div className="swiffle-color-item">
                <span>{_swiffle_site__('Button text')}</span>
                <ColorPalette value={attributes.cardFtColorButton} onChange={e => setAttributes({
        cardFtColorButton: e
      })} />
            </div>

            <Slot name="swiffle_slot_colors_1" fillProps={{
      attributes,
      setAttributes
    }} />

            {}
            {sourceTraits.hasComments && <div className="swiffle-color-item">
                    <span>{_swiffle_site__('Comments background')}</span>
                    <ColorPalette value={attributes.cardBgColorComments} onChange={e => setAttributes({
        cardBgColorComments: e
      })} />
                </div>}

            <Slot name="swiffle_slot_colors_3" fillProps={{
      attributes,
      setAttributes
    }} />

            <Slot name="swiffle_slot_colors_2" fillProps={{
      attributes,
      setAttributes
    }} />

        </PanelBody>;
}
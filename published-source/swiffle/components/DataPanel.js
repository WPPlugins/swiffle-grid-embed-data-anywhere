const {
  PanelBody,
  PanelRow,
  TextControl,
  SelectControl,
  ToggleControl,
  CheckboxControl,
  Slot,
  Button
} = wp.components;
const {
  MediaUpload,
  MediaUploadCheck
} = wp.blockEditor || wp.editor;
const SWIFFLE_SPREADSHEET_MIME = ['text/csv', 'text/plain', 'application/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
function SwiffleMediaFileControl({
  attributes,
  setAttributes
}) {
  const raw = attributes.postsUrl || '';
  const pickName = m => m.filename || (m.url ? String(m.url).split('/').pop() : '') || m.name || '';
  return <div className="components-base-control" style={{
    marginBottom: '8px'
  }}>
            <span className="components-base-control__label" style={{
      display: 'block',
      marginBottom: '4px'
    }}>
                {_swiffle_site__('Media Library file')}
            </span>

            {raw && <p style={{
      margin: '0 0 6px',
      fontSize: '12px'
    }}>
                    {_swiffle_site__('Selected file:')} <strong>{raw}</strong>
                </p>}

            <MediaUploadCheck>
                <MediaUpload allowedTypes={SWIFFLE_SPREADSHEET_MIME} onSelect={m => {
        const name = pickName(m);
        if (name) {
          setAttributes({
            postsUrl: name
          });
        }
      }} render={({
        open
      }) => <Button variant="secondary" onClick={open}>
                            {raw ? _swiffle_site__('Replace file') : _swiffle_site__('Choose from Media Library')}
                        </Button>} />
            </MediaUploadCheck>

            {raw && <Button variant="link" isDestructive onClick={() => setAttributes({
      postsUrl: ''
    })} style={{
      marginLeft: '8px'
    }}>
                    {_swiffle_site__('Remove')}
                </Button>}
        </div>;
}
export default function DataPanel({
  attributes,
  setAttributes,
  options,
  categories,
  woocategories,
  customConnectors
}) {
  return <PanelBody title={_swiffle_site__('Data')} initialOpen={false}>
            <PanelRow>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} label={_swiffle_site__('Site home URL')} onChange={e => {
        setAttributes({
          proxy: e
        });
      }} value={attributes.proxy} />
            </PanelRow>

            <PanelRow>
                <SelectControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} label={_swiffle_site__('Data source')} options={options} value={attributes.postsSource} onChange={value => {
        setAttributes({
          postsSource: value,
          postsCategory: ''
        });
      }} />
            </PanelRow>

            {}
            <PanelRow>
                <p className="swiffle_info_mini_block_detail" style={{
        margin: '4px 0 8px',
        fontSize: '12px',
        opacity: 0.75
      }}>
                    {_swiffle_site__('Need Google Sheets, WooCommerce, or a Custom connector? Available in Swiffle Grid PRO.') + ' '}
                    <a href="https://swiffle-grid.com/plans" target="_blank" rel="noreferrer">
                        {_swiffle_site__('View PRO Plans')}
                    </a>
                </p>
            </PanelRow>

            {['csv', 'csvs', 'xlsx'].includes(attributes.postsSource) && <PanelRow>
                    <SwiffleMediaFileControl attributes={attributes} setAttributes={setAttributes} />
                </PanelRow>}

            <PanelRow className={attributes.postsSource === 'rss' ? '' : 'hidden'}>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} label={_swiffle_site__('URL')} placeholder="https://" onChange={e => {
        setAttributes({
          postsUrl: e
        });
      }} value={attributes.postsUrl} />
            </PanelRow>

            {attributes.postsSource === 'rss' && <>
                    <PanelRow>
                        <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} label={_swiffle_site__('Full description')} checked={!!attributes.rssFullDescription} onChange={e => setAttributes({
          rssFullDescription: e
        })} />
                    </PanelRow>
                    <PanelRow>
                        <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} label={_swiffle_site__('Show links from the feed')} checked={!!attributes.rssShowLinks} onChange={e => setAttributes({
          rssShowLinks: e
        })} />
                    </PanelRow>
                    <PanelRow>
                        <p className="components-base-control__help" style={{
          marginTop: 0
        }}>
                            {_swiffle_site__('Applies to every RSS feed. Mostly useful for YouTube channels, whose descriptions are long and full of links.')}
                        </p>
                    </PanelRow>
                </>}

            <Slot name="swiffle_slot_data_3" fillProps={{
      attributes,
      setAttributes,
      customConnectors
    }} />

            <PanelRow className={attributes.postsSource === "category" ? '' : 'hidden'}>
                <PanelBody title={_swiffle_site__('Category')} initialOpen={false} className="swiffle-categories-panel">
                    {categories.map(opt => {
          const label = _swiffle_site__(opt.label);
          return <CheckboxControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} key={opt.value} label={label} checked={attributes.postsCategory.includes(opt.value)} onChange={() => {
            setAttributes({
              postsCategory: attributes.postsCategory.includes(opt.value) ? attributes.postsCategory.split(',').filter(item => item !== opt.value).join(',') : attributes.postsCategory ? attributes.postsCategory + ',' + opt.value : opt.value
            });
          }} />;
        })}
                </PanelBody>
            </PanelRow>

            <Slot name="swiffle_slot_data_1" fillProps={{
      attributes,
      setAttributes,
      woocategories
    }} />

            <PanelRow className={attributes.postsSource.includes("category") ? '' : 'hidden'}>
                <TextControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} label={_swiffle_site__('Title') + ' (' + _swiffle_site__('Filter') + ')'} onChange={e => {
        setAttributes({
          filtertitle: e
        });
      }} value={attributes.filtertitle} />
            </PanelRow>
            <PanelRow className={attributes.postsSource.includes("category") ? '' : 'hidden'}>
                <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} label={_swiffle_site__('Follow the page filter?')} onChange={e => {
        setAttributes({
          followpagefilter: e
        });
      }} checked={attributes.followpagefilter} />
            </PanelRow>
            <Slot name="swiffle_slot_data_2" fillProps={{
      attributes,
      setAttributes
    }} />
            <PanelRow>
                <ToggleControl __next40pxDefaultSize={true} __nextHasNoMarginBottom={true} label={_swiffle_site__('Show no data error?')} onChange={e => {
        setAttributes({
          shownodataerr: e
        });
      }} checked={attributes.shownodataerr} />
            </PanelRow>

        </PanelBody>;
}
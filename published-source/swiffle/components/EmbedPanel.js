const {
  PanelBody,
  ButtonGroup,
  Button,
  ToggleControl,
  Slot
} = wp.components;
const {
  useState
} = wp.element;
import generateEmbedCode from '../utils/generateEmbedCode';
export default function EmbedPanel({
  attributes,
  setAttributes,
  datak,
  cacheVersion
}) {
  const [mode, setMode] = useState('full');
  const [withSetupBar, setWithSetupBar] = useState(false);
  const [gridAttrs, setGridAttrs] = useState({});
  const code = generateEmbedCode(attributes.componentPath, datak, cacheVersion, mode, withSetupBar, gridAttrs);
  return <PanelBody title={_swiffle_site__('Embed code')} initialOpen={false}>
            <ButtonGroup style={{
      marginBottom: '10px'
    }}>
                <Button variant={mode === 'full' ? 'primary' : 'secondary'} onClick={() => setMode('full')}>
                    {_swiffle_site__('Full page')}
                </Button>
                <Button variant={mode === 'block' ? 'primary' : 'secondary'} onClick={() => setMode('block')}>
                    {_swiffle_site__('HTML block')}
                </Button>
            </ButtonGroup>

            <ToggleControl __nextHasNoMarginBottom={true} label={_swiffle_site__('With setup bar')} help={_swiffle_site__('Adds a settings panel to the grid, so that the person you share this code with can adjust it on their own page and copy the new code.')} checked={withSetupBar} onChange={v => setWithSetupBar(v)} />

            <Slot name="swiffle_slot_embed_1" fillProps={{
      attributes,
      gridAttrs,
      setGridAttrs
    }} />

            <textarea readOnly style={{
      width: '100%',
      height: '250px',
      marginTop: '10px',
      padding: '10px',
      background: '#f9f9f9',
      border: '1px solid #ccc',
      fontFamily: 'monospace'
    }} value={code} />

            <button onClick={() => navigator.clipboard.writeText(code)} style={{
      marginTop: '8px',
      padding: '8px 12px',
      fontSize: '14px'
    }}>
                📋 {_swiffle_site__('Copy the code')}
            </button>
        </PanelBody>;
}
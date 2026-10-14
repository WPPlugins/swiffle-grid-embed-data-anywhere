const {
  PanelBody,
  ButtonGroup,
  Button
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
  const code = generateEmbedCode(attributes.componentPath, datak, cacheVersion, mode);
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
const {
  __
} = wp.i18n;
import DataPanel from './components/DataPanel';
import BlockPropertiesPanel from './components/BlockPropertiesPanel';
import CardsPropertiesPanel from './components/CardsPropertiesPanel';
import ColorsPanel from './components/ColorsPanel';
import EmbedPanel from './components/EmbedPanel';
import buildOption from './utils/buildOption';
import generateEmbedCode from './utils/generateEmbedCode';
import getSourceTraits from './utils/getSourceTraits';
const {
  useState,
  useEffect,
  useMemo,
  useRef
} = wp.element;
const editor = wp.blockEditor || wp.editor;
const {
  useBlockProps,
  InspectorControls
} = editor;
const {
  TextControl,
  ToggleControl,
  SelectControl,
  RangeControl,
  CheckboxControl,
  PanelBody,
  PanelRow,
  Panel,
  Modal,
  Button
} = wp.components;
const {
  useSelect,
  useDispatch
} = wp.data;
import './editor.scss';
export default function Edit({
  attributes,
  setAttributes
}) {
  const containerRef = useRef(null);
  const clientId = useSelect((select, ownProps) => ownProps.clientId, []);
  const {
    __unstableMarkNextChangeAsNotPersistent
  } = useDispatch('core/block-editor');
  useEffect(() => {
    if (!attributes.blockid) {
      __unstableMarkNextChangeAsNotPersistent();
      setAttributes({
        blockid: clientId
      });
    }
  }, [clientId]);
  const [categories, setCategories] = useState([]);
  const [woocategories, setWooCategories] = useState([]);
  const [customConnectors, setCustomConnectors] = useState([]);
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => {
    const handler = event => {
      if (event.data?.type === 'updateData' && event.data?.value === 'swiffle-translate-ready') {
        if (event.data?.componentPath && attributes.componentPath !== event.data.componentPath) {
          __unstableMarkNextChangeAsNotPersistent();
          setAttributes({
            componentPath: event.data.componentPath
          });
        }
        if (event.data?.proxy && !attributes.proxy) {
          __unstableMarkNextChangeAsNotPersistent();
          setAttributes({
            proxy: event.data.proxy
          });
        }
        if (Array.isArray(event.data?.categories)) {
          setCategories(event.data.categories);
        }
        if (Array.isArray(event.data?.woocategories)) {
          setWooCategories(event.data.woocategories);
        }
        if (Array.isArray(event.data?.customConnectors)) {
          setCustomConnectors(event.data.customConnectors);
        }
      }
    };
    window.addEventListener('message', handler);
    if (window.top !== window) {
      window.top.addEventListener('message', handler);
    }
    if (!attributes.proxy) {
      const g = window.top || window;
      const rawAjax = g.SWIFFLE_AJAX_URL || window.SWIFFLE_AJAX_URL;
      const decode = g.bxd || window.bxd;
      let root = '';
      try {
        if (rawAjax && typeof decode === 'function') {
          root = decode(rawAjax).split('wp-admin')[0];
        }
        if (!/^https?:\/\//.test(root)) {
          root = String(g.location.href).split('wp-admin')[0];
        }
      } catch (e) {
        root = '';
      }
      if (/^https?:\/\//.test(root)) {
        __unstableMarkNextChangeAsNotPersistent();
        setAttributes({
          proxy: root
        });
      }
    }
    return () => {
      window.removeEventListener('message', handler);
      if (window.top !== window) {
        window.top.removeEventListener('message', handler);
      }
    };
  }, [attributes.componentPath, attributes.proxy]);
  useEffect(() => {
    const {
      subscribe
    } = wp.data;
    const getCurrentDeviceType = () => {
      const editorStore = wp.data.select('core/editor');
      if (editorStore && typeof editorStore.getDeviceType === 'function') {
        return editorStore.getDeviceType();
      }
      const editPostStore = wp.data.select('core/edit-post');
      if (editPostStore && typeof editPostStore.__experimentalGetPreviewDeviceType === 'function') {
        return editPostStore.__experimentalGetPreviewDeviceType();
      }
      return 'Desktop';
    };
    const checkDeviceType = () => {
      setIsPhone(getCurrentDeviceType() === 'Mobile');
    };
    checkDeviceType();
    const unsubscribe = subscribe(checkDeviceType);
    return () => unsubscribe();
  }, []);
  const datak = useMemo(() => {
    let datakl = {};
    Object.keys(attributes).forEach(k => {
      datakl[k.toLowerCase()] = typeof attributes[k] === 'boolean' ? attributes[k] ? 'true' : 'false' : attributes[k];
    });
    return bx(JSON.stringify(datakl));
  }, [attributes]);
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !datak) return;
    if (!attributes.proxy && !container.querySelector('swiffle-grid')) return;
    const doc = container.ownerDocument || document;
    const win = doc.defaultView || window;
    const waitForDefinition = () => {
      const isDefined = win.customElements.get('swiffle-grid');
      if (!isDefined) {
        setTimeout(waitForDefinition, 100);
        return;
      }
      let el = container.querySelector('swiffle-grid');
      if (!el) {
        try {
          container.innerHTML = `<swiffle-grid datak="${datak}"></swiffle-grid>`;
        } catch (err) {
          console.error('❌ Error innerHTML:', err);
          return;
        }
      } else {
        el.setAttribute('datak', datak);
      }
    };
    waitForDefinition();
  }, [datak, attributes.componentPath, attributes.proxy]);
  useEffect(() => {
    const excluded = getSourceTraits(attributes.postsSource).excludedCardClickOptions;
    if (excluded.includes(attributes.cardClick)) {
      setAttributes({
        cardClick: "modal/80"
      });
    }
  }, [attributes.postsSource, attributes.cardClick]);
  const options = wp.hooks.applyFilters('swiffle.dataSourceOptions', [buildOption('WordPress', 'category', _swiffle_site__), buildOption('RSS', 'rss', _swiffle_site__), buildOption('XLSX', 'xlsx', _swiffle_site__), buildOption('CSV,CSV', 'csv', _swiffle_site__), buildOption('CSV;CSV', 'csvs', _swiffle_site__)]);
  const baseOptions = [{
    label: _swiffle_site__('Flip'),
    value: "flip"
  }, {
    label: _swiffle_site__('Window') + ' 80%',
    value: "modal/80"
  }, {
    label: _swiffle_site__('Window') + ' 50%',
    value: "modal/50"
  }, {
    label: _swiffle_site__('Window') + ' 100%',
    value: "modal/100"
  }, {
    label: _swiffle_site__('Navigate'),
    value: "navigate"
  }, {
    label: _swiffle_site__('Navigate (new window)'),
    value: "navigatenew"
  }, {
    label: _swiffle_site__('Navigate URL'),
    value: "navigateurl"
  }, {
    label: _swiffle_site__('Navigate URL (new window)'),
    value: "navigateurlnew"
  }, {
    label: _swiffle_site__('No action'),
    value: "none"
  }];
  const excludedCardClickOptions = getSourceTraits(attributes.postsSource).excludedCardClickOptions;
  const filteredOptions = baseOptions.filter(opt => !excludedCardClickOptions.includes(opt.value));
  return <div {...useBlockProps()}>
            <InspectorControls key="setting">
                <Panel className={`${isPhone ? 'panel-phone' : 'panel-laptop'}`}>
                    <DataPanel attributes={attributes} setAttributes={setAttributes} options={options} categories={categories} woocategories={woocategories} customConnectors={customConnectors} />
                    <BlockPropertiesPanel attributes={attributes} setAttributes={setAttributes} isPhone={isPhone} />
                    <CardsPropertiesPanel attributes={attributes} setAttributes={setAttributes} isPhone={isPhone} filteredOptions={filteredOptions} />
                    <ColorsPanel attributes={attributes} setAttributes={setAttributes} />
                    <EmbedPanel attributes={attributes} setAttributes={setAttributes} datak={datak} cacheVersion={top.SWIFFLE_CACHE_VERSION || window.SWIFFLE_CACHE_VERSION} />
                </Panel>
            </InspectorControls>

            <div className="swiffle-blockBody" data-id={clientId}>
                <div ref={containerRef}></div>
            </div>
        </div>;
}
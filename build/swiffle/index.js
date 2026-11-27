// modules are defined as an array
// [ module function, map of requires ]
//
// map of requires is short require name -> numeric require
//
// anything defined in a previous bundle is accessed via the
// orig method which is the require for previous bundles

(function (
  modules,
  entry,
  mainEntry,
  parcelRequireName,
  externals,
  distDir,
  publicUrl,
  devServer
) {
  /* eslint-disable no-undef */
  var globalObject =
    typeof globalThis !== 'undefined'
      ? globalThis
      : typeof self !== 'undefined'
      ? self
      : typeof window !== 'undefined'
      ? window
      : typeof global !== 'undefined'
      ? global
      : {};
  /* eslint-enable no-undef */

  // Save the require from previous bundle to this closure if any
  var previousRequire =
    typeof globalObject[parcelRequireName] === 'function' &&
    globalObject[parcelRequireName];

  var importMap = previousRequire.i || {};
  var cache = previousRequire.cache || {};
  // Do not use `require` to prevent Webpack from trying to bundle this call
  var nodeRequire =
    typeof module !== 'undefined' &&
    typeof module.require === 'function' &&
    module.require.bind(module);

  function newRequire(name, jumped) {
    if (!cache[name]) {
      if (!modules[name]) {
        if (externals[name]) {
          return externals[name];
        }
        // if we cannot find the module within our internal map or
        // cache jump to the current global require ie. the last bundle
        // that was added to the page.
        var currentRequire =
          typeof globalObject[parcelRequireName] === 'function' &&
          globalObject[parcelRequireName];
        if (!jumped && currentRequire) {
          return currentRequire(name, true);
        }

        // If there are other bundles on this page the require from the
        // previous one is saved to 'previousRequire'. Repeat this as
        // many times as there are bundles until the module is found or
        // we exhaust the require chain.
        if (previousRequire) {
          return previousRequire(name, true);
        }

        // Try the node require function if it exists.
        if (nodeRequire && typeof name === 'string') {
          return nodeRequire(name);
        }

        var err = new Error("Cannot find module '" + name + "'");
        err.code = 'MODULE_NOT_FOUND';
        throw err;
      }

      localRequire.resolve = resolve;
      localRequire.cache = {};

      var module = (cache[name] = new newRequire.Module(name));

      modules[name][0].call(
        module.exports,
        localRequire,
        module,
        module.exports,
        globalObject
      );
    }

    return cache[name].exports;

    function localRequire(x) {
      var res = localRequire.resolve(x);
      if (res === false) {
        return {};
      }
      // Synthesize a module to follow re-exports.
      if (Array.isArray(res)) {
        var m = {__esModule: true};
        res.forEach(function (v) {
          var key = v[0];
          var id = v[1];
          var exp = v[2] || v[0];
          var x = newRequire(id);
          if (key === '*') {
            Object.keys(x).forEach(function (key) {
              if (
                key === 'default' ||
                key === '__esModule' ||
                Object.prototype.hasOwnProperty.call(m, key)
              ) {
                return;
              }

              Object.defineProperty(m, key, {
                enumerable: true,
                get: function () {
                  return x[key];
                },
              });
            });
          } else if (exp === '*') {
            Object.defineProperty(m, key, {
              enumerable: true,
              value: x,
            });
          } else {
            Object.defineProperty(m, key, {
              enumerable: true,
              get: function () {
                if (exp === 'default') {
                  return x.__esModule ? x.default : x;
                }
                return x[exp];
              },
            });
          }
        });
        return m;
      }
      return newRequire(res);
    }

    function resolve(x) {
      var id = modules[name][1][x];
      return id != null ? id : x;
    }
  }

  function Module(moduleName) {
    this.id = moduleName;
    this.bundle = newRequire;
    this.require = nodeRequire;
    this.exports = {};
  }

  newRequire.isParcelRequire = true;
  newRequire.Module = Module;
  newRequire.modules = modules;
  newRequire.cache = cache;
  newRequire.parent = previousRequire;
  newRequire.distDir = distDir;
  newRequire.publicUrl = publicUrl;
  newRequire.devServer = devServer;
  newRequire.i = importMap;
  newRequire.register = function (id, exports) {
    modules[id] = [
      function (require, module) {
        module.exports = exports;
      },
      {},
    ];
  };

  // Only insert newRequire.load when it is actually used.
  // The code in this file is linted against ES5, so dynamic import is not allowed.
  // INSERT_LOAD_HERE

  Object.defineProperty(newRequire, 'root', {
    get: function () {
      return globalObject[parcelRequireName];
    },
  });

  globalObject[parcelRequireName] = newRequire;

  for (var i = 0; i < entry.length; i++) {
    newRequire(entry[i]);
  }

  if (mainEntry) {
    // Expose entry point to Node, AMD or browser globals
    // Based on https://github.com/ForbesLindesay/umd/blob/master/template.js
    var mainExports = newRequire(mainEntry);

    // CommonJS
    if (typeof exports === 'object' && typeof module !== 'undefined') {
      module.exports = mainExports;

      // RequireJS
    } else if (typeof define === 'function' && define.amd) {
      define(function () {
        return mainExports;
      });
    }
  }
})({"bIL4E":[function(require,module,exports,__globalThis) {
/**
 * Registers a new block provided a unique name and an object defining its behavior.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/block-api/block-registration/
 */ var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
/**
 * Lets webpack process CSS, SASS or SCSS files referenced in JavaScript files.
 * All files containing `style` keyword are bundled together. The code used
 * gets applied both to the front of your site and to the editor.
 *
 * @see https://www.npmjs.com/package/wordpress/scripts#using-css
 */ var _styleScss = require("./style.scss");
/**
 * Internal dependencies
 */ var _edit = require("./edit");
var _editDefault = parcelHelpers.interopDefault(_edit);
var _save = require("./save");
var _saveDefault = parcelHelpers.interopDefault(_save);
var _blockJson = require("../../block.json");
var _blockJsonDefault = parcelHelpers.interopDefault(_blockJson);
const { registerBlockType/*, setCategories*/  } = wp.blocks;
/**
 * Every block starts by registering a new block type definition.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/block-api/block-registration/
 */ registerBlockType((0, _blockJsonDefault.default).name, {
    /**
   * SWIFFLE GRID ICON
   */ icon: {
        src: /*#__PURE__*/ React.createElement("svg", {
            viewBox: "0 0 64 64",
            xmlns: "http://www.w3.org/2000/svg"
        }, /*#__PURE__*/ React.createElement("rect", {
            x: "0",
            y: "0",
            width: "64",
            height: "64",
            rx: "12",
            fill: "#f0f0f0"
        }), /*#__PURE__*/ React.createElement("g", {
            transform: "translate(64,0) scale(-1,1)"
        }, /*#__PURE__*/ React.createElement("ellipse", {
            cx: "32",
            cy: "58",
            rx: "10",
            ry: "3",
            fill: "#0057b7",
            fillOpacity: "0.2"
        }), /*#__PURE__*/ React.createElement("rect", {
            x: "10",
            y: "14",
            width: "28",
            height: "36",
            rx: "4",
            fill: "#ffffff",
            stroke: "#0057b7",
            strokeWidth: "2"
        }), /*#__PURE__*/ React.createElement("rect", {
            x: "16",
            y: "10",
            width: "28",
            height: "36",
            rx: "4",
            fill: "#ffffff",
            stroke: "#0057b7",
            strokeWidth: "2",
            transform: "rotate(20 32 62)"
        }), /*#__PURE__*/ React.createElement("g", {
            transform: "translate(24,32)"
        }, /*#__PURE__*/ React.createElement("circle", {
            cx: "0",
            cy: "0",
            r: "3",
            fill: "#0057b7"
        }), /*#__PURE__*/ React.createElement("line", {
            x1: "0",
            y1: "0",
            x2: "10",
            y2: "0",
            stroke: "#0057b7",
            strokeWidth: "1.5"
        }), /*#__PURE__*/ React.createElement("line", {
            x1: "0",
            y1: "0",
            x2: "-7",
            y2: "-5",
            stroke: "#0057b7",
            strokeWidth: "1.5"
        }), /*#__PURE__*/ React.createElement("line", {
            x1: "0",
            y1: "0",
            x2: "-5",
            y2: "6",
            stroke: "#0057b7",
            strokeWidth: "1.5"
        }), /*#__PURE__*/ React.createElement("line", {
            x1: "0",
            y1: "0",
            x2: "-2",
            y2: "-9",
            stroke: "#0057b7",
            strokeWidth: "1.5"
        }), /*#__PURE__*/ React.createElement("circle", {
            cx: "10",
            cy: "0",
            r: "2.4",
            fill: "#0057b7"
        }), /*#__PURE__*/ React.createElement("circle", {
            cx: "-7",
            cy: "-5",
            r: "2",
            fill: "#0057b7"
        }), /*#__PURE__*/ React.createElement("circle", {
            cx: "-5",
            cy: "6",
            r: "2.2",
            fill: "#0057b7"
        }), /*#__PURE__*/ React.createElement("circle", {
            cx: "-2",
            cy: "-9",
            r: "1.8",
            fill: "#0057b7"
        })), /*#__PURE__*/ React.createElement("g", {
            transform: "scale(1,-1) translate(-2,-68)"
        }, /*#__PURE__*/ React.createElement("path", {
            d: "M22 48 C30 52, 44 40, 46 28",
            fill: "none",
            stroke: "#0057b7",
            strokeWidth: "2"
        }), /*#__PURE__*/ React.createElement("polygon", {
            points: "44,26 50,28 44,30",
            fill: "#0057b7"
        }))))
    },
    /**
   * @see ./edit.js
   */ edit: (0, _editDefault.default),
    save: /**
   * @see ./save.js
   */ (0, _saveDefault.default)
});

},{"./style.scss":"jKvOV","./edit":"bjzyo","./save":"5eSVa","../../block.json":"9igCL","@parcel/transformer-js/src/esmodule-helpers.js":"gkKU3"}],"jKvOV":[function() {},{}],"bjzyo":[function(require,module,exports,__globalThis) {
var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
parcelHelpers.defineInteropFlag(exports);
parcelHelpers.export(exports, "default", ()=>Edit);
/**
 * Options tabs layout
 */ var _dataPanel = require("./components/DataPanel");
var _dataPanelDefault = parcelHelpers.interopDefault(_dataPanel);
var _blockPropertiesPanel = require("./components/BlockPropertiesPanel");
var _blockPropertiesPanelDefault = parcelHelpers.interopDefault(_blockPropertiesPanel);
var _cardsPropertiesPanel = require("./components/CardsPropertiesPanel");
var _cardsPropertiesPanelDefault = parcelHelpers.interopDefault(_cardsPropertiesPanel);
var _colorsPanel = require("./components/ColorsPanel");
var _colorsPanelDefault = parcelHelpers.interopDefault(_colorsPanel);
var _embedPanel = require("./components/EmbedPanel");
var _embedPanelDefault = parcelHelpers.interopDefault(_embedPanel);
var _buildOption = require("./utils/buildOption");
var _buildOptionDefault = parcelHelpers.interopDefault(_buildOption);
var _generateEmbedCode = require("./utils/generateEmbedCode");
var _generateEmbedCodeDefault = parcelHelpers.interopDefault(_generateEmbedCode);
var _getSourceTraits = require("./utils/getSourceTraits");
var _getSourceTraitsDefault = parcelHelpers.interopDefault(_getSourceTraits);
/**
 * CSS
 */ var _editorScss = require("./editor.scss");
const { __ } = wp.i18n;
/**
 * React hooks
 */ const { useState, useEffect, useMemo, useRef } = wp.element;
const editor = wp.blockEditor || wp.editor;
const { useBlockProps, InspectorControls } = editor;
/**
 * WordPress components
 */ const { TextControl, ToggleControl, SelectControl, RangeControl, CheckboxControl, PanelBody, PanelRow, Panel, Modal, Button } = wp.components;
/**
 * WordPress data
 */ const { useSelect, useDispatch } = wp.data;
function Edit({ attributes, setAttributes }) {
    const containerRef = useRef(null);
    const clientId = useSelect((select, ownProps)=>ownProps.clientId, []);
    /**
   * Automatic attribute fix on mount (blockid) — uses
   * __unstableMarkNextChangeAsNotPersistent so this never marks the page
   * as having unsaved changes just from opening an existing block.
   */ const { __unstableMarkNextChangeAsNotPersistent } = useDispatch('core/block-editor');
    useEffect(()=>{
        if (!attributes.blockid) {
            __unstableMarkNextChangeAsNotPersistent();
            setAttributes({
                blockid: clientId
            });
        }
    }, [
        clientId
    ]);
    const [categories, setCategories] = useState([]);
    const [woocategories, setWooCategories] = useState([]);
    const [customConnectors, setCustomConnectors] = useState([]);
    const [isPhone, setIsPhone] = useState(false);
    /**
   * Editor data (componentPath, proxy, categories, woocategories,
   * customConnectors), all received in a single message once the web
   * component is ready.
   */ useEffect(()=>{
        const handler = (event)=>{
            if (event.data?.type === 'updateData' && event.data?.value === 'swiffle-translate-ready') {
                // componentPath is never user-editable (purely populated by
                // the component's own handshake), so it can always sync to
                // the latest value with no risk of fighting a user's edits.
                // Compare against the placeholder rather than emptiness:
                // block.json's default is the non-empty placeholder "./",
                // not "", so an empty-check here would never trigger and the
                // attribute would stay stuck on that placeholder instead of
                // the real absolute path — "./swifflegrid.js" resolves
                // against the *embedding* page's own domain, not the source
                // site, which breaks embed-code exports.
                if (event.data?.componentPath && attributes.componentPath !== event.data.componentPath) {
                    __unstableMarkNextChangeAsNotPersistent();
                    setAttributes({
                        componentPath: event.data.componentPath
                    });
                }
                // proxy IS user-editable (Site home URL field in DataPanel)
                // and genuinely defaults to "" — only auto-populate on first
                // load (empty attribute), never overwrite a value already
                // set, whether by the user editing it directly or by a
                // previous auto-population. The web component re-sends this
                // handshake on every reload (itself triggered by any
                // attribute change), so comparing against "different"
                // instead of "empty" would fight the user's own edits: type
                // a character, component reloads, its handshake still
                // reflects the pre-edit value, and this listener would
                // silently revert what was just typed.
                if (event.data?.proxy && !attributes.proxy) {
                    __unstableMarkNextChangeAsNotPersistent();
                    setAttributes({
                        proxy: event.data.proxy
                    });
                }
                if (Array.isArray(event.data?.categories)) setCategories(event.data.categories);
                if (Array.isArray(event.data?.woocategories)) setWooCategories(event.data.woocategories);
                if (Array.isArray(event.data?.customConnectors)) setCustomConnectors(event.data.customConnectors);
            }
        };
        window.addEventListener('message', handler);
        // Also listen on window.top: when the block editor's canvas runs
        // inside an iframe (WordPress core does this for apiVersion-3
        // blocks — see block.json), the running web component posts this
        // handshake via window.top.postMessage() (main.js), which lands on
        // the real top-level window, not this iframe's own window — a
        // listener on plain `window` alone never receives it there. Same
        // origin as the editor itself (same WP site), so direct access is
        // safe. Only attach a second listener when the two actually
        // differ, to avoid double-handling the same event in the
        // non-iframed case where window === window.top already.
        if (window.top !== window) window.top.addEventListener('message', handler);
        // Bootstrap the proxy attribute WITHOUT waiting for the handshake
        // above. The web component needs a proxy target to send its very
        // first get_intl call — the same call whose reply carries
        // event.data.proxy — so until proxy is set that round-trip never
        // completes: the DataPanel "Site home URL" field stays blank and,
        // worse, the component reads component_attributes.proxy as
        // undefined and isRemote() then treats the block as an unauthorized
        // remote embed (String.prototype.startsWith(undefined) === false),
        // popping the "add this domain to the allowed list" toast on a
        // purely local block. Seed the exact value the handshake would
        // report, derived here from SWIFFLE_AJAX_URL
        // (admin_url('admin-ajax.php'), injected by Swiffle_Globals on
        // admin_enqueue_scripts, base64 via bxd) so the !attributes.proxy
        // guard above simply no-ops once it arrives. window.top is
        // same-origin (see the listener note above); guarded on
        // !attributes.proxy and marked not-persistent so it never dirties
        // an existing block or clobbers a saved / user-typed value.
        if (!attributes.proxy) {
            const g = window.top || window;
            const rawAjax = g.SWIFFLE_AJAX_URL || window.SWIFFLE_AJAX_URL;
            const decode = g.bxd || window.bxd;
            let root = '';
            try {
                if (rawAjax && typeof decode === 'function') root = decode(rawAjax).split('wp-admin')[0];
                if (!/^https?:\/\//.test(root)) root = String(g.location.href).split('wp-admin')[0];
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
        return ()=>{
            window.removeEventListener('message', handler);
            if (window.top !== window) window.top.removeEventListener('message', handler);
        };
    }, [
        attributes.componentPath,
        attributes.proxy
    ]);
    /**
   * isPhone - driven directly by Gutenberg's own device-preview state
   * (wp.data), instead of a postMessage sent by the web component when
   * ITS OWN containing iframe resizes.
   *
   * Why: that resize-based signal silently stops firing whenever the
   * editor canvas isn't rendered in an iframe at all - which happens
   * whenever ANY block present in the editor (not necessarily one of
   * ours) declares an apiVersion below 3, since Gutenberg only uses an
   * iframe when EVERY present block supports version 3. We can't
   * guarantee what other plugins/blocks a user has installed, so relying
   * on the iframe existing at all isn't robust. Reading Gutenberg's own
   * device-type state directly works identically whether the canvas is
   * iframed or not.
   */ useEffect(()=>{
        const { subscribe } = wp.data;
        const getCurrentDeviceType = ()=>{
            // Preferred, current location (reliably available since WP 6.5).
            const editorStore = wp.data.select('core/editor');
            if (editorStore && typeof editorStore.getDeviceType === 'function') return editorStore.getDeviceType(); // 'Desktop' | 'Tablet' | 'Mobile'
            // Fallback for older WordPress versions (this plugin supports
            // 6.1+), where the device type selector still lives here.
            const editPostStore = wp.data.select('core/edit-post');
            if (editPostStore && typeof editPostStore.__experimentalGetPreviewDeviceType === 'function') return editPostStore.__experimentalGetPreviewDeviceType();
            return 'Desktop';
        };
        const checkDeviceType = ()=>{
            setIsPhone(getCurrentDeviceType() === 'Mobile');
        };
        checkDeviceType(); // set initial state immediately on mount
        const unsubscribe = subscribe(checkDeviceType);
        return ()=>unsubscribe();
    }, []);
    /**
   * datak
   */ const datak = useMemo(()=>{
        let datakl = {};
        Object.keys(attributes).forEach((k)=>{
            datakl[k.toLowerCase()] = typeof attributes[k] === 'boolean' ? attributes[k] ? 'true' : 'false' : attributes[k];
        });
        return bx(JSON.stringify(datakl));
    }, [
        attributes
    ]);
    /**
   * Inject component
   */ useEffect(()=>{
        const container = containerRef.current;
        if (!container || !datak) return;
        // Hold the first injection until proxy is known. The bootstrap in
        // the handshake effect above sets attributes.proxy synchronously, so
        // this clears on the very next render. Injecting <swiffle-grid>
        // before then means the element is born with an empty proxy in its
        // datak, which sends the web component through its awaitProxyRetries
        // wait loop AND a wasted corrective get_intl round-trip (its first
        // get_intl gets tagged with an undefined proxy target, then
        // self-heals) — the bulk of the slow first paint on a freshly
        // inserted block. Once an element already exists, always keep its
        // datak current (this guard only blocks the very first inject).
        if (!attributes.proxy && !container.querySelector('swiffle-grid')) return;
        const doc = container.ownerDocument || document;
        const win = doc.defaultView || window;
        const waitForDefinition = ()=>{
            const isDefined = win.customElements.get('swiffle-grid');
            if (!isDefined) {
                setTimeout(waitForDefinition, 100);
                return;
            }
            let el = container.querySelector('swiffle-grid');
            if (!el) try {
                container.innerHTML = `<swiffle-grid datak="${datak}"></swiffle-grid>`;
            } catch (err) {
                console.error("\u274C Error innerHTML:", err);
                return;
            }
            else el.setAttribute('datak', datak);
        };
        waitForDefinition();
    }, [
        datak,
        attributes.componentPath,
        attributes.proxy
    ]);
    /**
   * If the active data source disallows the current click action (see
   * 'swiffle.sourceTraits' below), fall back to a safe default.
   */ useEffect(()=>{
        const excluded = (0, _getSourceTraitsDefault.default)(attributes.postsSource).excludedCardClickOptions;
        if (excluded.includes(attributes.cardClick)) setAttributes({
            cardClick: "modal/80"
        });
    }, [
        attributes.postsSource,
        attributes.cardClick
    ]);
    /**
   * Options — 'swiffle.dataSourceOptions' lets any plugin add its own
   * entries via wp.hooks.addFilter(); this plugin adds nothing beyond
   * its own 5 sources on its own.
   */ const options = wp.hooks.applyFilters('swiffle.dataSourceOptions', [
        (0, _buildOptionDefault.default)('WordPress', 'category', _swiffle_site__),
        (0, _buildOptionDefault.default)('RSS', 'rss', _swiffle_site__),
        (0, _buildOptionDefault.default)('XLSX', 'xlsx', _swiffle_site__),
        (0, _buildOptionDefault.default)('CSV,CSV', 'csv', _swiffle_site__),
        (0, _buildOptionDefault.default)('CSV;CSV', 'csvs', _swiffle_site__)
    ]);
    const baseOptions = [
        {
            label: _swiffle_site__('Flip'),
            value: "flip"
        },
        {
            label: _swiffle_site__('Window') + ' 80%',
            value: "modal/80"
        },
        {
            label: _swiffle_site__('Window') + ' 50%',
            value: "modal/50"
        },
        {
            label: _swiffle_site__('Window') + ' 100%',
            value: "modal/100"
        },
        {
            label: _swiffle_site__('Navigate'),
            value: "navigate"
        },
        {
            label: _swiffle_site__('Navigate (new window)'),
            value: "navigatenew"
        },
        {
            label: _swiffle_site__('Navigate URL'),
            value: "navigateurl"
        },
        {
            label: _swiffle_site__('Navigate URL (new window)'),
            value: "navigateurlnew"
        },
        {
            label: _swiffle_site__('No action'),
            value: "none"
        }
    ];
    const excludedCardClickOptions = (0, _getSourceTraitsDefault.default)(attributes.postsSource).excludedCardClickOptions;
    const filteredOptions = baseOptions.filter((opt)=>!excludedCardClickOptions.includes(opt.value));
    /**
   * RENDER
   */ return /*#__PURE__*/ React.createElement("div", useBlockProps(), /*#__PURE__*/ React.createElement(InspectorControls, {
        key: "setting"
    }, /*#__PURE__*/ React.createElement(Panel, {
        className: `${isPhone ? 'panel-phone' : 'panel-laptop'}`
    }, /*#__PURE__*/ React.createElement((0, _dataPanelDefault.default), {
        attributes: attributes,
        setAttributes: setAttributes,
        options: options,
        categories: categories,
        woocategories: woocategories,
        customConnectors: customConnectors
    }), /*#__PURE__*/ React.createElement((0, _blockPropertiesPanelDefault.default), {
        attributes: attributes,
        setAttributes: setAttributes,
        isPhone: isPhone
    }), /*#__PURE__*/ React.createElement((0, _cardsPropertiesPanelDefault.default), {
        attributes: attributes,
        setAttributes: setAttributes,
        isPhone: isPhone,
        filteredOptions: filteredOptions
    }), /*#__PURE__*/ React.createElement((0, _colorsPanelDefault.default), {
        attributes: attributes,
        setAttributes: setAttributes
    }), /*#__PURE__*/ React.createElement((0, _embedPanelDefault.default), {
        attributes: attributes,
        setAttributes: setAttributes,
        datak: datak,
        cacheVersion: top.SWIFFLE_CACHE_VERSION || window.SWIFFLE_CACHE_VERSION
    }))), /*#__PURE__*/ React.createElement("div", {
        className: "swiffle-blockBody",
        "data-id": clientId
    }, /*#__PURE__*/ React.createElement("div", {
        ref: containerRef
    })));
}

},{"./components/DataPanel":"kP5CL","./components/BlockPropertiesPanel":"dvQ9r","./components/CardsPropertiesPanel":"iJtTX","./components/ColorsPanel":"4dNFK","./components/EmbedPanel":"d2XWc","./utils/buildOption":"j6vJY","./utils/generateEmbedCode":"hHX7W","./utils/getSourceTraits":"hDM1r","./editor.scss":"jwh5i","@parcel/transformer-js/src/esmodule-helpers.js":"gkKU3"}],"kP5CL":[function(require,module,exports,__globalThis) {
var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
parcelHelpers.defineInteropFlag(exports);
parcelHelpers.export(exports, "default", ()=>DataPanel);
const { PanelBody, PanelRow, TextControl, SelectControl, ToggleControl, CheckboxControl, Slot, Button } = wp.components;
const { MediaUpload, MediaUploadCheck } = wp.blockEditor || wp.editor;
// MIME types offered in the Media Library modal for CSV / CSV; / XLSX
// sources. WordPress filters the grid to these; whatever the site already
// allows to be uploaded still shows.
const SWIFFLE_SPREADSHEET_MIME = [
    'text/csv',
    'text/plain',
    'application/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
];
/**
 * Media Library file picker for the CSV / CSV; / XLSX data sources.
 *
 * Stores the chosen file's NAME in `postsUrl` (the web component builds
 * `cardSource = "<source>:<postsUrl>"`). PHP (Swiffle_Source_Loader::get)
 * resolves that name against the Media Library with an exact-basename
 * match, most recent upload wins — so re-uploading a file under the same
 * name keeps the block pointing at the latest version, while the picker
 * removes the "wrong file with a similar name" ambiguity of free typing.
 * A value typed in an older build is still shown and can be replaced.
 */ function SwiffleMediaFileControl({ attributes, setAttributes }) {
    const raw = attributes.postsUrl || '';
    const pickName = (m)=>m.filename || (m.url ? String(m.url).split('/').pop() : '') || m.name || '';
    return /*#__PURE__*/ React.createElement("div", {
        className: "components-base-control",
        style: {
            marginBottom: '8px'
        }
    }, /*#__PURE__*/ React.createElement("span", {
        className: "components-base-control__label",
        style: {
            display: 'block',
            marginBottom: '4px'
        }
    }, _swiffle_site__('Media Library file')), raw && /*#__PURE__*/ React.createElement("p", {
        style: {
            margin: '0 0 6px',
            fontSize: '12px'
        }
    }, _swiffle_site__('Selected file:'), " ", /*#__PURE__*/ React.createElement("strong", null, raw)), /*#__PURE__*/ React.createElement(MediaUploadCheck, null, /*#__PURE__*/ React.createElement(MediaUpload, {
        allowedTypes: SWIFFLE_SPREADSHEET_MIME,
        onSelect: (m)=>{
            const name = pickName(m);
            if (name) setAttributes({
                postsUrl: name
            });
        },
        render: ({ open })=>/*#__PURE__*/ React.createElement(Button, {
                variant: "secondary",
                onClick: open
            }, raw ? _swiffle_site__('Replace file') : _swiffle_site__('Choose from Media Library'))
    })), raw && /*#__PURE__*/ React.createElement(Button, {
        variant: "link",
        isDestructive: true,
        onClick: ()=>setAttributes({
                postsUrl: ''
            }),
        style: {
            marginLeft: '8px'
        }
    }, _swiffle_site__('Remove')));
}
function DataPanel({ attributes, setAttributes, options, categories, woocategories, customConnectors }) {
    return /*#__PURE__*/ React.createElement(PanelBody, {
        title: _swiffle_site__('Data'),
        initialOpen: false
    }, /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        label: _swiffle_site__('Site home URL'),
        onChange: (e)=>{
            setAttributes({
                proxy: e
            });
        },
        value: attributes.proxy
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        label: _swiffle_site__('Data source'),
        options: options,
        value: attributes.postsSource,
        onChange: (value)=>{
            setAttributes({
                postsSource: value,
                postsCategory: ''
            });
        }
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("p", {
        className: "swiffle_info_mini_block_detail",
        style: {
            margin: '4px 0 8px',
            fontSize: '12px',
            opacity: 0.75
        }
    }, _swiffle_site__('Need Google Sheets, WooCommerce, or a Custom connector? Available in Swiffle Grid PRO.') + ' ', /*#__PURE__*/ React.createElement("a", {
        href: "https://swiffle-grid.com/plans",
        target: "_blank",
        rel: "noreferrer"
    }, _swiffle_site__('View PRO Plans')))), [
        'csv',
        'csvs',
        'xlsx'
    ].includes(attributes.postsSource) && /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement(SwiffleMediaFileControl, {
        attributes: attributes,
        setAttributes: setAttributes
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: attributes.postsSource === 'rss' ? '' : 'hidden'
    }, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        label: _swiffle_site__('URL'),
        placeholder: "https://",
        onChange: (e)=>{
            setAttributes({
                postsUrl: e
            });
        },
        value: attributes.postsUrl
    })), attributes.postsSource === 'rss' && /*#__PURE__*/ React.createElement(React.Fragment, null, /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        label: _swiffle_site__('Full description'),
        checked: !!attributes.rssFullDescription,
        onChange: (e)=>setAttributes({
                rssFullDescription: e
            })
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        label: _swiffle_site__('Show links from the feed'),
        checked: !!attributes.rssShowLinks,
        onChange: (e)=>setAttributes({
                rssShowLinks: e
            })
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("p", {
        className: "components-base-control__help",
        style: {
            marginTop: 0
        }
    }, _swiffle_site__('Applies to every RSS feed. Mostly useful for YouTube channels, whose descriptions are long and full of links.')))), /*#__PURE__*/ React.createElement(Slot, {
        name: "swiffle_slot_data_3",
        fillProps: {
            attributes,
            setAttributes,
            customConnectors
        }
    }), /*#__PURE__*/ React.createElement(PanelRow, {
        className: attributes.postsSource === "category" ? '' : 'hidden'
    }, /*#__PURE__*/ React.createElement(PanelBody, {
        title: _swiffle_site__('Category'),
        initialOpen: false,
        className: "swiffle-categories-panel"
    }, categories.map((opt)=>{
        const label = _swiffle_site__(opt.label);
        return /*#__PURE__*/ React.createElement(CheckboxControl, {
            __next40pxDefaultSize: true,
            __nextHasNoMarginBottom: true,
            key: opt.value,
            label: label,
            checked: attributes.postsCategory.includes(opt.value),
            onChange: ()=>{
                setAttributes({
                    postsCategory: attributes.postsCategory.includes(opt.value) ? attributes.postsCategory.split(',').filter((item)=>item !== opt.value).join(',') : attributes.postsCategory ? attributes.postsCategory + ',' + opt.value : opt.value
                });
            }
        });
    }))), /*#__PURE__*/ React.createElement(Slot, {
        name: "swiffle_slot_data_1",
        fillProps: {
            attributes,
            setAttributes,
            woocategories
        }
    }), /*#__PURE__*/ React.createElement(PanelRow, {
        className: attributes.postsSource.includes("category") ? '' : 'hidden'
    }, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        label: _swiffle_site__('Title') + ' (' + _swiffle_site__('Filter') + ')',
        onChange: (e)=>{
            setAttributes({
                filtertitle: e
            });
        },
        value: attributes.filtertitle
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: attributes.postsSource.includes("category") ? '' : 'hidden'
    }, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        label: _swiffle_site__('Follow the page filter?'),
        onChange: (e)=>{
            setAttributes({
                followpagefilter: e
            });
        },
        checked: attributes.followpagefilter
    })), /*#__PURE__*/ React.createElement(Slot, {
        name: "swiffle_slot_data_2",
        fillProps: {
            attributes,
            setAttributes
        }
    }), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        label: _swiffle_site__('Show no data error?'),
        onChange: (e)=>{
            setAttributes({
                shownodataerr: e
            });
        },
        checked: attributes.shownodataerr
    })));
}

},{"@parcel/transformer-js/src/esmodule-helpers.js":"gkKU3"}],"gkKU3":[function(require,module,exports,__globalThis) {
exports.interopDefault = function(a) {
    return a && a.__esModule ? a : {
        default: a
    };
};
exports.defineInteropFlag = function(a) {
    Object.defineProperty(a, '__esModule', {
        value: true
    });
};
exports.exportAll = function(source, dest) {
    Object.keys(source).forEach(function(key) {
        if (key === 'default' || key === '__esModule' || Object.prototype.hasOwnProperty.call(dest, key)) return;
        Object.defineProperty(dest, key, {
            enumerable: true,
            get: function() {
                return source[key];
            }
        });
    });
    return dest;
};
exports.export = function(dest, destName, get) {
    Object.defineProperty(dest, destName, {
        enumerable: true,
        get: get
    });
};

},{}],"dvQ9r":[function(require,module,exports,__globalThis) {
var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
parcelHelpers.defineInteropFlag(exports);
parcelHelpers.export(exports, "default", ()=>BlockPropertiesPanel);
var _getSourceTraits = require("../utils/getSourceTraits");
var _getSourceTraitsDefault = parcelHelpers.interopDefault(_getSourceTraits);
const { PanelBody, PanelRow, TextControl, SelectControl, ToggleControl, Slot } = wp.components;
function BlockPropertiesPanel({ attributes, setAttributes, isPhone }) {
    const sourceTraits = (0, _getSourceTraitsDefault.default)(attributes.postsSource);
    return /*#__PURE__*/ React.createElement(PanelBody, {
        title: _swiffle_site__('Block properties'),
        initialOpen: false
    }, /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Language (recommended: use the same for all blocks on same page)'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: "both"
    }, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        options: [
            {
                label: _swiffle_site__('Default'),
                value: "wp"
            },
            {
                label: "FR",
                value: "fr_FR"
            },
            {
                label: "EN",
                value: "en_US"
            },
            {
                label: "DE",
                value: "de_DE"
            },
            {
                label: "ES",
                value: "es_ES"
            },
            {
                label: "IT",
                value: "it_IT"
            },
            {
                label: "PT",
                value: "pt_PT"
            },
            {
                label: "BR",
                value: "pt_BR"
            },
            {
                label: "NL",
                value: "nl_NL"
            },
            {
                label: "PL",
                value: "pl_PL"
            },
            {
                label: "RU",
                value: "ru_RU"
            },
            {
                label: "JA",
                value: "ja"
            },
            {
                label: "KO",
                value: "ko_KR"
            },
            {
                label: "ZH",
                value: "zh_CN"
            },
            {
                label: "HI",
                value: "hi_IN"
            },
            {
                label: "AR",
                value: "ar"
            }
        ],
        onChange: (value)=>{
            setAttributes({
                blockLang: value
            });
            // 2nd defferd reffres
            setTimeout(()=>{
                window.top.postMessage({
                    type: 'swiffle-refresh',
                    reason: 'langChange-delayed'
                }, '*');
            }, 600);
        },
        value: attributes.blockLang
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Cards per page'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(TextControl, {
        type: "number",
        min: 4,
        max: 100,
        step: 1,
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                blockCardsPerPg: e
            });
        },
        value: attributes.blockCardsPerPg
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(TextControl, {
        type: "number",
        min: 4,
        max: 100,
        step: 1,
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                blockCardsPerPgP: e
            });
        },
        value: attributes.blockCardsPerPgP
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Default block layout'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        options: [
            {
                label: _swiffle_site__('Wrap'),
                value: "wrap"
            },
            {
                label: _swiffle_site__('Swipe'),
                value: "swipe"
            },
            {
                label: _swiffle_site__('Fixed swipe'),
                value: "swipefull"
            },
            {
                label: _swiffle_site__('Row'),
                value: "row"
            }
        ],
        onChange: (e)=>{
            setAttributes({
                blockDefLayout: e
            });
        },
        value: attributes.blockDefLayout
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        options: [
            {
                label: _swiffle_site__('Wrap'),
                value: "wrap"
            },
            {
                label: _swiffle_site__('Swipe'),
                value: "swipe"
            },
            {
                label: _swiffle_site__('Fixed swipe'),
                value: "swipefull"
            },
            {
                label: _swiffle_site__('Row'),
                value: "row"
            }
        ],
        onChange: (e)=>{
            setAttributes({
                blockDefLayoutP: e
            });
        },
        value: attributes.blockDefLayoutP
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Show block layout button?'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        options: [
            {
                label: _swiffle_site__('Do not display'),
                value: "no"
            },
            {
                label: _swiffle_site__('All options'),
                value: "all"
            },
            {
                label: _swiffle_site__('Wrap'),
                value: "wrap"
            },
            {
                label: _swiffle_site__('Swipe'),
                value: "swipe"
            },
            {
                label: _swiffle_site__('Fixed swipe'),
                value: "swipefull"
            },
            {
                label: _swiffle_site__('Row'),
                value: "row"
            }
        ],
        onChange: (e)=>{
            setAttributes({
                blockShowLayout: e
            });
        },
        value: attributes.blockShowLayout
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        options: [
            {
                label: _swiffle_site__('Do not display'),
                value: "no"
            },
            {
                label: _swiffle_site__('All options'),
                value: "all"
            },
            {
                label: _swiffle_site__('Wrap'),
                value: "wrap"
            },
            {
                label: _swiffle_site__('Swipe'),
                value: "swipe"
            },
            {
                label: _swiffle_site__('Fixed swipe'),
                value: "swipefull"
            },
            {
                label: _swiffle_site__('Row'),
                value: "row"
            }
        ],
        onChange: (e)=>{
            setAttributes({
                blockShowLayoutP: e
            });
        },
        value: attributes.blockShowLayoutP
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `${sourceTraits.supportsPageFilter ? '' : 'hidden'} both`
    }, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        label: _swiffle_site__('Show filter button?'),
        onChange: (e)=>{
            setAttributes({
                filterbtnshow: e
            });
        },
        checked: attributes.filterbtnshow
    })), /*#__PURE__*/ React.createElement(Slot, {
        name: "swiffle_slot_block_1",
        fillProps: {
            attributes,
            setAttributes,
            isPhone
        }
    }));
}

},{"../utils/getSourceTraits":"hDM1r","@parcel/transformer-js/src/esmodule-helpers.js":"gkKU3"}],"hDM1r":[function(require,module,exports,__globalThis) {
/**
 * Editor-UI traits for the current data source, e.g. "does this source
 * support the page filter?" or "should the flow-title field be hidden?".
 * This plugin's own 'category' source sets the defaults below; any other
 * plugin can adjust these traits for its own registered source values via
 * wp.hooks.addFilter('swiffle.sourceTraits', ...) — the same extension
 * pattern as 'swiffle.dataSourceOptions' — without this file ever needing
 * to know that other source exists.
 */ var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
parcelHelpers.defineInteropFlag(exports);
parcelHelpers.export(exports, "default", ()=>getSourceTraits);
function getSourceTraits(postsSource) {
    return wp.hooks.applyFilters('swiffle.sourceTraits', {
        supportsPageFilter: postsSource.includes('category'),
        hasComments: postsSource === 'category',
        hidesFlowTitle: false,
        excludedCardClickOptions: []
    }, postsSource);
}

},{"@parcel/transformer-js/src/esmodule-helpers.js":"gkKU3"}],"iJtTX":[function(require,module,exports,__globalThis) {
var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
parcelHelpers.defineInteropFlag(exports);
parcelHelpers.export(exports, "default", ()=>CardsPropertiesPanel);
var _getSourceTraits = require("../utils/getSourceTraits");
var _getSourceTraitsDefault = parcelHelpers.interopDefault(_getSourceTraits);
const { PanelBody, PanelRow, TextControl, SelectControl, ToggleControl, RangeControl, Slot } = wp.components;
function CardsPropertiesPanel({ attributes, setAttributes, isPhone, filteredOptions }) {
    const sourceTraits = (0, _getSourceTraitsDefault.default)(attributes.postsSource);
    return /*#__PURE__*/ React.createElement(PanelBody, {
        title: _swiffle_site__('Cards properties'),
        initialOpen: false
    }, /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '700',
            borderBottom: '2px solid #D5DDE7'
        }
    }, _swiffle_site__('Face of the card'))), /*#__PURE__*/ React.createElement("div", {
        className: "swiffle-subsection"
    }, _swiffle_site__('Content', 'swiffle')), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Direction of the front of the card'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        options: [
            {
                label: _swiffle_site__('Row'),
                value: "row"
            },
            {
                label: _swiffle_site__('Column'),
                value: "column"
            }
        ],
        onChange: (e)=>{
            setAttributes({
                cardDirection: e
            });
        },
        value: attributes.cardDirection
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        options: [
            {
                label: _swiffle_site__('Row'),
                value: "row"
            },
            {
                label: _swiffle_site__('Column'),
                value: "column"
            }
        ],
        onChange: (e)=>{
            setAttributes({
                cardDirectionP: e
            });
        },
        value: attributes.cardDirectionP
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Image adjustment'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        options: [
            {
                label: _swiffle_site__('Cover'),
                value: "cover"
            },
            {
                label: _swiffle_site__('Height 100%'),
                value: "height100"
            },
            {
                label: _swiffle_site__('Width 100%'),
                value: "width100"
            }
        ],
        onChange: (e)=>{
            setAttributes({
                cardimgadjustin: e
            });
        },
        value: attributes.cardimgadjustin
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        options: [
            {
                label: _swiffle_site__('Cover'),
                value: "cover"
            },
            {
                label: _swiffle_site__('Height 100%'),
                value: "height100"
            },
            {
                label: _swiffle_site__('Width 100%'),
                value: "width100"
            }
        ],
        onChange: (e)=>{
            setAttributes({
                cardimgadjustinP: e
            });
        },
        value: attributes.cardimgadjustinP
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: attributes.postsSource.includes("category") ? '' : 'hidden'
    }, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Image quality'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: [
            attributes.postsSource.includes("category") ? '' : 'hidden',
            'half-laptop',
            isPhone ? 'pale' : ''
        ].filter(Boolean).join(' ')
    }, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        options: [
            {
                label: _swiffle_site__('Max'),
                value: "large"
            },
            {
                label: _swiffle_site__('Medium'),
                value: "medium"
            },
            {
                label: _swiffle_site__('Min'),
                value: "thumbnail"
            }
        ],
        onChange: (e)=>{
            setAttributes({
                cardimgsize: e
            });
        },
        value: attributes.cardimgsize
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: [
            attributes.postsSource.includes("category") ? '' : 'hidden',
            'half-phone',
            isPhone ? '' : 'pale'
        ].filter(Boolean).join(' ')
    }, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        options: [
            {
                label: _swiffle_site__('Max'),
                value: "large"
            },
            {
                label: _swiffle_site__('Medium'),
                value: "medium"
            },
            {
                label: _swiffle_site__('Min'),
                value: "thumbnail"
            }
        ],
        onChange: (e)=>{
            setAttributes({
                cardimgsizeP: e
            });
        },
        value: attributes.cardimgsizeP
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: sourceTraits.hidesFlowTitle ? 'hidden' : ''
    }, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        className: "both",
        label: _swiffle_site__('Show card flow title?'),
        onChange: (e)=>{
            setAttributes({
                cardFlowTitleShow: e
            });
        },
        checked: attributes.cardFlowTitleShow
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: sourceTraits.hidesFlowTitle ? 'hidden' : ''
    }, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Card flow title (auto if empty)'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: (sourceTraits.hidesFlowTitle ? 'hidden ' : '') + 'both'
    }, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardFlowTitle: e
            });
        },
        value: attributes.cardFlowTitle
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Title over the picture?'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardTitleOverPicture: e
            });
        },
        checked: attributes.cardTitleOverPicture
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardTitleOverPictureP: e
            });
        },
        checked: attributes.cardTitleOverPictureP
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Title font size') + "(px/vw/vh)")), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardTitleFontSize: e
            });
        },
        value: attributes.cardTitleFontSize
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardTitleFontSizeP: e
            });
        },
        value: attributes.cardTitleFontSizeP
    })), /*#__PURE__*/ React.createElement(Slot, {
        name: "swiffle_slot_cards_1",
        fillProps: {
            attributes,
            setAttributes,
            isPhone
        }
    }), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Show card abstract?'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `${isPhone ? 'pale' : ''} half-laptop`
    }, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardAbstractShow: e
            });
        },
        checked: attributes.cardAbstractShow
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `${isPhone ? '' : 'pale'} half-phone`
    }, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardAbstractShowP: e
            });
        },
        checked: attributes.cardAbstractShowP
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Long description ending'))), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        className: "both",
        options: [
            {
                label: _swiffle_site__('Fade out'),
                value: "fade"
            },
            {
                label: _swiffle_site__('Ellipsis'),
                value: "ellipsis"
            },
            {
                label: _swiffle_site__('None'),
                value: "none"
            }
        ],
        onChange: (e)=>{
            setAttributes({
                cardAbstractEnd: e
            });
        },
        value: attributes.cardAbstractEnd || 'fade'
    })), /*#__PURE__*/ React.createElement(Slot, {
        name: "swiffle_slot_cards_2",
        fillProps: {
            attributes,
            setAttributes,
            isPhone
        }
    }), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Show swipe icon?'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardIconShow: e
            });
        },
        checked: attributes.cardIconShow
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardIconShowP: e
            });
        },
        checked: attributes.cardIconShowP
    })), /*#__PURE__*/ React.createElement(Slot, {
        name: "swiffle_slot_cards_3",
        fillProps: {
            attributes,
            setAttributes
        }
    }), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        className: "both",
        label: _swiffle_site__('Card content only'),
        onChange: (e)=>{
            setAttributes({
                cardContentOnly: e
            });
        },
        checked: attributes.cardContentOnly
    })), /*#__PURE__*/ React.createElement(Slot, {
        name: "swiffle_slot_cards_4",
        fillProps: {
            attributes,
            setAttributes
        }
    }), /*#__PURE__*/ React.createElement("div", {
        className: "swiffle-subsection"
    }, _swiffle_site__('Dimensions', 'swiffle')), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Card width') + "(px/vw/vh)")), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardWidth: e
            });
        },
        value: attributes.cardWidth
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardWidthP: e
            });
        },
        value: attributes.cardWidthP
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Max card width') + "(px/vw/vh)")), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardWidthMax: e
            });
        },
        value: attributes.cardWidthMax
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardWidthMaxP: e
            });
        },
        value: attributes.cardWidthMaxP
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Card height') + "(px/vw/vh)")), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardHeight: e
            });
        },
        value: attributes.cardHeight
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardHeightP: e
            });
        },
        value: attributes.cardHeightP
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Card gap'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardGap: e
            });
        },
        value: attributes.cardGap
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardGapP: e
            });
        },
        value: attributes.cardGapP
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Card radius'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(RangeControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardRadiusPxl: e.toString()
            });
        },
        value: parseInt(attributes.cardRadiusPxl),
        min: 0,
        max: 300
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(RangeControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardRadiusPxlP: e.toString()
            });
        },
        value: parseInt(attributes.cardRadiusPxlP),
        min: 0,
        max: 300
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Card image percentage'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(RangeControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardImgPct: e.toString()
            });
        },
        value: parseInt(attributes.cardImgPct),
        min: 0,
        max: 100
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(RangeControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardImgPctP: e.toString()
            });
        },
        value: parseInt(attributes.cardImgPctP),
        min: 0,
        max: 100
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Card image radius'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(RangeControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardImgRadiusPxl: e.toString()
            });
        },
        value: parseInt(attributes.cardImgRadiusPxl),
        min: 0,
        max: 300
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(RangeControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        onChange: (e)=>{
            setAttributes({
                cardImgRadiusPxlP: e.toString()
            });
        },
        value: parseInt(attributes.cardImgRadiusPxlP),
        min: 0,
        max: 300
    })), /*#__PURE__*/ React.createElement(Slot, {
        name: "swiffle_slot_cards_5",
        fillProps: {
            attributes,
            setAttributes,
            isPhone
        }
    }), /*#__PURE__*/ React.createElement("div", {
        className: "swiffle-subsection"
    }, _swiffle_site__('Actions', 'swiffle')), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Card front click/tap action'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-laptop ${isPhone ? 'pale' : ''}`
    }, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        options: filteredOptions,
        onChange: (e)=>{
            setAttributes({
                cardClick: e
            });
        },
        value: attributes.cardClick
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `half-phone ${isPhone ? '' : 'pale'}`
    }, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        options: filteredOptions,
        onChange: (e)=>{
            setAttributes({
                cardClickP: e
            });
        },
        value: attributes.cardClickP
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: attributes.postsSource.includes("category") ? 'hidden' : ''
    }, /*#__PURE__*/ React.createElement(TextControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        className: "both",
        label: _swiffle_site__('Target URL (for Navigate URL)'),
        onChange: (e)=>{
            setAttributes({
                cardNavUrl: e
            });
        },
        value: attributes.cardNavUrl
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: attributes.postsSource.includes("category") ? 'hidden' : ''
    }, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        className: "both",
        label: _swiffle_site__('Show navigate button?'),
        onChange: (e)=>{
            setAttributes({
                cardNavShow: e
            });
        },
        checked: attributes.cardNavShow
    })), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '700',
            borderBottom: '2px solid #D5DDE7'
        }
    }, _swiffle_site__('Back of the card'))), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Card back style'))), /*#__PURE__*/ React.createElement(PanelRow, null, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        className: "both",
        options: [
            {
                label: _swiffle_site__('Clean'),
                value: "clean"
            },
            {
                label: _swiffle_site__('Bare'),
                value: "bare"
            }
        ],
        help: (attributes.cardBackStyle || 'clean') === 'bare' ? _swiffle_site__('No styling, only the structure: start from scratch with your own CSS.') : _swiffle_site__('Ready to use. Colors and spacing can still be changed with your own CSS.'),
        onChange: (e)=>{
            setAttributes({
                cardBackStyle: e
            });
        },
        value: attributes.cardBackStyle || 'clean'
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: attributes.postsSource === "category" ? '' : 'hidden'
    }, /*#__PURE__*/ React.createElement("span", {
        style: {
            fontWeight: '500'
        }
    }, _swiffle_site__('Gallery style'))), /*#__PURE__*/ React.createElement(PanelRow, {
        className: attributes.postsSource === "category" ? '' : 'hidden'
    }, /*#__PURE__*/ React.createElement(SelectControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        className: "both",
        options: [
            {
                label: _swiffle_site__('WordPress'),
                value: "wp"
            },
            {
                label: _swiffle_site__('Woo'),
                value: "slidefull"
            },
            {
                label: _swiffle_site__('Swiffle'),
                value: "slide"
            }
        ],
        onChange: (e)=>{
            setAttributes({
                cardgallery: e
            });
        },
        value: attributes.cardgallery
    })), /*#__PURE__*/ React.createElement(PanelRow, {
        className: `${attributes.postsSource.includes("category") ? '' : 'hidden'} both`
    }, /*#__PURE__*/ React.createElement(ToggleControl, {
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
        label: _swiffle_site__('Show Comments?'),
        onChange: (e)=>{
            setAttributes({
                blockShowComments: e
            });
        },
        checked: attributes.blockShowComments
    })));
}

},{"../utils/getSourceTraits":"hDM1r","@parcel/transformer-js/src/esmodule-helpers.js":"gkKU3"}],"4dNFK":[function(require,module,exports,__globalThis) {
var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
parcelHelpers.defineInteropFlag(exports);
parcelHelpers.export(exports, "default", ()=>ColorsPanel);
var _getSourceTraits = require("../utils/getSourceTraits");
var _getSourceTraitsDefault = parcelHelpers.interopDefault(_getSourceTraits);
const { PanelBody, ColorPalette, Slot } = wp.components;
function ColorsPanel({ attributes, setAttributes }) {
    const sourceTraits = (0, _getSourceTraitsDefault.default)(attributes.postsSource);
    return /*#__PURE__*/ React.createElement(PanelBody, {
        title: _swiffle_site__('Colors'),
        initialOpen: false
    }, /*#__PURE__*/ React.createElement("div", {
        className: "swiffle-color-item"
    }, /*#__PURE__*/ React.createElement("span", null, _swiffle_site__('Card title background')), /*#__PURE__*/ React.createElement(ColorPalette, {
        value: attributes.cardBgColorTitle,
        onChange: (e)=>setAttributes({
                cardBgColorTitle: e
            })
    })), /*#__PURE__*/ React.createElement("div", {
        className: "swiffle-color-item"
    }, /*#__PURE__*/ React.createElement("span", null, _swiffle_site__('Card title text')), /*#__PURE__*/ React.createElement(ColorPalette, {
        value: attributes.cardFtColorTitle,
        onChange: (e)=>setAttributes({
                cardFtColorTitle: e
            })
    })), /*#__PURE__*/ React.createElement("div", {
        className: "swiffle-color-item"
    }, /*#__PURE__*/ React.createElement("span", null, _swiffle_site__('Card background')), /*#__PURE__*/ React.createElement(ColorPalette, {
        value: attributes.cardBgColor,
        onChange: (e)=>setAttributes({
                cardBgColor: e
            })
    })), /*#__PURE__*/ React.createElement("div", {
        className: "swiffle-color-item"
    }, /*#__PURE__*/ React.createElement("span", null, _swiffle_site__('Card text')), /*#__PURE__*/ React.createElement(ColorPalette, {
        value: attributes.cardFtColor,
        onChange: (e)=>setAttributes({
                cardFtColor: e
            })
    })), /*#__PURE__*/ React.createElement("div", {
        className: "swiffle-color-item"
    }, /*#__PURE__*/ React.createElement("span", null, _swiffle_site__('Card back background')), /*#__PURE__*/ React.createElement(ColorPalette, {
        value: attributes.cardBgColorBack,
        onChange: (e)=>setAttributes({
                cardBgColorBack: e || ''
            })
    })), /*#__PURE__*/ React.createElement("div", {
        className: "swiffle-color-item"
    }, /*#__PURE__*/ React.createElement("span", null, _swiffle_site__('Card back text')), /*#__PURE__*/ React.createElement(ColorPalette, {
        value: attributes.cardFtColorBack,
        onChange: (e)=>setAttributes({
                cardFtColorBack: e || ''
            })
    })), /*#__PURE__*/ React.createElement("div", {
        className: "swiffle-color-item"
    }, /*#__PURE__*/ React.createElement("span", null, _swiffle_site__('Button background')), /*#__PURE__*/ React.createElement(ColorPalette, {
        value: attributes.cardBgColorButton,
        onChange: (e)=>setAttributes({
                cardBgColorButton: e
            })
    })), /*#__PURE__*/ React.createElement("div", {
        className: "swiffle-color-item"
    }, /*#__PURE__*/ React.createElement("span", null, _swiffle_site__('Button text')), /*#__PURE__*/ React.createElement(ColorPalette, {
        value: attributes.cardFtColorButton,
        onChange: (e)=>setAttributes({
                cardFtColorButton: e
            })
    })), /*#__PURE__*/ React.createElement(Slot, {
        name: "swiffle_slot_colors_1",
        fillProps: {
            attributes,
            setAttributes
        }
    }), sourceTraits.hasComments && /*#__PURE__*/ React.createElement("div", {
        className: "swiffle-color-item"
    }, /*#__PURE__*/ React.createElement("span", null, _swiffle_site__('Comments background')), /*#__PURE__*/ React.createElement(ColorPalette, {
        value: attributes.cardBgColorComments,
        onChange: (e)=>setAttributes({
                cardBgColorComments: e
            })
    })), /*#__PURE__*/ React.createElement(Slot, {
        name: "swiffle_slot_colors_3",
        fillProps: {
            attributes,
            setAttributes
        }
    }), /*#__PURE__*/ React.createElement(Slot, {
        name: "swiffle_slot_colors_2",
        fillProps: {
            attributes,
            setAttributes
        }
    }));
}

},{"../utils/getSourceTraits":"hDM1r","@parcel/transformer-js/src/esmodule-helpers.js":"gkKU3"}],"d2XWc":[function(require,module,exports,__globalThis) {
var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
parcelHelpers.defineInteropFlag(exports);
parcelHelpers.export(exports, "default", ()=>EmbedPanel);
var _generateEmbedCode = require("../utils/generateEmbedCode");
var _generateEmbedCodeDefault = parcelHelpers.interopDefault(_generateEmbedCode);
const { PanelBody, ButtonGroup, Button, ToggleControl, Slot } = wp.components;
const { useState } = wp.element;
function EmbedPanel({ attributes, setAttributes, datak, cacheVersion }) {
    const [mode, setMode] = useState('full');
    const [withSetupBar, setWithSetupBar] = useState(false);
    const [gridAttrs, setGridAttrs] = useState({});
    const code = (0, _generateEmbedCodeDefault.default)(attributes.componentPath, datak, cacheVersion, mode, withSetupBar, gridAttrs);
    return /*#__PURE__*/ React.createElement(PanelBody, {
        title: _swiffle_site__('Embed code'),
        initialOpen: false
    }, /*#__PURE__*/ React.createElement(ButtonGroup, {
        style: {
            marginBottom: '10px'
        }
    }, /*#__PURE__*/ React.createElement(Button, {
        variant: mode === 'full' ? 'primary' : 'secondary',
        onClick: ()=>setMode('full')
    }, _swiffle_site__('Full page')), /*#__PURE__*/ React.createElement(Button, {
        variant: mode === 'block' ? 'primary' : 'secondary',
        onClick: ()=>setMode('block')
    }, _swiffle_site__('HTML block'))), /*#__PURE__*/ React.createElement(ToggleControl, {
        __nextHasNoMarginBottom: true,
        label: _swiffle_site__('With setup bar'),
        help: _swiffle_site__('Adds a settings panel to the grid, so that the person you share this code with can adjust it on their own page and copy the new code.'),
        checked: withSetupBar,
        onChange: (v)=>setWithSetupBar(v)
    }), /*#__PURE__*/ React.createElement(Slot, {
        name: "swiffle_slot_embed_1",
        fillProps: {
            attributes,
            gridAttrs,
            setGridAttrs
        }
    }), /*#__PURE__*/ React.createElement("textarea", {
        readOnly: true,
        style: {
            width: '100%',
            height: '250px',
            marginTop: '10px',
            padding: '10px',
            background: '#f9f9f9',
            border: '1px solid #ccc',
            fontFamily: 'monospace'
        },
        value: code
    }), /*#__PURE__*/ React.createElement("button", {
        onClick: ()=>navigator.clipboard.writeText(code),
        style: {
            marginTop: '8px',
            padding: '8px 12px',
            fontSize: '14px'
        }
    }, "\uD83D\uDCCB ", _swiffle_site__('Copy the code')));
}

},{"../utils/generateEmbedCode":"hHX7W","@parcel/transformer-js/src/esmodule-helpers.js":"gkKU3"}],"hHX7W":[function(require,module,exports,__globalThis) {
/**
 * Script tags of the setup bar (see js/swiffle_setup_bar.js): this plugin's own file, then any file added
 * through the 'swiffle_setup_bar_scripts' filter (SWIFFLE_SETUP_BAR_SCRIPTS, set in
 * frontend/class_swiffle_globals.php). Each tag carries data-swiffle-setup-bar so the bar can copy them back
 * into the code it generates.
 */ var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
parcelHelpers.defineInteropFlag(exports);
parcelHelpers.export(exports, "setupBarTags", ()=>setupBarTags);
parcelHelpers.export(exports, "default", ()=>generateEmbedCode);
function setupBarTags(jsDirUrl, cacheVersion) {
    let urls = [
        jsDirUrl + 'swiffle_setup_bar.js'
    ];
    if (typeof window !== 'undefined' && window.SWIFFLE_SETUP_BAR_SCRIPTS && typeof window.bxd === 'function') try {
        const list = JSON.parse(window.bxd(window.SWIFFLE_SETUP_BAR_SCRIPTS));
        if (Array.isArray(list) && list.length) urls = list;
    } catch (e) {}
    return urls.map((u)=>`<script src="${u}${u.indexOf('?') === -1 ? '?v=' : '&v='}${cacheVersion}" data-swiffle-setup-bar></script>`).join('\n');
}
function generateEmbedCode(path, datak, cacheVersion, mode = 'full', withSetupBar = false, gridAttrs = {}) {
    if (!path || typeof path !== 'string') return '';
    const jsDirUrl = path.replace('/css/', '/js/');
    // SWIFFLE_EMBED_SCRIPT_URL (set in frontend/class_swiffle_globals.php)
    // already carries the 'swiffle_embed_script_url' filter's result — this
    // file just reads whatever base URL was already resolved server-side,
    // falling back to this plugin's own script path if that global isn't
    // available for some reason.
    const scriptBaseUrl = typeof window !== 'undefined' && window.SWIFFLE_EMBED_SCRIPT_URL && typeof window.bxd === 'function' ? window.bxd(window.SWIFFLE_EMBED_SCRIPT_URL) : jsDirUrl + 'swifflegrid.js';
    const scriptUrl = scriptBaseUrl + '?v=' + cacheVersion;
    const loaderUrl = jsDirUrl + 'swiffle_embed_loader.js?v=' + cacheVersion;
    // Both variants load swiffle_embed_loader.js (a static file shipped with
    // the plugin, not inline JS) — it reads the actual component script URL
    // and cache version from this <script> tag's own data-* attributes and
    // guards itself so it only ever runs once, however many times this
    // snippet, or the <swiffle-grid> tag alone, is pasted on the target page.
    const loaderTag = `<script src="${loaderUrl}" data-src="${scriptUrl}" data-cache-version="${cacheVersion}"></script>`;
    // Optional setup bar: a settings panel beside or above the grid, loaded only when asked for (separate file, the grid
    // component itself is unchanged). Its script also runs only once per page.
    // Extra data-* attributes of the grid tag, given by the
    // swiffle_slot_embed_1 fill (empty values are left out).
    const esc = (v)=>String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const back = Object.keys(gridAttrs || {}).filter((k)=>/^data-[a-z0-9-]+$/.test(k) && String(gridAttrs[k] || '').trim() !== '').map((k)=>` ${k}="${esc(String(gridAttrs[k]).trim())}"`).join('');
    const gridTag = withSetupBar ? `<swiffle-grid data-setup-bar${back} datak="${datak}"></swiffle-grid>` : `<swiffle-grid${back} datak="${datak}"></swiffle-grid>`;
    const barTags = withSetupBar ? '\n' + setupBarTags(jsDirUrl, cacheVersion) : '';
    // "block" mode: a fragment meant to be pasted into an existing page
    // (e.g. an HTML widget inside another page builder), not a standalone
    // document.
    if (mode === 'block') return `${loaderTag}
<!-- This <swiffle-grid> tag can be repeated as many times as needed on the same page; the script above only runs once no matter how many times this snippet is pasted. -->
${gridTag}${barTags}`;
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Swiffle demo</title>
<style>
body {
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
}
</style>
${loaderTag}
</head>
<body>
<!-- There can be more than one <swiffle-grid> bloc here but above script must be present only once -->
${gridTag}${barTags}
</body>
</html>`;
}

},{"@parcel/transformer-js/src/esmodule-helpers.js":"gkKU3"}],"j6vJY":[function(require,module,exports,__globalThis) {
var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
parcelHelpers.defineInteropFlag(exports);
parcelHelpers.export(exports, "default", ()=>buildOption);
function buildOption(label, value, _swiffle_site__) {
    return {
        label,
        value
    };
}

},{"@parcel/transformer-js/src/esmodule-helpers.js":"gkKU3"}],"jwh5i":[function() {},{}],"5eSVa":[function(require,module,exports,__globalThis) {
var parcelHelpers = require("@parcel/transformer-js/src/esmodule-helpers.js");
parcelHelpers.defineInteropFlag(exports);
parcelHelpers.export(exports, "default", ()=>save);
function save() {
    return null;
}

},{"@parcel/transformer-js/src/esmodule-helpers.js":"gkKU3"}],"9igCL":[function(require,module,exports,__globalThis) {
module.exports = JSON.parse("{\"$schema\":\"https://schemas.wp.org/trunk/block.json\",\"apiVersion\":3,\"name\":\"swiffle/swiffle-grid\",\"version\":\"1.8\",\"title\":\"Swiffle grid\",\"category\":\"swiffle_category\",\"description\":\"Any source. Any view. Anywhere. Swipe & flip grids powered by WordPress posts, CSV, XLSX, RSS and YouTube feeds, with OpenStreetMap maps.\",\"example\":{},\"deprecated\":[{\"attributes\":{\"datak\":{\"type\":\"string\",\"default\":\"\"}},\"save\":null}],\"supports\":{\"html\":false,\"color\":{\"text\":true,\"background\":true},\"align\":[\"center\",\"left\",\"right\",\"wide\",\"full\"],\"spacing\":{\"padding\":true,\"margin\":[\"top\",\"bottom\"]}},\"textdomain\":\"swiffle-grid-embed-data-anywhere\",\"editorScript\":\"swiffle-editor\",\"editorStyle\":\"file:./build/swiffle/index.css\",\"attributes\":{\"blockid\":{\"type\":\"string\",\"default\":\"\"},\"proxy\":{\"type\":\"string\",\"default\":\"\"},\"cardID\":{\"type\":\"string\",\"default\":\"\"},\"postsCategory\":{\"type\":\"string\",\"default\":\"*\"},\"postsUrl\":{\"type\":\"string\",\"default\":\"\"},\"postsSource\":{\"type\":\"string\",\"default\":\"category\"},\"orderby\":{\"type\":\"string\",\"default\":\"date,DESC\"},\"filtertitle\":{\"type\":\"string\",\"default\":\"\"},\"followpagefilter\":{\"type\":\"boolean\",\"default\":true},\"followurlfilter\":{\"type\":\"boolean\",\"default\":true},\"filterbtnshow\":{\"type\":\"boolean\",\"default\":true},\"shownodataerr\":{\"type\":\"boolean\",\"default\":true},\"cardgallery\":{\"type\":\"string\",\"default\":\"slide\"},\"blockDefLayout\":{\"type\":\"string\",\"default\":\"wrap\"},\"blockShowLayout\":{\"type\":\"string\",\"default\":\"row\"},\"blockDefLayoutP\":{\"type\":\"string\",\"default\":\"wrap\"},\"blockShowLayoutP\":{\"type\":\"string\",\"default\":\"swipefull\"},\"blockCardsPerPg\":{\"type\":\"string\",\"default\":\"20\"},\"blockCardsPerPgP\":{\"type\":\"string\",\"default\":\"12\"},\"blockLang\":{\"type\":\"string\",\"default\":\"wp\"},\"cardWidth\":{\"type\":\"string\",\"default\":\"300px\"},\"cardWidthP\":{\"type\":\"string\",\"default\":\"300px\"},\"cardWidthMax\":{\"type\":\"string\",\"default\":\"90vw\"},\"cardWidthMaxP\":{\"type\":\"string\",\"default\":\"90vw\"},\"cardHeight\":{\"type\":\"string\",\"default\":\"400px\"},\"cardHeightP\":{\"type\":\"string\",\"default\":\"400px\"},\"cardGap\":{\"type\":\"string\",\"default\":\"10px\"},\"cardGapP\":{\"type\":\"string\",\"default\":\"10px\"},\"cardAbstractShow\":{\"type\":\"boolean\",\"default\":true},\"cardAbstractShowP\":{\"type\":\"boolean\",\"default\":true},\"cardTitleOverPicture\":{\"type\":\"boolean\",\"default\":true},\"cardTitleOverPictureP\":{\"type\":\"boolean\",\"default\":true},\"cardClick\":{\"type\":\"string\",\"default\":\"modal/80\"},\"cardClickP\":{\"type\":\"string\",\"default\":\"flip\"},\"cardimgsize\":{\"type\":\"string\",\"default\":\"large\"},\"cardimgsizeP\":{\"type\":\"string\",\"default\":\"large\"},\"cardRadiusPxl\":{\"type\":\"string\",\"default\":\"5\"},\"cardRadiusPxlP\":{\"type\":\"string\",\"default\":\"5\"},\"cardImgPct\":{\"type\":\"string\",\"default\":\"30\"},\"cardImgPctP\":{\"type\":\"string\",\"default\":\"30\"},\"cardImgRadiusPxl\":{\"type\":\"string\",\"default\":\"0\"},\"cardImgRadiusPxlP\":{\"type\":\"string\",\"default\":\"0\"},\"cardDirection\":{\"type\":\"string\",\"default\":\"column\"},\"cardDirectionP\":{\"type\":\"string\",\"default\":\"column\"},\"cardIconShow\":{\"type\":\"boolean\",\"default\":true},\"cardIconShowP\":{\"type\":\"boolean\",\"default\":true},\"cardimgadjustin\":{\"type\":\"string\",\"default\":\"cover\"},\"cardimgadjustinP\":{\"type\":\"string\",\"default\":\"cover\"},\"cardSingleStyle\":{\"type\":\"string\",\"default\":\"swiffle\"},\"cardTitleFontSize\":{\"type\":\"string\",\"default\":\"16px\"},\"cardTitleFontSizeP\":{\"type\":\"string\",\"default\":\"16px\"},\"cardFlowTitleShow\":{\"type\":\"boolean\",\"default\":true},\"cardFlowTitle\":{\"type\":\"string\",\"default\":\"\"},\"cardNavUrl\":{\"type\":\"string\",\"default\":\"#\"},\"cardNavShow\":{\"type\":\"boolean\",\"default\":true},\"cardContentOnly\":{\"type\":\"boolean\",\"default\":false},\"blockShowComments\":{\"type\":\"boolean\",\"default\":true},\"cardBgColor\":{\"type\":\"string\",\"default\":\"#ffffff\"},\"cardFtColor\":{\"type\":\"string\",\"default\":\"#111111\"},\"cardBgColorTitle\":{\"type\":\"string\",\"default\":\"#47bcd4\"},\"cardFtColorTitle\":{\"type\":\"string\",\"default\":\"#ffffff\"},\"cardBgColorButton\":{\"type\":\"string\",\"default\":\"#9555af\"},\"cardFtColorButton\":{\"type\":\"string\",\"default\":\"#ffffff\"},\"cardBgColorComments\":{\"type\":\"string\",\"default\":\"#f3f3f3\"},\"cardBgColorBack\":{\"type\":\"string\",\"default\":\"\"},\"cardFtColorBack\":{\"type\":\"string\",\"default\":\"\"},\"cardBackStyle\":{\"type\":\"string\",\"default\":\"clean\"},\"cardAbstractEnd\":{\"type\":\"string\",\"default\":\"fade\"},\"rssFullDescription\":{\"type\":\"boolean\",\"default\":false},\"rssShowLinks\":{\"type\":\"boolean\",\"default\":false},\"componentPath\":{\"type\":\"string\",\"default\":\"./\"}}}");

},{}]},["bIL4E"], "bIL4E", "parcelRequire5987", {})

//# sourceMappingURL=index.js.map

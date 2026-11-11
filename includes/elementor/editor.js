/**
 * Swiffle – Hide laptop/phone controls based on Elementor device mode
 */
(function() {
    if (window._swiffleDeviceVisibilityInit) return;
    window._swiffleDeviceVisibilityInit = true;

    /**
     * Hide/show controls depending on current device
     */
    function applyDeviceVisibility(mode) {
        var isPhone = (mode === 'mobile');
        var isLaptop = !isPhone;

        // All Elementor controls
        var controls = document.querySelectorAll('.elementor-control');

        controls.forEach(function(control) {
            var hasPhone = control.querySelector('.half-phone');
            var hasLaptop = control.querySelector('.half-laptop');

            // Default: show everything
            control.style.display = '';

            if (isLaptop && hasPhone) {
                control.style.display = 'none';
            }
            if (isPhone && hasLaptop) {
                control.style.display = 'none';
            }
        });
    }

    /**
     * Get current Elementor device mode
     */
    function getCurrentMode() {
        if (!window.elementor || !elementor.channels || !elementor.channels.deviceMode) {
            return null;
        }
        var mode = elementor.channels.deviceMode.request('currentMode');
        return mode;
    }

    /**
     * When Elementor device mode changes
     */
    function onDeviceModeChange() {
        var mode = getCurrentMode();
        if (!mode) return;
        applyDeviceVisibility(mode);
    }

    /**
     * Observe DOM changes (Elementor injects controls dynamically)
     */
    new MutationObserver(function() {
        var mode = getCurrentMode();
        if (mode) applyDeviceVisibility(mode);
    }).observe(document.body, { childList: true, subtree: true });

    /**
     * Init when Elementor is ready
     */
    function onElementorReady() {
        if (!window.elementor || !elementor.channels || !elementor.channels.deviceMode) return;

        // Apply immediately
        var mode = getCurrentMode();
        if (mode) applyDeviceVisibility(mode);

        // Listen to device mode changes
        elementor.channels.deviceMode.on('change', onDeviceModeChange);
    }

    window.addEventListener('elementor/init', onElementorReady);
    if (window.elementor && elementor.channels && elementor.channels.deviceMode) {
        onElementorReady();
    }
})();

/**
 * Swiffle – Embed code panel (mode toggle + copy).
 *
 * The panel UI (buttons + textarea, a RAW_HTML control registered in
 * widget_swiffle_grid.php's _register_controls()) lives in the Content
 * tab's "Embed code" section — the settings sidebar, in the *parent*
 * editor document (this half of editor.js runs there, via
 * elementor/editor/after_enqueue_scripts). The actual data (datak,
 * script/loader/CSS URLs) is only ever computed in PHP and only ever
 * available inside the *preview iframe*'s own document, as a hidden
 * .swiffle-embed-databridge element render() outputs there (see that
 * file's comment; the other half of editor.js reads it from inside the
 * iframe, via elementor/preview/enqueue_scripts). Bridging the two is
 * the whole job of this IIFE. Both embed-code variants (full page /
 * HTML block) are assembled here in JS — mirrors generateEmbedCode.js
 * used by the Gutenberg block, both editors must keep producing
 * identical output.
 */
(function() {
    if (window._swiffleEmbedPanelInit) return;
    window._swiffleEmbedPanelInit = true;

    // Only relevant in the parent editor document — the preview iframe has
    // no `elementor` global and no settings panel to wire up.
    if (!window.elementor || !elementor.hooks) return;

    var currentElementId = null;
    var currentMode = 'full';
    var currentSetupBar = false;
    var bridgeObserver = null;

    // Script tags of the optional setup bar — same output as setupBarTags() in generateEmbedCode.js.
    function setupBarTags(d) {
        var urls = [];
        try { urls = JSON.parse(d.setupBarScripts || '[]'); } catch (e) { urls = []; }
        return urls.map(function(u) {
            return '<script src="' + u + (u.indexOf('?') === -1 ? '?v=' : '&v=') + d.version + '" data-swiffle-setup-bar></script>';
        }).join('\n');
    }

    function buildEmbedCode(bridge, mode, withSetupBar) {
        var d = bridge.dataset;
        // Extra data-* attributes of the grid tag (swiffle_embed_grid_attributes filter)
        var back = '';
        try {
            var extra = JSON.parse(d.gridAttrs || '{}');
            Object.keys(extra).forEach(function(k) {
                if (/^data-[a-z0-9-]+$/.test(k) && String(extra[k]).trim() !== '') {
                    back += ' ' + k + '="' + String(extra[k]).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '"';
                }
            });
        } catch (e) {}
        var loaderTag = '<script src="' + d.loaderUrl + '" data-src="' + d.scriptUrl
            + '" data-cache-version="' + d.version + '"></script>';
        var gridTag = withSetupBar
            ? '<swiffle-grid data-setup-bar' + back + ' datak="' + d.datak + '"></swiffle-grid>'
            : '<swiffle-grid' + back + ' datak="' + d.datak + '"></swiffle-grid>';
        if (withSetupBar) {
            var tags = setupBarTags(d);
            if (tags) gridTag += '\n' + tags;
        }

        if (mode === 'block') {
            return loaderTag
                + '\n<!-- This <swiffle-grid> tag can be repeated as many times as needed on the same page; the script above only runs once no matter how many times this snippet is pasted. -->\n'
                + gridTag;
        }

        return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n'
            + '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n'
            + '<title>Swiffle demo</title>\n'
            + '<style>\nbody {\n    font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji";\n}\n</style>\n'
            + loaderTag + '\n'
            + '</head>\n<body>\n'
            + '<!-- There can be more than one <swiffle-grid> bloc here but above script must be present only once -->\n'
            + gridTag + '\n</body>\n</html>';
    }

    function getPreviewDoc() {
        var iframe = document.querySelector('#elementor-preview-iframe, iframe.elementor-preview-iframe');
        if (!iframe) return null;
        try {
            return iframe.contentDocument;
        } catch (e) {
            return null;
        }
    }

    function findBridge() {
        if (!currentElementId) return null;
        var doc = getPreviewDoc();
        if (!doc) return null;
        return doc.querySelector('.swiffle-embed-databridge[data-element-id="' + currentElementId + '"]');
    }

    function findPanel() {
        // The settings panel is only ever open for one widget at a time in
        // the parent document, so a plain document-wide query is enough.
        return document.querySelector('.swiffle-embed-panel');
    }

    function refresh() {
        var panel = findPanel();
        var bridge = findBridge();
        if (!panel || !bridge) return;
        var ta = panel.querySelector('.swiffle-embed-textarea');
        if (ta) {
            ta.value = buildEmbedCode(bridge, currentMode, currentSetupBar);
        }
    }

    function attachPanelHandlers(panel) {
        if (panel.dataset.swiffleEmbedReady) return;
        panel.dataset.swiffleEmbedReady = '1';

        panel.querySelectorAll('.swiffle-embed-mode-btn').forEach(function(btn) {
            btn.addEventListener('click', function() {
                currentMode = btn.getAttribute('data-mode');
                panel.querySelectorAll('.swiffle-embed-mode-btn').forEach(function(b) {
                    b.style.fontWeight = (b === btn) ? 'bold' : 'normal';
                });
                refresh();
            });
        });

        var barCb = panel.querySelector('.swiffle-embed-setupbar-cb');
        if (barCb) {
            barCb.checked = currentSetupBar;
            barCb.addEventListener('change', function() {
                currentSetupBar = barCb.checked;
                refresh();
            });
        }

        var copyBtn = panel.querySelector('.swiffle-embed-copy-btn');
        if (copyBtn) {
            copyBtn.addEventListener('click', function() {
                var ta = panel.querySelector('.swiffle-embed-textarea');
                if (ta) {
                    navigator.clipboard.writeText(ta.value);
                }
            });
        }
    }

    var panelObserver = null;

    function tryAttach() {
        var panel = findPanel();
        if (panel) {
            attachPanelHandlers(panel);
            refresh();
        }
    }

    // Fires whenever THIS widget's settings panel opens (official Elementor
    // hook, scoped by widget type — see elementor/assets/js/editor.js,
    // panel/open_editor/widget/<widgetType>). Args are
    // (manager, model, view); `view` isn't relied on here since its exact
    // shape isn't guaranteed across Elementor versions — the panel is
    // located by class instead, safe since only one is ever open at once.
    elementor.hooks.addAction('panel/open_editor/widget/swiffle_grid', function(manager, model) {
        currentElementId = model.get('id');
        currentMode = 'full';
        currentSetupBar = false;

        if (bridgeObserver) {
            bridgeObserver.disconnect();
            bridgeObserver = null;
        }
        if (panelObserver) {
            panelObserver.disconnect();
            panelObserver = null;
        }

        // Covers two things that don't happen synchronously with this hook:
        // the panel's own DOM (Backbone view) isn't guaranteed painted yet,
        // AND the "Embed code" section starts collapsed — Elementor doesn't
        // insert a RAW_HTML control's markup into the DOM until its section
        // is actually expanded, which may never happen right after opening.
        // A persistent observer (rather than a few timed retries) catches
        // the panel whenever it actually appears, including on a later
        // manual expand.
        tryAttach();
        var panelRoot = document.querySelector('#elementor-panel-content-wrapper') || document.body;
        panelObserver = new MutationObserver(tryAttach);
        panelObserver.observe(panelRoot, { childList: true, subtree: true });

        var doc = getPreviewDoc();
        if (doc) {
            bridgeObserver = new MutationObserver(refresh);
            bridgeObserver.observe(doc.body, { childList: true, subtree: true, attributes: true });
        }
    });
})();

/**
 * Swiffle – live "WordPress categories" options for the Content tab's
 * postscategory_wp control.
 *
 * That control's choices are seeded once in PHP (widget_swiffle_grid.php,
 * get_terms() — this site's own local categories) when Elementor first
 * builds the panel, with no notion of the "Site home URL" (proxy) field:
 * whichever remote site a widget is actually configured to pull from, the
 * checkbox list here always used to show this LOCAL site's categories
 * instead, silently wrong for any cross-domain embed.
 *
 * The web component already solves the identical problem for the Gutenberg
 * block editor (src/swiffle/edit.js): rather than a second network call,
 * it just listens for a handshake the live component broadcasts on every
 * data load — 'updateData'/'swiffle-translate-ready' — which carries the
 * categories it just fetched from whichever proxy is actually configured.
 * The live component is equally present here too, running for real inside
 * Elementor's own preview iframe (that's what powers the Content tab's
 * live preview to its right), posting that exact same broadcast to
 * window.top — this file already runs in that same top-level editor
 * document (elementor/editor/after_enqueue_scripts, see the IIFE above),
 * so no `window.top` indirection is needed here the way edit.js needs it
 * for Gutenberg's own iframed canvas. Reusing the broadcast needs no new
 * network call and no new broker/whitelist code path at all.
 *
 * Elementor has no built-in way to patch a SELECT2 control's option list
 * post-registration; the (undocumented, verified against the currently
 * bundled Elementor version) way in is to mutate the live control VIEW's
 * own model directly and re-render it — the widget's actual setting value
 * lives separately on the container/element model, so this never touches
 * or resets whatever the user already picked.
 *
 * Deliberately scoped to postscategory_wp (source = WordPress/Articles)
 *
 * One broadcast is shared by every swiffle_grid widget on the page (it's
 * a plain postMessage, not addressed to a specific widget), so switching
 * the open panel to a widget with a different proxy can briefly show the
 * previous widget's categories until this one's own component reloads and
 * posts its own — self-corrects within the same reload that already
 * happens on every settings change, same tradeoff the Gutenberg block
 * editor already accepts for the identical reason.
 */
(function() {
    if (window._swiffleCategoriesLiveInit) return;
    window._swiffleCategoriesLiveInit = true;

    if (!window.elementor || !elementor.hooks) return;

    // {value: label} map for the SELECT2 control's `options`, or null
    // before the first handshake from any swiffle_grid component on the
    // page has arrived.
    var latestCategories = null;

    function applyToOpenPanel() {
        if (!latestCategories) return;
        var panel = elementor.getPanelView();
        var page = panel && panel.getCurrentPageView && panel.getCurrentPageView();
        if (!page || !page.children) return;
        var controlView = page.children.find(function(child) {
            return child.model.get('name') === 'postscategory_wp';
        });
        if (!controlView) return;
        controlView.model.set('options', latestCategories);
        controlView.render();
    }

    window.addEventListener('message', function(event) {
        if (!event.data || event.data.type !== 'updateData' ||
            event.data.value !== 'swiffle-translate-ready' ||
            !Array.isArray(event.data.categories)) {
            return;
        }
        var options = {};
        event.data.categories.forEach(function(cat) {
            if (cat && cat.value !== undefined) options[cat.value] = cat.label;
        });
        latestCategories = options;
        applyToOpenPanel();
    });

    // Covers the case where the handshake already arrived (e.g. from a
    // widget edited earlier in this same session) before this particular
    // panel was opened.
    elementor.hooks.addAction('panel/open_editor/widget/swiffle_grid', applyToOpenPanel);
})();

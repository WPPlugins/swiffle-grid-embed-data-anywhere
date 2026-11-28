/*
 * Swiffle Grid setup bar.
 *
 * Adds a settings panel above every <swiffle-grid data-setup-bar> of the page, so that someone who received an
 * embed code can tune the grid on their own page (layout, cards, colors...) and copy the resulting embed code.
 * Nothing is saved anywhere: the panel only rewrites the grid's "datak" attribute (base64 JSON settings) and
 * recreates the grid, in this browser.
 *
 * - Loaded once per page, however many times the embed code is pasted (guarded by the custom element registry).
 * - The data source (address, type, category, site) is never editable here.
 * - Labels are the block editor's own English labels, translated with the grid's translation table
 *   (window.SWIFFLE_INTL, filled by the grid in its block language) when it is available.
 * - Other scripts can add settings: push a function to window.SwiffleSetupBarExt, it receives the API object
 *   ({ addGroup, addFields }) once this file is loaded.
 */
(function () {
    'use strict';
    if (window.customElements && window.customElements.get('swiffle-setup-bar')) return;

    // ── datak encoding (base64 of UTF-8 JSON, same as the editor) ────────────────────────────────────────────
    function decodeDatak(s) {
        try {
            var bin = atob(s);
            var bytes = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            return JSON.parse(new TextDecoder().decode(bytes));
        } catch (e) {
            return null;
        }
    }
    function encodeDatak(o) {
        var bytes = new TextEncoder().encode(JSON.stringify(o));
        var bin = '';
        for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin);
    }

    // ── translation ─────────────────────────────────────────────────────────────────────────────────────────
    function intlTable(grid) {
        var w = (grid && grid.swiffleTop) || window;
        return (w && w.SWIFFLE_INTL) || window.SWIFFLE_INTL || {};
    }
    function tr(grid, s) {
        var t = intlTable(grid)[s];
        return typeof t === 'string' && t !== '' ? t : s;
    }

    // ── settings schema ─────────────────────────────────────────────────────────────────────────────────────
    // A field: { k: datak key, p: phone datak key (optional), label, type, opts, min, max, unit, when(cfg) }
    // type: select | toggle | text | number | range | color.  Values are stored as strings, like the editor does.
    // Named display conditions (a field's "when"), extendable with API.extendCondition().
    function src(cfg) { return String(cfg.postssource || ''); }
    var COND = {
        posts: function (cfg) { return src(cfg).indexOf('category') !== -1; },
        postsOnly: function (cfg) { return src(cfg) === 'category'; },
        pageFilter: function (cfg) { return src(cfg).indexOf('category') !== -1; },
        hidesFlowTitle: function () { return false; },
        hasComments: function (cfg) { return src(cfg) === 'category'; },
        rss: function (cfg) { return src(cfg) === 'rss'; }
    };
    var showsFlowTitle = function (cfg) { return !COND.hidesFlowTitle(cfg); };
    // Option values a source does not support, per field key: { key: [function (cfg) -> [values]] }.
    var EXCLUDED_OPTS = {};
    function cond(name) { return function (cfg) { return !!(COND[name] && COND[name](cfg)); }; }
    var isPosts = cond('posts');
    var isPostsOnly = cond('postsOnly');
    var notPosts = function (cfg) { return !COND.posts(cfg); };

    var LAYOUTS = [['wrap', 'Wrap'], ['swipe', 'Swipe'], ['swipefull', 'Fixed swipe'], ['row', 'Row']];
    var GROUPS = [
        {
            id: 'block', title: 'Block properties', fields: [
                {
                    k: 'blocklang', label: 'Language (recommended: use the same for all blocks on same page)', type: 'select',
                    opts: [['wp', 'Default'], ['fr_FR', 'FR'], ['en_US', 'EN'], ['de_DE', 'DE'], ['es_ES', 'ES'], ['it_IT', 'IT'],
                        ['pt_PT', 'PT'], ['pt_BR', 'BR'], ['nl_NL', 'NL'], ['pl_PL', 'PL'], ['ru_RU', 'RU'], ['ja', 'JA'],
                        ['ko_KR', 'KO'], ['zh_CN', 'ZH'], ['hi_IN', 'HI'], ['ar', 'AR']]
                },
                { k: 'blockcardsperpg', p: 'blockcardsperpgp', label: 'Cards per page', type: 'number', min: 4, max: 100 },
                { k: 'blockdeflayout', p: 'blockdeflayoutp', label: 'Default block layout', type: 'select', opts: LAYOUTS },
                {
                    k: 'blockshowlayout', p: 'blockshowlayoutp', label: 'Show block layout button?', type: 'select',
                    opts: [['no', 'Do not display'], ['all', 'All options']].concat(LAYOUTS)
                },
                { k: 'filterbtnshow', label: 'Show filter button?', type: 'toggle', when: cond('pageFilter') },
                { k: 'filtertitle', label: 'Title', suffix: ' (Filter)', type: 'text', when: isPosts },
                { k: 'followpagefilter', label: 'Follow the page filter?', type: 'toggle', when: isPosts },
                { k: 'shownodataerr', label: 'Show no data error?', type: 'toggle' }
            ]
        },
        {
            id: 'content', title: 'Face of the card', sub: 'Content', fields: [
                { k: 'carddirection', p: 'carddirectionp', label: 'Direction of the front of the card', type: 'select', opts: [['row', 'Row'], ['column', 'Column']] },
                { k: 'cardimgadjustin', p: 'cardimgadjustinp', label: 'Image adjustment', type: 'select', opts: [['cover', 'Cover'], ['height100', 'Height 100%'], ['width100', 'Width 100%']] },
                { k: 'cardimgsize', p: 'cardimgsizep', label: 'Image quality', type: 'select', when: isPosts, opts: [['large', 'Max'], ['medium', 'Medium'], ['thumbnail', 'Min']] },
                { k: 'cardflowtitleshow', label: 'Show card flow title?', type: 'toggle', when: showsFlowTitle },
                { k: 'cardflowtitle', label: 'Card flow title (auto if empty)', type: 'text', when: showsFlowTitle },
                { k: 'cardtitleoverpicture', p: 'cardtitleoverpicturep', label: 'Title over the picture?', type: 'toggle' },
                { k: 'cardtitlefontsize', p: 'cardtitlefontsizep', label: 'Title font size', suffix: ' (px/vw/vh)', type: 'text' },
                { k: 'cardabstractshow', p: 'cardabstractshowp', label: 'Show card abstract?', type: 'toggle' },
                { k: 'cardabstractend', label: 'Long description ending', type: 'select', def: 'fade', opts: [['fade', 'Fade out'], ['ellipsis', 'Ellipsis'], ['none', 'None']] },
                { k: 'cardiconshow', p: 'cardiconshowp', label: 'Show swipe icon?', type: 'toggle' },
                { k: 'cardcontentonly', label: 'Card content only', type: 'toggle' }
            ]
        },
        {
            id: 'dimensions', title: 'Dimensions', fields: [
                { k: 'cardwidth', p: 'cardwidthp', label: 'Card width', suffix: ' (px/vw/vh)', type: 'text' },
                { k: 'cardwidthmax', p: 'cardwidthmaxp', label: 'Max card width', suffix: ' (px/vw/vh)', type: 'text' },
                { k: 'cardheight', p: 'cardheightp', label: 'Card height', suffix: ' (px/vw/vh)', type: 'text' },
                { k: 'cardgap', p: 'cardgapp', label: 'Card gap', type: 'text' },
                { k: 'cardradiuspxl', p: 'cardradiuspxlp', label: 'Card radius', type: 'range', min: 0, max: 300 },
                { k: 'cardimgpct', p: 'cardimgpctp', label: 'Card image percentage', type: 'range', min: 0, max: 100 },
                { k: 'cardimgradiuspxl', p: 'cardimgradiuspxlp', label: 'Card image radius', type: 'range', min: 0, max: 300 }
            ]
        },
        {
            id: 'actions', title: 'Actions', fields: [
                {
                    k: 'cardclick', p: 'cardclickp', label: 'Card front click/tap action', type: 'select',
                    opts: [['flip', 'Flip'], ['modal/80', 'Window', ' 80%'], ['modal/50', 'Window', ' 50%'], ['modal/100', 'Window', ' 100%'],
                        ['navigate', 'Navigate'], ['navigatenew', 'Navigate (new window)'], ['navigateurl', 'Navigate URL'],
                        ['navigateurlnew', 'Navigate URL (new window)'], ['none', 'No action']]
                },
                { k: 'cardnavurl', label: 'Target URL (for Navigate URL)', type: 'text', when: notPosts },
                { k: 'cardnavshow', label: 'Show navigate button?', type: 'toggle', when: notPosts }
            ]
        },
        {
            id: 'back', title: 'Back of the card', fields: [
                { k: 'cardbackstyle', label: 'Card back style', type: 'select', def: 'clean', opts: [['clean', 'Clean'], ['bare', 'Bare']] },
                { k: 'rssfulldescription', label: 'Full description', type: 'toggle', def: 'false', when: cond('rss') },
                { k: 'rssshowlinks', label: 'Show links from the feed', type: 'toggle', def: 'false', when: cond('rss') },
                { k: 'cardgallery', label: 'Gallery style', type: 'select', when: isPostsOnly, opts: [['wp', 'WordPress'], ['slidefull', 'Woo'], ['slide', 'Swiffle']] },
                { k: 'blockshowcomments', label: 'Show Comments?', type: 'toggle', when: isPosts }
            ]
        },
        {
            id: 'colors', title: 'Colors', fields: [
                { k: 'cardbgcolortitle', label: 'Card title background', type: 'color' },
                { k: 'cardftcolortitle', label: 'Card title text', type: 'color' },
                { k: 'cardbgcolor', label: 'Card background', type: 'color' },
                { k: 'cardftcolor', label: 'Card text', type: 'color' },
                { k: 'cardbgcolorback', label: 'Card back background', type: 'color', def: '', fallback: 'cardbgcolor' },
                { k: 'cardftcolorback', label: 'Card back text', type: 'color', def: '', fallback: 'cardftcolor' },
                { k: 'cardbgcolorbutton', label: 'Button background', type: 'color' },
                { k: 'cardftcolorbutton', label: 'Button text', type: 'color' },
                { k: 'cardbgcolorcomments', label: 'Comments background', type: 'color', when: cond('hasComments') }
            ]
        }
    ];

    // Never shown, never changed: where the data comes from, and internal values.
    var LOCKED = ['proxy', 'postsurl', 'postssource', 'postscategory', 'componentpath', 'blockid', 'cardid'];
    // Values with no control in the block editor either: kept as they are, not listed under "Other settings".
    var INTERNAL = ['cardsinglestyle', 'orderby'];

    // ── extension API ───────────────────────────────────────────────────────────────────────────────────────
    function groupById(id) {
        for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].id === id) return GROUPS[i];
        return null;
    }
    var API = {
        addGroup: function (group, beforeId) {
            if (!group || !group.id || groupById(group.id)) return;
            group.fields = group.fields || [];
            var at = beforeId ? GROUPS.indexOf(groupById(beforeId)) : -1;
            if (at < 0) GROUPS.push(group); else GROUPS.splice(at, 0, group);
            refreshAll();
        },
        addFields: function (groupId, fields) {
            var g = groupById(groupId);
            if (!g || !fields) return;
            g.fields = g.fields.concat(fields);
            refreshAll();
        },
        lock: function (keys) {
            (keys || []).forEach(function (k) { if (LOCKED.indexOf(k) === -1) LOCKED.push(k); });
            refreshAll();
        },
        // Option values to hide for some sources: fn(cfg) returns the values to leave out of field `key`.
        excludeOptions: function (key, fn) {
            (EXCLUDED_OPTS[key] = EXCLUDED_OPTS[key] || []).push(fn);
            refreshAll();
        },
        // Widens a named condition (posts, postsOnly, pageFilter, hidesFlowTitle, hasComments): true when the original or fn says so.
        extendCondition: function (name, fn) {
            var prev = COND[name];
            COND[name] = function (cfg) { return !!((prev && prev(cfg)) || fn(cfg)); };
            refreshAll();
        },
        condition: cond
    };
    function knownKeys() {
        var keys = {};
        GROUPS.forEach(function (g) { g.fields.forEach(function (f) { keys[f.k] = 1; if (f.p) keys[f.p] = 1; }); });
        return keys;
    }

    // ── styles (inside the bar's shadow root, so the host page cannot break them and vice versa) ────────────
    var CSS = [
        ':host{display:block;max-width:100%;margin:0 0 16px;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#1d2330}',
        '*{box-sizing:border-box}',
        '.bar{border:1px solid #d5dde7;border-radius:10px;background:#fff;overflow:hidden}',
        '.head{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:10px 12px;background:#f3f5f9;border-bottom:1px solid #d5dde7}',
        '.head .title{font-weight:700;margin-right:auto;cursor:pointer;user-select:none;background:none;border:0;font:inherit;font-weight:700;color:inherit;padding:0}',
        '.head select,.head button{font:inherit;font-size:13px}',
        '.btn{border:0;border-radius:6px;padding:7px 12px;cursor:pointer;background:#220d6b;color:#fff}',
        '.btn.light{background:#fff;color:#220d6b;border:1px solid #c9cfe0}',
        '.body{padding:4px 12px 12px}',
        '.bar.closed .body,.bar.closed .tools{display:none}',
        '.tools{display:contents}',
        'details{border-bottom:1px solid #eceff5}',
        'details:last-of-type{border-bottom:0}',
        'summary{cursor:pointer;padding:10px 0;font-weight:600}',
        '.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(230px,100%),1fr));gap:10px 18px;padding:0 0 12px}',
        '.f{display:flex;flex-direction:column;gap:4px;min-width:0}',
        '.f>span{font-size:12.5px;color:#4b5263}',
        '.f input[type=text],.f input[type=number],.f select{width:100%;padding:6px 8px;border:1px solid #c9cfe0;border-radius:6px;font:inherit;background:#fff;color:inherit}',
        '.f input[type=range]{width:100%}',
        '.row{display:flex;align-items:center;gap:8px}',
        '.row output{min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums}',
        '.f input[type=color]{width:44px;height:30px;padding:0;border:1px solid #c9cfe0;border-radius:6px;background:#fff}',
        '.f.toggle{flex-direction:row;align-items:center;justify-content:space-between}',
        '.sw{position:relative;width:38px;height:22px;flex:0 0 auto}',
        '.sw input{opacity:0;width:0;height:0;position:absolute}',
        '.sw i{position:absolute;inset:0;border-radius:22px;background:#c9cfe0;transition:background .15s;cursor:pointer}',
        '.sw i:before{content:"";position:absolute;width:16px;height:16px;left:3px;top:3px;border-radius:50%;background:#fff;transition:transform .15s}',
        '.sw input:checked+i{background:#220d6b}',
        '.sw input:checked+i:before{transform:translateX(16px)}',
        '.sw input:focus-visible+i{outline:2px solid #6c5cf2;outline-offset:2px}',
        '.sub{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#8a92a3;margin:4px 0 8px}',
        '.copybox{padding:10px 12px;border-top:1px solid #d5dde7;background:#fafbfd;display:none}',
        '.copybox.open{display:block}',
        '.copybox textarea{width:100%;height:120px;font:12px/1.4 ui-monospace,Consolas,monospace;border:1px solid #c9cfe0;border-radius:6px;padding:8px;resize:vertical}',
        '.copybox label{display:inline-flex;align-items:center;gap:6px;margin:0 12px 8px 0;font-size:13px}',
        '.note{font-size:12px;color:#5d6675;margin-top:6px}'
    ].join('\n');

    // ── the bar element ─────────────────────────────────────────────────────────────────────────────────────
    var bars = [];
    function refreshAll() { bars.forEach(function (b) { if (b.isConnected) b.build(); }); }

    class SetupBar extends HTMLElement {}

    SetupBar.prototype.attach = function (host) {
        this.host = host;                         // wrapper around the grid, recreated content on every change
        this.original = this.grid().getAttribute('datak');
        // Other data-* attributes of the grid tag are kept as they are
        var g = this.grid(), extra = '';
        for (var i = 0; i < g.attributes.length; i++) {
            var a = g.attributes[i];
            if (/^data-[a-z0-9-]+$/.test(a.name) && a.name !== 'data-setup-bar') {
                extra += ' ' + a.name + '="' + String(a.value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '"';
            }
        }
        this.backAttr = extra;
        this.cfg = decodeDatak(this.original) || {};
        this.scope = 'both';
        this.open = true;
        if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
        bars.push(this);
        this.build();
        this.watchLabels();
    };

    // The grid fills its translation table when its first answer arrives (and again after a language change):
    // relabel then, but never while someone is typing in the panel.
    SetupBar.prototype.watchLabels = function () {
        var self = this;
        [800, 2000, 4500].forEach(function (ms) { setTimeout(function () { self.relabel(); }, ms); });
    };

    SetupBar.prototype.grid = function () { return this.host.querySelector('swiffle-grid'); };
    SetupBar.prototype.t = function (s) { return tr(this.grid(), s); };

    SetupBar.prototype.keyFor = function (f) {
        return f.p && this.scope === 'phone' ? f.p : f.k;
    };

    SetupBar.prototype.setValue = function (f, v) {
        if (f.p && this.scope !== 'phone') this.cfg[f.k] = v;
        if (f.p && this.scope !== 'desktop') this.cfg[f.p] = v;
        if (!f.p) this.cfg[f.k] = v;
        this.scheduleApply(f.type === 'text' || f.type === 'number' || f.type === 'range' ? 450 : 0);
    };

    SetupBar.prototype.scheduleApply = function (delay) {
        var self = this;
        clearTimeout(this._timer);
        this._timer = setTimeout(function () { self.apply(); }, delay);
    };

    // The grid reads its settings when it is created: replace it with a new one carrying the new settings.
    SetupBar.prototype.apply = function (datak) {
        var d = datak || encodeDatak(this.cfg);
        this.host.innerHTML = '<swiffle-grid data-setup-bar' + (this.backAttr || '') + ' datak="' + d + '"></swiffle-grid>';
        this.watchLabels();
        this.updateCode();
    };

    SetupBar.prototype.relabel = function () {
        var table = intlTable(this.grid());
        var sig = Object.keys(table).length + '|' + (table['Card width'] || '') + '|' + (table['Colors'] || '');
        if (sig === this._labelSig) return;
        if (this.shadowRoot && this.shadowRoot.activeElement) {
            var self = this;
            setTimeout(function () { self.relabel(); }, 1500);
            return;
        }
        this._labelSig = sig;
        this.build();   // keeps the open groups
    };

    SetupBar.prototype.reset = function () {
        this.cfg = decodeDatak(this.original) || {};
        this.apply(this.original);
        this.build();
    };

    SetupBar.prototype.build = function () {
        var root = this.shadowRoot;
        if (!root || !this.host) return;
        var self = this;
        var table = intlTable(this.grid());
        this._labelSig = Object.keys(table).length + '|' + (table['Card width'] || '') + '|' + (table['Colors'] || '');
        var openGroups = {};
        root.querySelectorAll('details[open]').forEach(function (d) { openGroups[d.dataset.id] = 1; });
        var firstBuild = !root.querySelector('.bar');
        var copyOpen = !!root.querySelector('.copybox.open');
        var keepBar = root.querySelector('#keepbar') ? root.querySelector('#keepbar').checked : true;
        root.innerHTML = '';

        var style = document.createElement('style');
        style.textContent = CSS;
        root.appendChild(style);

        var bar = el('div', 'bar' + (this.open ? '' : ' closed'));
        var head = el('div', 'head');
        var title = el('button', 'title');
        title.type = 'button';
        title.textContent = '⚙ ' + this.t('Grid settings') + (this.open ? ' ▴' : ' ▾');
        title.setAttribute('aria-expanded', this.open ? 'true' : 'false');
        title.addEventListener('click', function () { self.open = !self.open; self.build(); });
        head.appendChild(title);

        var tools = el('span', 'tools');
        var scope = document.createElement('select');
        scope.setAttribute('aria-label', this.t('Apply to'));
        [['both', 'Desktop & phone'], ['desktop', 'Desktop only'], ['phone', 'Phone only']].forEach(function (o) {
            var opt = document.createElement('option');
            opt.value = o[0];
            opt.textContent = self.t(o[1]);
            if (self.scope === o[0]) opt.selected = true;
            scope.appendChild(opt);
        });
        scope.addEventListener('change', function () { self.scope = scope.value; self.build(); });
        tools.appendChild(scope);

        var reset = el('button', 'btn light');
        reset.type = 'button';
        reset.textContent = this.t('Reset');
        reset.addEventListener('click', function () { self.reset(); });
        tools.appendChild(reset);

        var copy = el('button', 'btn');
        copy.type = 'button';
        copy.textContent = this.t('Copy this embed code');
        copy.addEventListener('click', function () {
            var box = root.querySelector('.copybox');
            box.classList.add('open');
            self.updateCode();
            var ta = root.querySelector('textarea');
            self.copyText(ta.value, copy);
        });
        tools.appendChild(copy);
        head.appendChild(tools);
        bar.appendChild(head);

        var body = el('div', 'body');
        var known = knownKeys();
        GROUPS.forEach(function (g, gi) {
            var fields = g.fields.filter(function (f) {
                return LOCKED.indexOf(f.k) === -1 && (!f.when || f.when(self.cfg)) && (f.k in self.cfg || (f.p && f.p in self.cfg) || f.always || 'def' in f);
            });
            if (!fields.length) return;
            var det = document.createElement('details');
            det.dataset.id = g.id;
            if (openGroups[g.id] || (firstBuild && gi === 0)) det.open = true;
            var sum = document.createElement('summary');
            sum.textContent = self.t(g.title);
            det.appendChild(sum);
            if (g.sub) { var sub = el('div', 'sub'); sub.textContent = self.t(g.sub); det.appendChild(sub); }
            var grid = el('div', 'grid');
            fields.forEach(function (f) { grid.appendChild(self.field(f)); });
            det.appendChild(grid);
            body.appendChild(det);
        });

        // Any setting this panel does not describe yet stays editable as plain text, so nothing is out of reach.
        var others = Object.keys(this.cfg).filter(function (k) { return !known[k] && LOCKED.indexOf(k) === -1 && INTERNAL.indexOf(k) === -1; });
        if (others.length) {
            var det2 = document.createElement('details');
            det2.dataset.id = '_other';
            if (openGroups._other) det2.open = true;
            var sum2 = document.createElement('summary');
            sum2.textContent = this.t('Other settings');
            det2.appendChild(sum2);
            var grid2 = el('div', 'grid');
            others.forEach(function (k) {
                var v = String(self.cfg[k]);
                var type = v === 'true' || v === 'false' ? 'toggle' : (/^#[0-9a-f]{6}$/i.test(v) ? 'color' : 'text');
                grid2.appendChild(self.field({ k: k, label: k, type: type, raw: true }));
            });
            det2.appendChild(grid2);
            body.appendChild(det2);
        }
        bar.appendChild(body);

        var box = el('div', 'copybox' + (copyOpen ? ' open' : ''));
        var lab = document.createElement('label');
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.id = 'keepbar';
        cb.checked = keepBar;
        cb.addEventListener('change', function () { self.updateCode(); });
        lab.appendChild(cb);
        lab.appendChild(document.createTextNode(this.t('With setup bar')));
        box.appendChild(lab);
        var ta = document.createElement('textarea');
        ta.readOnly = true;
        ta.setAttribute('aria-label', this.t('Embed code'));
        box.appendChild(ta);
        var note = el('div', 'note');
        note.textContent = this.t('Paste this code in any HTML page. The script lines are needed only once per page.');
        box.appendChild(note);
        bar.appendChild(box);

        root.appendChild(bar);
        this.updateCode();
    };

    SetupBar.prototype.field = function (f) {
        var self = this;
        var key = this.keyFor(f);
        // A field with a default (def) is also shown for an embed code made before that setting existed.
        var val = key in this.cfg ? String(this.cfg[key]) : ('def' in f ? String(f.def) : '');
        var label = f.raw ? f.label : this.t(f.label) + (f.suffix || '');
        var wrap = el('label', 'f' + (f.type === 'toggle' ? ' toggle' : ''));
        var span = document.createElement('span');
        span.textContent = label;
        wrap.appendChild(span);
        var input;

        if (f.type === 'select') {
            input = document.createElement('select');
            var found = false;
            var excluded = [];
            (EXCLUDED_OPTS[f.k] || []).forEach(function (fn) { excluded = excluded.concat(fn(self.cfg) || []); });
            f.opts.filter(function (o) { return excluded.indexOf(o[0]) === -1; }).forEach(function (o) {
                var opt = document.createElement('option');
                opt.value = o[0];
                opt.textContent = self.t(o[1]) + (o[2] || '');
                if (o[0] === val) { opt.selected = true; found = true; }
                input.appendChild(opt);
            });
            if (!found && val !== '') {
                var cur = document.createElement('option');
                cur.value = val; cur.textContent = val; cur.selected = true;
                input.appendChild(cur);
            }
            input.addEventListener('change', function () { self.setValue(f, input.value); });
            wrap.appendChild(input);
        } else if (f.type === 'toggle') {
            var sw = el('span', 'sw');
            input = document.createElement('input');
            input.type = 'checkbox';
            input.checked = val === 'true';
            input.addEventListener('change', function () { self.setValue(f, input.checked ? 'true' : 'false'); });
            sw.appendChild(input);
            sw.appendChild(document.createElement('i'));
            wrap.appendChild(sw);
        } else if (f.type === 'range') {
            var row = el('span', 'row');
            input = document.createElement('input');
            input.type = 'range';
            input.min = f.min; input.max = f.max; input.step = f.step || 1;
            input.value = parseInt(val, 10) || 0;
            var out = document.createElement('output');
            out.textContent = input.value;
            input.addEventListener('input', function () { out.textContent = input.value; self.setValue(f, String(input.value)); });
            row.appendChild(input);
            row.appendChild(out);
            wrap.appendChild(row);
        } else if (f.type === 'color' && (/^#[0-9a-f]{6}$/i.test(val) || val === '')) {
            // Empty = no color of its own (e.g. same as the card): the picker starts from the fallback color.
            var fb = f.fallback && /^#[0-9a-f]{6}$/i.test(String(this.cfg[f.fallback] || '')) ? String(this.cfg[f.fallback]) : '#ffffff';
            var row2 = el('span', 'row');
            input = document.createElement('input');
            input.type = 'color';
            input.value = val || fb;
            var txt = document.createElement('input');
            txt.type = 'text';
            txt.value = val;
            if (!val) txt.placeholder = fb;
            input.addEventListener('input', function () { txt.value = input.value; self.setValue(f, input.value); });
            txt.addEventListener('input', function () {
                if (/^#[0-9a-f]{6}$/i.test(txt.value)) input.value = txt.value;
                self.setValue(f, txt.value);
            });
            row2.appendChild(input);
            row2.appendChild(txt);
            wrap.appendChild(row2);
        } else {
            input = document.createElement('input');
            input.type = f.type === 'number' ? 'number' : 'text';
            if (f.min !== undefined) input.min = f.min;
            if (f.max !== undefined) input.max = f.max;
            input.value = val;
            input.addEventListener('input', function () { self.setValue(f, input.value); });
            wrap.appendChild(input);
        }
        return wrap;
    };

    // Embed code for the current settings: the script tags already on this page, then the grid.
    SetupBar.prototype.updateCode = function () {
        var root = this.shadowRoot;
        var ta = root && root.querySelector('textarea');
        if (!ta) return;
        var keep = root.querySelector('#keepbar') && root.querySelector('#keepbar').checked;
        var lines = [];
        var loader = document.querySelector('script[src*="swiffle_embed_loader.js"]');
        if (loader) lines.push(cleanTag(loader));
        lines.push('<swiffle-grid ' + (keep ? 'data-setup-bar ' : '') + (this.backAttr ? this.backAttr.slice(1) + ' ' : '') + 'datak="' + encodeDatak(this.cfg) + '"></swiffle-grid>');
        if (keep) {
            document.querySelectorAll('script[data-swiffle-setup-bar]').forEach(function (s) { lines.push(cleanTag(s)); });
        }
        ta.value = lines.join('\n');
    };

    SetupBar.prototype.copyText = function (text, button) {
        var self = this;
        var done = function () {
            var old = button.textContent;
            button.textContent = self.t('Copied');
            setTimeout(function () { button.textContent = old; }, 1500);
        };
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(done, function () { self.selectCode(); });
        } else {
            this.selectCode();
        }
    };
    SetupBar.prototype.selectCode = function () {
        var ta = this.shadowRoot.querySelector('textarea');
        ta.focus();
        ta.select();
    };

    function cleanTag(script) {
        var attrs = [];
        for (var i = 0; i < script.attributes.length; i++) {
            var a = script.attributes[i];
            attrs.push(a.value === '' ? a.name : a.name + '="' + a.value.replace(/"/g, '&quot;') + '"');
        }
        return '<script ' + attrs.join(' ') + '></' + 'script>';
    }

    function el(tag, cls) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        return e;
    }

    customElements.define('swiffle-setup-bar', SetupBar);

    // ── layout: settings beside the grid when there is room (sticky, so they stay in view while the grid
    // reloads or scrolls), above it on a phone or in a narrow column ─────────────────────────────────────────
    var LAYOUT_CSS = [
        '.swiffle-setup-wrap{container-type:inline-size;width:100%}',
        '.swiffle-setup-layout>swiffle-setup-bar{margin:0 0 16px}',
        '@container (min-width:900px){',
        '.swiffle-setup-layout{display:flex;gap:20px;align-items:flex-start}',
        '.swiffle-setup-layout>.swiffle-setup-host{flex:1 1 0;min-width:0}',
        '.swiffle-setup-layout>swiffle-setup-bar{order:2;flex:0 0 340px;margin:0;position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto}',
        '}'
    ].join('\n');
    function layoutCss() {
        if (document.getElementById('swiffle-setup-layout-css')) return;
        var s = document.createElement('style');
        s.id = 'swiffle-setup-layout-css';
        s.textContent = LAYOUT_CSS;
        document.head.appendChild(s);
    }

    // ── wiring: one bar for each <swiffle-grid data-setup-bar> ─────────────────────────────────────────────
    function setup(grid) {
        if (grid.closest('.swiffle-setup-host')) return;
        layoutCss();
        var wrap = el('div', 'swiffle-setup-wrap');
        var layout = el('div', 'swiffle-setup-layout');
        var host = el('div', 'swiffle-setup-host');
        var bar = document.createElement('swiffle-setup-bar');
        grid.parentNode.insertBefore(wrap, grid);
        wrap.appendChild(layout);
        layout.appendChild(bar);                  // first in the page order: above the grid when stacked
        layout.appendChild(host);
        if (grid.shadowRoot) {
            // Already started: its requests go through iframes in its shadow root, and a moved iframe is reloaded
            // by the browser, so the replies would be lost. Start a fresh grid in place instead of moving this one.
            host.innerHTML = grid.outerHTML;
            grid.remove();
        } else {
            host.appendChild(grid);
        }
        bar.attach(host);
    }
    function scan() {
        document.querySelectorAll('swiffle-grid[data-setup-bar]').forEach(setup);
    }

    // Extensions queued before this file was loaded, then any pushed later.
    var queued = window.SwiffleSetupBarExt || [];
    window.SwiffleSetupBarExt = { push: function (fn) { try { fn(API); } catch (e) { /* an extension never breaks the bar */ } } };
    queued.forEach(function (fn) { window.SwiffleSetupBarExt.push(fn); });

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan);
    else scan();
})();

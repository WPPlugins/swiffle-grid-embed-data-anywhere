/*
 * Swiffle Grid admin: list of the URLs allowed to embed.
 * One compact line per site, a filter, and each site saved on its own
 * (admin-ajax, actions swiffle_sites_save / swiffle_sites_remove).
 * Data comes from the inline SwiffleAdmSites object (swiffle_admin.php).
 */
document.addEventListener('DOMContentLoaded', function () {
    var cfg = window.SwiffleAdmSites;
    var box = document.getElementById('swiffle-allowed-sites');
    var list = document.getElementById('swiffle-sites-list');
    var filter = document.getElementById('swiffle-sites-filter');
    var addBtn = document.getElementById('swiffle-sites-add');
    var countEl = document.getElementById('swiffle-sites-count');
    var msgEl = document.getElementById('swiffle-sites-msg');
    if (!cfg || !box || !list || !filter || !addBtn || !countEl || !msgEl) return;

    var t = cfg.i18n || {};
    var letters = cfg.letters || {};
    var sites = Array.isArray(cfg.sites) ? cfg.sites : [];
    var editing = null;   // url of the site being edited, '' for a new one, null for none
    var busy = false;
    var msgTimer = null;
    var STORE_KEY = 'swiffleAdmSitesOpen';

    // ── Open / closed state (closed by default) ──────────────────
    function storeGet() { try { return window.localStorage.getItem(STORE_KEY); } catch (e) { return null; } }
    function storeSet(v) { try { window.localStorage.setItem(STORE_KEY, v); } catch (e) { /* private window */ } }
    if (sites.length === 0 || window.location.hash === '#swiffle-allowed-sites' || storeGet() === '1') {
        box.open = true;
    }
    box.addEventListener('toggle', function () { storeSet(box.open ? '1' : '0'); });

    // ── Helpers ──────────────────────────────────────────────────
    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    }
    function norm(u) { return String(u || '').replace(/\/+$/, '').toLowerCase(); }
    function message(text, isError) {
        msgEl.textContent = text || '';
        msgEl.classList.toggle('is-error', !!isError);
        clearTimeout(msgTimer);
        if (text && !isError) msgTimer = setTimeout(function () { msgEl.textContent = ''; }, 4000);
    }
    function updateTitle() {
        var summary = box.querySelector('summary');
        if (summary && t.title) summary.textContent = t.title.replace('%d', sites.length);
    }
    function post(action, fields) {
        var body = new FormData();
        body.append('action', action);
        body.append('nonce', cfg.nonce);
        Object.keys(fields).forEach(function (k) {
            var v = fields[k];
            if (Array.isArray(v)) v.forEach(function (x) { body.append(k + '[]', x); });
            else body.append(k, v);
        });
        return fetch(cfg.ajaxUrl, { method: 'POST', credentials: 'same-origin', body: body })
            .then(function (r) { return r.json(); });
    }

    // ── Rendering ────────────────────────────────────────────────
    function badges(scope) {
        var wrap = el('span', 'swiffle-site-badges');
        var shown = 0;
        String(scope || '').split('').forEach(function (l) {
            if (!letters[l]) return;
            var b = el('span', 'swiffle-site-badge', l);
            b.title = letters[l];
            wrap.appendChild(b);
            shown++;
        });
        if (!shown) wrap.appendChild(el('span', 'swiffle-site-none', t.noSource));
        return wrap;
    }

    function starWarning(url) {
        var w = el('p', 'swiffle-site-star', t.star);
        w.hidden = String(url).indexOf('*') === -1;
        return w;
    }

    function viewRow(site) {
        var row = el('div', 'swiffle-site-row');
        var line = el('div', 'swiffle-site-line');
        line.appendChild(el('span', 'swiffle-site-url', site.url));
        line.appendChild(badges(site.scope));
        var edit = el('button', 'button button-small', t.edit);
        edit.type = 'button';
        edit.addEventListener('click', function () { editing = site.url; message(''); render(); focusEditor(); });
        var del = el('button', 'button button-small swiffle-site-remove', t.remove);
        del.type = 'button';
        del.addEventListener('click', function () { removeSite(site.url); });
        var actions = el('span', 'swiffle-site-actions');
        actions.appendChild(edit);
        actions.appendChild(del);
        line.appendChild(actions);
        row.appendChild(line);
        if (site.url.indexOf('*') !== -1) row.appendChild(starWarning(site.url));
        return row;
    }

    function editRow(site) {
        var row = el('div', 'swiffle-site-row is-editing');
        var input = el('input', 'swiffle-site-input');
        // Plain text, not type="url": a half-typed address must never block
        // the "Save Changes" button of the surrounding settings form.
        input.type = 'text';
        input.inputMode = 'url';
        input.spellcheck = false;
        input.placeholder = 'https://...';
        input.value = site ? site.url : '';
        input.setAttribute('aria-label', 'URL');
        row.appendChild(input);
        var warn = starWarning(input.value);
        input.addEventListener('input', function () { warn.hidden = input.value.indexOf('*') === -1; });

        var fs = el('fieldset', 'swiffle-site-sources');
        fs.appendChild(el('legend', '', t.sources));
        var boxes = [];
        Object.keys(letters).forEach(function (l) {
            var lab = el('label', 'swiffle-site-source');
            var cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.value = l;
            cb.checked = !!site && String(site.scope || '').indexOf(l) !== -1;
            boxes.push(cb);
            lab.appendChild(cb);
            lab.appendChild(document.createTextNode(' ' + letters[l]));
            fs.appendChild(lab);
        });
        fs.appendChild(el('p', 'description', t.sourcesTip));
        row.appendChild(fs);
        row.appendChild(warn);

        var save = el('button', 'button button-primary button-small', t.save);
        save.type = 'button';
        var cancel = el('button', 'button button-small', t.cancel);
        cancel.type = 'button';
        var actions = el('div', 'swiffle-site-edit-actions');
        actions.appendChild(save);
        actions.appendChild(cancel);
        row.appendChild(actions);

        function doSave() {
            // Letters of a plugin not active right now are kept as they are.
            var kept = String(site ? site.scope || '' : '').split('').filter(function (l) { return l && !letters[l]; });
            var scope = kept.concat(boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }));
            saveSite(input.value.trim(), site ? site.url : '', scope);
        }
        save.addEventListener('click', doSave);
        cancel.addEventListener('click', function () { editing = null; message(''); render(); });
        input.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') { e.preventDefault(); doSave(); }
            if (e.key === 'Escape') { e.preventDefault(); editing = null; render(); }
        });
        return row;
    }

    function focusEditor() {
        var input = list.querySelector('.is-editing .swiffle-site-input');
        if (input) {
            input.focus();
            if (input.scrollIntoView) input.scrollIntoView({ block: 'nearest' });
        }
    }

    function render() {
        list.textContent = '';
        var q = filter.value.trim().toLowerCase();
        if (editing === '') list.appendChild(editRow(null));
        var shown = 0;
        sites.forEach(function (site) {
            var isEdited = editing !== null && editing !== '' && norm(editing) === norm(site.url);
            if (!isEdited && q && site.url.toLowerCase().indexOf(q) === -1) return;
            list.appendChild(isEdited ? editRow(site) : viewRow(site));
            shown++;
        });
        if (editing !== '') {
            if (!sites.length) list.appendChild(el('p', 'swiffle-sites-empty', t.empty));
            else if (!shown) list.appendChild(el('p', 'swiffle-sites-empty', t.noMatch));
        }
        countEl.textContent = q && sites.length
            ? (t.shown || '').replace('%1$d', shown).replace('%2$d', sites.length)
            : '';
        updateTitle();
    }

    // ── Saving ───────────────────────────────────────────────────
    function saveSite(url, original, scope) {
        if (busy) return;
        if (!/^https?:\/\/[^\/\s]+/i.test(url)) { message(t.invalid, true); return; }
        busy = true;
        post('swiffle_sites_save', { url: url, original: original, scope: scope })
            .then(function (res) {
                if (res && res.success) {
                    sites = res.data.sites;
                    editing = null;
                    render();
                    message(t.saved);
                    return;
                }
                var code = res && res.data && res.data.code;
                if (code === 'exists') {
                    // Open the site already in the list instead of a duplicate.
                    filter.value = '';
                    editing = res.data.url;
                    render();
                    focusEditor();
                    message(t.exists, true);
                } else if (code === 'invalid') {
                    message(t.invalid, true);
                } else {
                    message(t.failed, true);
                }
            })
            .catch(function () { message(t.failed, true); })
            .then(function () { busy = false; });
    }

    function removeSite(url) {
        if (busy || !window.confirm(t.confirmDel + '\n' + url)) return;
        busy = true;
        post('swiffle_sites_remove', { url: url })
            .then(function (res) {
                if (res && res.success) {
                    sites = res.data.sites;
                    if (editing !== null && norm(editing) === norm(url)) editing = null;
                    render();
                    message(t.removed);
                } else {
                    message(t.failed, true);
                }
            })
            .catch(function () { message(t.failed, true); })
            .then(function () { busy = false; });
    }

    // ── Events ───────────────────────────────────────────────────
    addBtn.addEventListener('click', function () {
        box.open = true;
        editing = '';
        message('');
        render();
        focusEditor();
    });
    filter.addEventListener('input', render);
    // The list sits inside the settings form: Enter in the filter must not
    // submit it.
    filter.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });

    render();
});

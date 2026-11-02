/**
 * Optional deactivation feedback dialog (Plugins screen only).
 * See includes/deactivation-feedback.php: nothing is sent unless the user
 * clicks "Submit & deactivate"; "Skip & deactivate" always deactivates.
 */
(function () {
    'use strict';
    var cfg = window.swiffleFeedback;
    if (!cfg) { return; }

    var row = document.querySelector('tr[data-plugin="' + cfg.plugin + '"]');
    var link = row && row.querySelector('.deactivate a');
    if (!link) { return; }

    var t = cfg.i18n;

    function el(tag, attrs, text) {
        var n = document.createElement(tag);
        if (attrs) { Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); }); }
        if (text) { n.textContent = text; }
        return n;
    }

    var style = el('style');
    style.textContent =
        '.swf-fb-back{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px}' +
        '.swf-fb{background:#fff;max-width:520px;width:100%;border-radius:8px;padding:22px 24px;box-shadow:0 10px 40px rgba(0,0,0,.3);font-size:14px}' +
        '.swf-fb h2{margin:0 0 6px;font-size:18px}.swf-fb .swf-fb-intro{margin:0 0 14px;color:#50575e}' +
        '.swf-fb label.swf-fb-r{display:block;margin:6px 0;cursor:pointer}.swf-fb textarea{width:100%;min-height:64px;margin-top:10px}' +
        '.swf-fb .swf-fb-privacy{font-size:12px;color:#646970;margin:10px 0 16px}' +
        '.swf-fb .swf-fb-msg{color:#b32d2e;font-size:13px;min-height:18px;margin:0 0 8px}' +
        '.swf-fb .swf-fb-btns{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}';
    document.head.appendChild(style);

    function open(e) {
        e.preventDefault();
        var target = link.href;

        var back = el('div', { 'class': 'swf-fb-back', role: 'dialog', 'aria-modal': 'true' });
        var box = el('div', { 'class': 'swf-fb' });
        box.appendChild(el('h2', null, t.title));
        box.appendChild(el('p', { 'class': 'swf-fb-intro' }, t.intro));

        Object.keys(cfg.reasons).forEach(function (key) {
            var lab = el('label', { 'class': 'swf-fb-r' });
            var radio = el('input', { type: 'radio', name: 'swf_fb_reason', value: key });
            lab.appendChild(radio);
            lab.appendChild(document.createTextNode(' ' + cfg.reasons[key]));
            box.appendChild(lab);
        });

        var comment = el('textarea', { maxlength: '500', placeholder: t.comment, 'aria-label': t.comment });
        box.appendChild(comment);
        box.appendChild(el('p', { 'class': 'swf-fb-privacy' }, t.privacy));
        var msg = el('p', { 'class': 'swf-fb-msg', 'aria-live': 'polite' });
        box.appendChild(msg);

        var btns = el('div', { 'class': 'swf-fb-btns' });
        var cancel = el('button', { type: 'button', 'class': 'button' }, t.cancel);
        var skip = el('button', { type: 'button', 'class': 'button' }, t.skip);
        var submit = el('button', { type: 'button', 'class': 'button button-primary' }, t.submit);
        btns.appendChild(cancel); btns.appendChild(skip); btns.appendChild(submit);
        box.appendChild(btns);
        back.appendChild(box);
        document.body.appendChild(back);

        function close() { document.removeEventListener('keydown', onKey); back.remove(); }
        function go() { window.location.href = target; }
        function onKey(ev) { if (ev.key === 'Escape') { close(); } }
        document.addEventListener('keydown', onKey);

        cancel.addEventListener('click', close);
        back.addEventListener('click', function (ev) { if (ev.target === back) { close(); } });
        skip.addEventListener('click', go);
        submit.addEventListener('click', function () {
            var picked = box.querySelector('input[name="swf_fb_reason"]:checked');
            if (!picked) { msg.textContent = t.pickReason; return; }
            submit.disabled = skip.disabled = true;
            var body = new URLSearchParams();
            body.append('action', 'swiffle_deactivation_feedback');
            body.append('nonce', cfg.nonce);
            body.append('reason', picked.value);
            body.append('comment', comment.value);
            // Never hold the deactivation hostage: go on after the reply or 3 s at most.
            var done = false;
            function finish() { if (!done) { done = true; go(); } }
            setTimeout(finish, 3000);
            fetch(cfg.ajaxUrl, { method: 'POST', credentials: 'same-origin', body: body })
                .then(finish, finish);
        });
        skip.focus();
    }

    link.addEventListener('click', open);
})();

/*
 * Swiffle Grid: color swatches on the WooCommerce product page.
 *
 * Each swatch group sits next to the original variation <select>, which stays
 * in the page (visually hidden). A click sets the select's value and fires a
 * "change" event, so WooCommerce's own variation script does the rest (price,
 * image, stock, "Clear" link). The buttons only mirror the select: when
 * WooCommerce removes or disables an option, the matching swatch is hidden or
 * greyed out.
 */
(function () {
    'use strict';

    function bind(wrap) {
        if (wrap.dataset.swiffleReady) {
            return;
        }
        wrap.dataset.swiffleReady = '1';

        var select = wrap.querySelector('select');
        var buttons = wrap.querySelectorAll('.swiffle-swatch');
        var nameBox = wrap.querySelector('.swiffle-swatches-name');
        if (!select || !buttons.length) {
            return;
        }

        function optionFor(value) {
            for (var i = 0; i < select.options.length; i++) {
                if (select.options[i].value === value) {
                    return select.options[i];
                }
            }
            return null;
        }

        function refresh() {
            var current = select.value;
            var currentName = '';
            buttons.forEach(function (b) {
                var opt = optionFor(b.dataset.value);
                var on = current !== '' && b.dataset.value === current;
                b.hidden = !opt;
                b.disabled = !opt || opt.disabled;
                b.setAttribute('aria-pressed', on ? 'true' : 'false');
                if (on) {
                    currentName = b.getAttribute('aria-label') || b.textContent;
                }
            });
            if (nameBox) {
                nameBox.textContent = currentName;
            }
        }

        function setValue(value) {
            select.value = value;
            // WooCommerce listens through jQuery. One event only, otherwise
            // its variation lookup would run twice.
            if (window.jQuery) {
                window.jQuery(select).trigger('change');
            } else {
                select.dispatchEvent(new Event('change', { bubbles: true }));
            }
            refresh();
        }

        buttons.forEach(function (b) {
            b.addEventListener('click', function () {
                if (b.disabled) {
                    return;
                }
                setValue(select.value === b.dataset.value ? '' : b.dataset.value);
            });
        });

        select.addEventListener('change', refresh);
        new MutationObserver(refresh).observe(select, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['disabled']
        });

        // "Clear" link and WooCommerce's own updates.
        if (window.jQuery) {
            var form = window.jQuery(select).closest('form');
            form.on('reset_data woocommerce_update_variation_values', refresh);
        }

        refresh();
    }

    function init(root) {
        (root || document).querySelectorAll('.swiffle-swatches-wrap').forEach(bind);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { init(); });
    } else {
        init();
    }

    // Quick-view popups and AJAX-loaded product forms.
    if (window.jQuery) {
        window.jQuery(document.body).on('wc_variation_form', function (e) {
            init(e.target);
        });
    }
})();

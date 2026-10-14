(function () {
    if (window.__SWIFFLE_EMBED_LOADED__) return;
    window.__SWIFFLE_EMBED_LOADED__ = true;

    var d = document.currentScript.dataset;
    window.SWIFFLE_CACHE_VERSION = d.cacheVersion;

    var s = document.createElement("script");
    s.src = d.src;
    s.async = true;
    document.head.appendChild(s);
})();

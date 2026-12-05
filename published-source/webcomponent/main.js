const _SWIFFLE_SELF_SCRIPT_SRC = function() {
    if (document.currentScript && document.currentScript.src) {
        return document.currentScript.src;
    }
    const s = document.querySelector('script[src*="swifflegrid.js"]');
    return s ? s.src : null;
}();

function _swiffleDeriveCssHref() {
    if (!_SWIFFLE_SELF_SCRIPT_SRC) return null;
    try {
        const u = new URL(_SWIFFLE_SELF_SCRIPT_SRC, document.baseURI);
        if (!/\/js\//.test(u.pathname)) return null;
        u.pathname = u.pathname.replace(/\/js\/[^/]+$/, "/css/swifflegrid.css");
        return u.href;
    } catch (e) {
        return null;
    }
}

function _swiffleDeriveJsBase() {
    if (!_SWIFFLE_SELF_SCRIPT_SRC) return null;
    try {
        const u = new URL(_SWIFFLE_SELF_SCRIPT_SRC, document.baseURI);
        return u.href.replace(/[^/]+$/, "");
    } catch (e) {
        return null;
    }
}

class MyComponent extends HTMLElement {
    constructor() {
        super();
        this.ID = "Fe" + btoa(Date.now().toString() + Math.random().toString(36).substring(2, 8)).replace(/=/g, "");
        this.shadow = this.attachShadow({
            mode: "open"
        });
        this.style.display = "none";
        this._isWP = typeof wp !== "undefined" && typeof wp.hooks !== "undefined";
        this.translate_ready = 0;
        this.filter = "e30=";
        this.retried = 0;
        this.isFlipping = false;
        this.param_css = document.createElement("style");
        this.docHTML = document.createElement("div");
        this.shadow.appendChild(this.param_css);
        this.shadow.appendChild(this.docHTML);
        this.cssLoaded = false;
        this._isSafariIOS = /iP(ad|hone|od)/.test(navigator.userAgent) && navigator.vendor === "Apple Computer, Inc." && !/CriOS/.test(navigator.userAgent) && !/FxiOS/.test(navigator.userAgent);
        this.isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
        this.swiffle_isIOSDangerous = this.isTouchDevice;
        const _initWidth = this.ownerDocument ? this.ownerDocument.defaultView.innerWidth || this.ownerDocument.documentElement.clientWidth : window.innerWidth || document.documentElement.clientWidth;
        this.swiffle_isPhoneSize = this.isTouchDevice ? _initWidth < 900 : _initWidth < 500;
        this._swiffleBootTime = Date.now();
        this._swiffleLastWidth = window.innerWidth || document.documentElement.clientWidth;
        this.currentIndex = 0;
        this.cards = [];
        this.swiffle_refreshCards = () => {
            const container = this.shadowRoot.querySelector(".swiffle-card-container");
            if (!container) return;
            this.cards = [ ...container.querySelectorAll(".swiffle-card") ].filter(card => {
                if (card.classList.contains("swiffle-card-ghost")) return false;
                if (!card.querySelector(".swiffle-card-front")) return false;
                if (card.style.display === "none") return false;
                return true;
            });
        };
        this.isInEditor = () => {
            const isElementor = document.body.classList.contains("elementor-editor-active");
            const isGutenberg = window.name === "editor-canvas";
            const isGutenbergNoIframe = document.body.classList.contains("block-editor-page");
            return isElementor || isGutenberg || isGutenbergNoIframe;
        };
        this.component_attributes = {};
        this.PG = 0;
        this.MAP = 0;
        this.have_more = false;
        this.activeLayout = "fluid";
        this.memoScroll = null;
        this.pleasewait = false;
        this.setAllParams();
        this._pendingApiCalls = [];
        this._msgHooked = false;
        this._onFilterClick = this._onFilterClick.bind(this);
        this._listeners = [];
        this._cleanupDone = false;
        this._listeners_zoom = [];
        this._movezoom = this._movezoom.bind(this);
        this._updateSizes = this._updateSizes.bind(this);
        this._zoomMouseLeave = this._zoomMouseLeave.bind(this);
        this.swiffleTop = this.getSwiffleGlobalWindow();
        if (!this._msgHooked) {
            this._msgHooked = true;
            this._message = this._message.bind(this);
            this.swiffleTop.addEventListener("message", this._message);
            this._listeners.push(() => this.swiffleTop.removeEventListener("message", this._message));
            if (this.swiffleTop !== window && window.location.origin === "null") {
                window.addEventListener("message", this._message);
                this._listeners.push(() => window.removeEventListener("message", this._message));
            }
        }
        this.loadSwiffleCss();
        this.renderScheduled = false;
        this.isRemote = (CheckFirstRemote = false) => {
            let cleanUrl = "";
            try {
                const url = new URL(top.location.href);
                cleanUrl = url.origin + url.pathname;
            } catch (e) {
                const url = new URL(window.location.href);
                cleanUrl = url.origin + url.pathname;
            }
            if (CheckFirstRemote) {
                const _authorized = this.swiffleTop._swiffle__("sx_internal");
                const _authorizedList = Array.isArray(_authorized) ? _authorized : _authorized ? [ _authorized ] : [];
                const _noSlash = u => String(u).replace(/\/+$/, "");
                const _matches = (entry, page) => {
                    if (_noSlash(entry) === _noSlash(page)) return true;
                    if (String(entry).indexOf("*") === -1) return false;
                    try {
                        const a = new URL(String(entry).replace("*", "swiffle-star"));
                        const p = new URL(page);
                        const rest = a.hostname.slice("swiffle-star".length);
                        if (!a.hostname.startsWith("swiffle-star") || !/^[-.]/.test(rest) || (rest.match(/\./g) || []).length < 2) return false;
                        const first = p.hostname.slice(0, p.hostname.length - rest.length);
                        return a.protocol === p.protocol && p.hostname.endsWith(rest) && /^[a-z0-9-]+$/.test(first) && a.port === p.port;
                    } catch (e) {
                        return false;
                    }
                };
                let _isAuthorized = _authorizedList.some(entry => _matches(entry, cleanUrl));
                if (!_isAuthorized && this.isInEditor()) {
                    try {
                        const _curHost = new URL(cleanUrl).host;
                        _isAuthorized = _authorizedList.some(entry => {
                            try {
                                return new URL(entry).host === _curHost;
                            } catch (e) {
                                return false;
                            }
                        });
                    } catch (e) {}
                }
                if (!cleanUrl.startsWith(this.component_attributes.proxy) && !_isAuthorized) {
                    return cleanUrl;
                }
            } else {
                if (!cleanUrl.startsWith(this.component_attributes.proxy)) {
                    return this.component_attributes.proxy;
                }
            }
            return null;
        };
    }
    disconnectedCallback() {
        if (this.swiffleTop) {
            this.cleanup();
        }
    }
    cleanup() {
        if (this._cleanupDone) {
            return;
        }
        this._cleanupDone = true;
        this._listeners.forEach(fn => fn());
        this._listeners = [];
        this.shadow.querySelectorAll(".woo_like_gallery_root").forEach(el => {
            if (el._galleryListeners) {
                el._galleryListeners.forEach(fn => fn());
                el._galleryListeners = [];
            }
        });
    }
    swiffleSetAttribute(k, v) {
        let json = JSON.parse(this.bxd(this.getAttribute("datak")));
        json[k] = v;
        this.setAttribute("datak", this.bx(JSON.stringify(json)));
    }
    setAllParams() {
        this.swiffle_isPhoneSize = Math.max(this.ownerDocument.documentElement.clientWidth, this.ownerDocument.defaultView.innerWidth || 0) < 500;
        if (this.ownerDocument.documentElement.querySelectorAll('[name="editor-canvas"]').length > 0) {
            const iframe = this.ownerDocument.documentElement.querySelector('[name="editor-canvas"]');
            const iframeWindow = iframe?.contentWindow;
            const iframeDocument = iframeWindow?.document;
            const iframeWidth = iframeWindow?.innerWidth || iframeDocument?.documentElement.clientWidth;
            this.swiffle_isPhoneSize = iframeWidth < 500;
        }
        this.activeLayout = "fluid";
        this.swiffle_sw_initEvt = {};
        this.memoScroll = null;
        const datak = this.getAttribute("datak");
        if (datak) {
            try {
                const a = JSON.parse(this.bxd(datak));
                if (a) {
                    this.component_attributes.cardFlowTitleShow = a["cardflowtitleshow"] || true;
                    this.component_attributes.cardTitleOverPicture = a["cardtitleoverpicture"] || true;
                    this.component_attributes.cardTitleOverPictureP = a["cardtitleoverpicturep"] || true;
                    this.component_attributes.cardTitleFontSize = a["cardtitlefontsize"] || "16px";
                    this.component_attributes.cardTitleFontSizeP = a["cardtitlefontsizep"] || "16px";
                    this.component_attributes.cardFlowTitle = a["cardflowtitle"] || "";
                    this.component_attributes.cardNavUrl = a["cardnavurl"] || "#";
                    this.component_attributes.cardDirection = a["carddirection"] || "column";
                    this.component_attributes.cardDirectionP = a["carddirectionp"] || "column";
                    this.component_attributes.cardClick = a["cardclick"] || "modal/80";
                    this.component_attributes.cardClickP = a["cardclickp"] || "flip";
                    this.component_attributes.cardAbstractShow = a["cardabstractshow"] || true;
                    this.component_attributes.cardAbstractShowP = a["cardabstractshowp"] || true;
                    this.component_attributes.blockDefLayout = a["blockdeflayout"] || "row";
                    this.component_attributes.blockDefLayoutP = a["blockdeflayoutp"] || "row";
                    this.component_attributes.blockShowLayout = a["blockshowlayout"] || "wrap";
                    this.component_attributes.blockShowLayoutP = a["blockshowlayoutp"] || "swipefull";
                    this.component_attributes.blockcardsperpg = a["blockcardsperpg"] || "20";
                    this.component_attributes.blockcardsperpgp = a["blockcardsperpgp"] || "20";
                    this.component_attributes.blockLang = a["blocklang"] || "";
                    this.component_attributes.cardNavShow = a["cardnavshow"] || true;
                    this.component_attributes.cardIconShow = a["cardiconshow"] || true;
                    this.component_attributes.cardIconShowP = a["cardiconshowp"] || true;
                    this.component_attributes.cardContentOnly = a["cardcontentonly"] || false;
                    this.component_attributes.blockShowComments = a["blockshowcomments"] === undefined ? true : a["blockshowcomments"] === true || a["blockshowcomments"] === "true";
                    this.component_attributes.postsCategory = a["postscategory"] || "";
                    this.component_attributes.postsUrl = a["postsurl"] || "https://.../...";
                    this.component_attributes.postsSource = a["postssource"] || "category";
                    this.component_attributes.cardHeight = a["cardheight"] || "400px";
                    this.component_attributes.cardWidth = a["cardwidth"] || "300px";
                    this.component_attributes.cardWidthMax = a["cardwidthmax"] || "95vw";
                    this.component_attributes.cardGap = a["cardgap"] || "10px";
                    this.component_attributes.cardHeightP = a["cardheightp"] || "400px";
                    this.component_attributes.cardWidthP = a["cardwidthp"] || "300px";
                    this.component_attributes.cardWidthMaxP = a["cardwidthmaxp"] || "95vw";
                    this.component_attributes.cardGapP = a["cardgapp"] || "10px";
                    this.component_attributes.cardSingleStyle = a["cardsinglestyle"] || "swiffle";
                    this.component_attributes.cardgallery = a["cardgallery"] || "slide";
                    this.component_attributes.cardBgColor = a["cardbgcolor"] || "#ffffff";
                    this.component_attributes.cardFtColor = a["cardftcolor"] || "#111111";
                    this.component_attributes.cardBgColorTitle = a["cardbgcolortitle"] || "#47bcd4";
                    this.component_attributes.cardFtColorTitle = a["cardftcolortitle"] || "#ffffff";
                    this.component_attributes.cardBgColorButton = a["cardbgcolorbutton"] || "#9555af";
                    this.component_attributes.cardFtColorButton = a["cardftcolorbutton"] || "#ffffff";
                    this.component_attributes.cardBgColorComments = a["cardbgcolorcomments"] || "#f3f3f3";
                    this.component_attributes.cardBackStyle = a["cardbackstyle"] === "bare" ? "bare" : "clean";
                    this.component_attributes.cardBgColorBack = this.swiffle_safe_color(a["cardbgcolorback"]);
                    this.component_attributes.cardFtColorBack = this.swiffle_safe_color(a["cardftcolorback"]);
                    this.component_attributes.cardAbstractEnd = [ "fade", "ellipsis", "none" ].includes(a["cardabstractend"]) ? a["cardabstractend"] : "fade";
                    this.component_attributes.rssFullDescription = a["rssfulldescription"] === true || a["rssfulldescription"] === "true";
                    this.component_attributes.rssShowLinks = a["rssshowlinks"] === true || a["rssshowlinks"] === "true";
                    this.component_attributes.cardRadiusPxl = a["cardradiuspxl"] || "5";
                    this.component_attributes.cardRadiusPxlP = a["cardradiuspxlp"] || "5";
                    this.component_attributes.cardImgPct = a["cardimgpct"] || "30";
                    this.component_attributes.cardImgPctP = a["cardimgpctp"] || "30";
                    this.component_attributes.cardImgRadiusPxl = a["cardimgradiuspxl"] || "0";
                    this.component_attributes.cardImgRadiusPxlP = a["cardimgradiuspxlp"] || "0";
                    this.component_attributes.cardimgadjustin = a["cardimgadjustin"] || "cover";
                    this.component_attributes.cardimgadjustinP = a["cardimgadjustinp"] || "cover";
                    this.component_attributes.cardimgsize = a["cardimgsize"] || "large";
                    this.component_attributes.cardimgsizeP = a["cardimgsizep"] || "medium";
                    this.component_attributes.orderby = a["orderby"] || "date,DESC";
                    this.component_attributes.filtertitle = a["filtertitle"] || "";
                    this.component_attributes.followpagefilter = a["followpagefilter"] || true;
                    this.component_attributes.followurlfilter = a["followurlfilter"] || true;
                    this.component_attributes.shownodataerr = a["shownodataerr"] || true;
                    this.component_attributes.filterbtnshow = a["filterbtnshow"] || true;
                    if (a["componentpath"] && a["proxy"]) {
                        this.component_attributes.componentPath = a["componentpath"] || "./";
                        this.component_attributes.proxy = a["proxy"] || "";
                    }
                } else {
                    return;
                }
            } catch (e) {
                return;
            }
        } else {
            return;
        }
        this.component_attributes.cardSource = `${this.component_attributes.postsSource}:${this.component_attributes.postsSource.includes("category") ? this.component_attributes.postsCategory : this.component_attributes.postsUrl}`;
        Object.keys(this.component_attributes).forEach(k => {
            if (this.component_attributes[k] === "true") this.component_attributes[k] = true;
            if (this.component_attributes[k] === "false") this.component_attributes[k] = false;
        });
        if (this.swiffle_isPhoneSize === true) {
            this.component_attributes.blockDefLayout = this.component_attributes.blockDefLayoutP;
            this.component_attributes.blockShowLayout = this.component_attributes.blockShowLayoutP;
            this.component_attributes.blockcardsperpg = this.component_attributes.blockcardsperpgp;
            this.component_attributes.cardWidth = this.component_attributes.cardWidthP;
            this.component_attributes.cardWidthMax = this.component_attributes.cardWidthMaxP;
            this.component_attributes.cardHeight = this.component_attributes.cardHeightP;
            this.component_attributes.cardGap = this.component_attributes.cardGapP;
            this.component_attributes.cardClick = this.component_attributes.cardClickP;
            this.component_attributes.cardAbstractShow = this.component_attributes.cardAbstractShowP;
            this.component_attributes.cardTitleOverPicture = this.component_attributes.cardTitleOverPictureP;
            this.component_attributes.cardTitleFontSize = this.component_attributes.cardTitleFontSizeP;
            this.component_attributes.cardRadiusPxl = this.component_attributes.cardRadiusPxlP;
            this.component_attributes.cardImgPct = this.component_attributes.cardImgPctP;
            this.component_attributes.cardImgRadiusPxl = this.component_attributes.cardImgRadiusPxlP;
            this.component_attributes.cardDirection = this.component_attributes.cardDirectionP;
            this.component_attributes.cardIconShow = this.component_attributes.cardIconShowP;
            this.component_attributes.cardimgadjustin = this.component_attributes.cardimgadjustinP;
            this.component_attributes.cardimgsize = this.component_attributes.cardimgsizeP;
        }
        let bbhalf = 100;
        switch (this.component_attributes.cardClick) {
          case "modal/80":
            bbhalf = 80;
            break;

          case "modal/50":
            bbhalf = 50;
            break;
        }
        this.activeLayout = this.component_attributes.blockDefLayout;
        this.param_css.innerHTML = `\n            /* Apply parameters */\n            :host{\n                --swiffle-cardHeight: ${this.component_attributes.cardHeight}!important;\n                --swiffle-cardWidth: ${this.component_attributes.cardWidth}!important;\n                --swiffle-cardWidthMax: ${this.component_attributes.cardWidthMax}!important;\n                --swiffle-cardGap: ${this.component_attributes.cardGap};\n                --swiffle-cardBgColor: ${this.component_attributes.cardBgColor};\n                --swiffle-cardFtColor: ${this.component_attributes.cardFtColor};\n                --swiffle-cardBgColorTitle: ${this.component_attributes.cardBgColorTitle};\n                --swiffle-cardFtColorTitle: ${this.component_attributes.cardFtColorTitle};\n                --swiffle-cardBgColorButton: ${this.component_attributes.cardBgColorButton};\n                --swiffle-cardFtColorButton: ${this.component_attributes.cardFtColorButton};\n                --swiffle-cardBgColorComments: ${this.component_attributes.cardBgColorComments};\n                --swiffle-cardRadiusPxl: ${this.component_attributes.cardRadiusPxl + "px"};\n                --swiffle-cardImgPct: ${this.component_attributes.cardImgPct + "%"};\n                --swiffle-cardImgRadiusPxl: ${this.component_attributes.cardImgRadiusPxl + "px"};\n                }\n            \n            /* Apply block properties Style */\n            .swiffle-card-container .swiffle-card-inner,\n            .swiffle-card-container .swiffle-card-back,\n            .swiffle-card-container .swiffle-card-front,\n            .swiffle-card-container .swipable,\n            .swiffle-card-container .swiffle-card-swipable {\n                height: var(--swiffle-cardHeight);\n                width: var(--swiffle-cardWidth);\n                max-width: var(--swiffle-cardWidthMax);\n            }\n            .swiffle-card-container .swiffle-card-front,\n            .swiffle-card-container .swiffle-card-back {\n                background-color: var(--swiffle-cardBgColor);\n                color: var(--swiffle-cardFtColor);\n            }\n            .swiffle-card-title{\n                font-size: ${this.component_attributes.cardTitleFontSize};\n            }\n            .swiffle-card-container .swiffle-card-title-back,\n            .swiffle-card-container .swiffle-card-tag {\n                color: var(--swiffle-cardFtColorTitle);\n                background-color: var(--swiffle-cardBgColorTitle);\n            }\n\n            .swiffle-card-container .swiffle-btn{\n                color: var(--swiffle-cardFtColorButton);\n                background-color: var(--swiffle-cardBgColorButton);\n            }\n\n            .swiffle-btn {\n                color: ${this.component_attributes.cardFtColorButton};\n                background-color: ${this.component_attributes.cardBgColorButton};\n            }\n            .prx{\n                /*\n                background: ${this.component_attributes.cardSingleStyle === "swiffle" ? this.component_attributes.cardBgColorButton : "transparent"};\n                color:${this.component_attributes.cardSingleStyle === "swiffle" ? this.component_attributes.cardFtColorButton : this.component_attributes.cardFtColor};\n                */\n                background: transparent;\n                color: ${this.component_attributes.cardFtColor}\n            }\n            .prx.overpic{\n                position:absolute;\n                top:calc( 15px + ${this.component_attributes.cardRadiusPxl / 10}% );\n                left: 35px;\n            }\n            .btc.overpic{\n            position:absolute;\n                top:calc( 55px + ${this.component_attributes.cardRadiusPxl / 10}% );\n                left: 5px;\n            }\n            .bkbloc.half{\n                width: ${bbhalf}%;\n            }\n\n            /* Back of the card, or the modal: its own colors when set */\n            ${this.component_attributes.cardBgColorBack ? `.swiffle-card-container .swiffle-card-back, .modal .modal-body, .modal .modal-content { background-color: ${this.component_attributes.cardBgColorBack}; }` : ""}\n            ${this.component_attributes.cardFtColorBack ? `.swiffle-card-container .swiffle-card-back, .modal .modal-content { color: ${this.component_attributes.cardFtColorBack}; }` : ""}\n\n        `;
        if (this.component_attributes.cardImgPct == 100) {
            this.param_css.innerHTML += `\n                .swiffle-u-card-body{\n                    display:none!important;\n                }\n            `;
        }
        switch (this.component_attributes.cardimgadjustin) {
          case "cover":
            this.param_css.innerHTML += `\n                    .swiffle-u-card-header img{\n                        width: 100%;\n                        height: 100%;\n                        object-fit: cover;\n                    }\n                `;
            break;

          case "height100":
            this.param_css.innerHTML += `\n                    .swiffle-u-card-header img{\n                        width: auto;\n                        height: 100%;\n                        object-fit: contain;\n                    }\n                `;
            break;

          case "width100":
            this.param_css.innerHTML += `\n                    .swiffle-u-card-header img{\n                        width: 100%;\n                        height: auto;\n                        object-fit: contain;\n                    }\n                `;
            break;
        }
    }
    swiffle_apply_page_html(HTML) {
        const container = this.docHTML.querySelector(".swiffle-card-container");
        if (!container) {
            this.docHTML.innerHTML = HTML;
            return;
        }
        const tpl = document.createElement("template");
        tpl.innerHTML = HTML;
        const newStyle = tpl.content.querySelector("style");
        const liveStyle = this.docHTML.querySelector("style");
        if (newStyle && liveStyle) {
            liveStyle.textContent = newStyle.textContent;
        }
        const newCards = tpl.content.querySelectorAll(".swiffle-card:not(.more):not(.swiffle-card-ghost)");
        const newMore = tpl.content.querySelector(".swiffle-card.more");
        if (!this._cardSlots) this._cardSlots = [];
        Array.from(container.querySelectorAll(".swiffle-card:not(.more):not(.swiffle-card-ghost)")).filter(card => !this._cardSlots.includes(card)).forEach(card => card.remove());
        const anchor = container.querySelector(".swiffle-card.more") || container.querySelector(".swiffle-filter-button");
        while (this._cardSlots.length < newCards.length) {
            const emptySlot = document.createElement("div");
            emptySlot.className = "swiffle-card";
            const inner = document.createElement("div");
            inner.className = "swiffle-card-inner";
            const front = document.createElement("div");
            front.className = "swiffle-card-front";
            const back = document.createElement("div");
            back.className = "swiffle-card-back";
            inner.appendChild(front);
            inner.appendChild(back);
            emptySlot.appendChild(inner);
            if (anchor) {
                container.insertBefore(emptySlot, anchor);
            } else {
                container.appendChild(emptySlot);
            }
            this._cardSlots.push(emptySlot);
        }
        newCards.forEach((newCard, i) => {
            const slot = this._cardSlots[i];
            const slotInner = slot.querySelector(".swiffle-card-inner");
            const newInner = newCard.querySelector(".swiffle-card-inner");
            if (!slotInner || !newInner) return;
            slotInner.innerHTML = newInner.innerHTML;
            this.swiffle_compress_card_back(slotInner.querySelector(".swiffle-card-back"));
            slotInner.className = newInner.className.replace(/\bswiffle-card-flipped\b/, "").trim();
            if (newInner.hasAttribute("data-action")) slotInner.setAttribute("data-action", newInner.getAttribute("data-action")); else slotInner.removeAttribute("data-action");
            if (newInner.hasAttribute("data-nav")) slotInner.setAttribute("data-nav", newInner.getAttribute("data-nav")); else slotInner.removeAttribute("data-nav");
            slot.className = newCard.className;
            slot.removeAttribute("style");
            if (newCard.hasAttribute("style")) slot.setAttribute("style", newCard.getAttribute("style"));
        });
        for (let i = newCards.length; i < this._cardSlots.length; i++) {
            const slot = this._cardSlots[i];
            const slotInner = slot.querySelector(".swiffle-card-inner");
            if (slotInner) slotInner.innerHTML = "";
            slot.style.display = "none";
        }
        this._lastVisibleCardCount = newCards.length;
        const oldMore = container.querySelector(".swiffle-card.more");
        if (newMore && oldMore) {
            oldMore.replaceWith(newMore);
        } else if (newMore && !oldMore) {
            if (container.querySelector(".swiffle-filter-button")) {
                container.insertBefore(newMore, container.querySelector(".swiffle-filter-button"));
            } else {
                container.appendChild(newMore);
            }
        } else if (!newMore && oldMore) {
            oldMore.remove();
        }
    }
    swiffle_extract_avatar_src(avatar) {
        const fallback = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + '<circle cx="12" cy="12" r="12" fill="#ccd0d4"/>' + '<circle cx="12" cy="9.5" r="4" fill="#fff"/>' + '<path d="M4 20c0-4.5 4-7 8-7s8 2.5 8 7" fill="#fff"/>' + "</svg>");
        if (!avatar || typeof avatar !== "string") return fallback;
        try {
            if (avatar.includes("src=")) {
                const part = avatar.split("src=")[1];
                if (!part) return fallback;
                const url = part.split(" ")[0].replace(/^["']|["']$/g, "");
                return url || fallback;
            }
            return avatar;
        } catch (e) {
            return fallback;
        }
    }
    swiffle_apply_gallery_transform(scope) {
        if (!scope) return;
        const galleryMode = this.component_attributes.cardgallery;
        if (galleryMode !== "slidefull" && galleryMode !== "slidezoom" && galleryMode !== "slide") {
            return;
        }
        const galleries = scope.matches && scope.matches(".wp-block-gallery") ? [ scope ] : Array.from(scope.querySelectorAll(".wp-block-gallery"));
        galleries.forEach(gallery => {
            if (gallery.classList.contains("swiffle-revamped-gallery")) return;
            const extracted = Array.from(gallery.querySelectorAll(".wp-block-image")).map(imgWrapper => {
                const img = imgWrapper.querySelector("img");
                if (!img) return null;
                const link = imgWrapper.querySelector("a");
                const full = link?.href || img.dataset.largeFile || img.src;
                const thumb = img.src;
                return {
                    full: full,
                    thumb: thumb
                };
            }).filter(Boolean);
            if (extracted.length === 0) return;
            const items = galleryMode === "slidefull" ? extracted : extracted.map(obj => obj.full);
            gallery.innerHTML = this.makeSlider(galleryMode, items);
            gallery.classList.add("swiffle-revamped-gallery");
        });
    }
    swiffle_compress_card_back(back) {
        if (!back || back.dataset.html64) return;
        back.dataset.html64 = this.bx(back.innerHTML);
        const commentSpan = back.querySelector('[class^="COMMENT_"]');
        let placeholder = "";
        if (commentSpan) {
            placeholder += commentSpan.outerHTML;
        }
        back.innerHTML = placeholder;
    }
    renderCallback(data, likenext = false) {
        const _src = this.component_attributes.cardSource || "";
        const allowedPrefixes = [ "csv:", "csvs:", "xlsx:", "rss:", "category:" ];
        const isAllowed = allowedPrefixes.some(prefix => _src.startsWith(prefix));
        if (!isAllowed) {
            data.posts = [];
            data.have_more = "n";
        }
        if (/^(csv|csvs|xlsx|gsheet):/.test(this.component_attributes.cardSource || "") && Array.isArray(data.posts) && data.posts.length === 1 && Array.isArray(data.posts[0])) {
            data.posts = [];
        }
        let nHTML = "";
        if (data.posts.length === 0) {
            this.swiffle_endSwipe();
            this.activeLayout = this.component_attributes.blockDefLayout;
            if (data.alert) {
                this.swiffle_toast(this.swiffleTop._swiffle__(data.alert));
            }
            nHTML = '<div class="swiffle-card"><div class="swiffle-card-inner" data-action="none"><div class="swiffle-card-front">';
            if (this.component_attributes.shownodataerr === true) {
                nHTML += `<p style="width:100%;">${this.swiffleTop._swiffle__("No data")}</p>`;
            } else {
                nHTML += "<span></span>";
            }
            if (this.component_attributes.filterbtnshow == true && (this.component_attributes.postsSource.startsWith("category") || /^(csv|csvs|xlsx|gsheet)$/.test(this.component_attributes.postsSource))) {
                let cust_type = "";
                nHTML += `\n                    <div class="swiffle-filter-button open-filter" ${cust_type} style="top: calc( ${this.component_attributes.cardHeight} *.7 );">\n                        <svg pointer-events="all" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="swiffle-filter-icon">\n                            <path d="M3 4h18l-7 9v7l-4-4v-3L3 4z" fill="currentColor" stroke="currentColor" stroke-width="1"></path>\n                        </svg>\n                        <span>${this.swiffleTop._swiffle__("Filter")}</span>\n                    </div>\n                `;
            }
            nHTML += "</div></div></div>";
            this.docHTML.className = "swiffle-container-fluid";
            this.docHTML.innerHTML = nHTML;
            this.shadow.appendChild(this.docHTML);
            this._cardSlots = null;
            this.style.display = "";
            return;
        }
        var HTML = `<style>${data.css}</style>`;
        HTML += `<div class="${this.component_attributes.cardDirection == "row" ? "swiffle-horiz" : ""} swiffle-set-${this.ID} swiffle-card-container swiffle-back-${this.component_attributes.cardBackStyle || "clean"} swiffle-end-${this.component_attributes.cardAbstractEnd || "fade"} forswiffle-cards defLayout_${this.component_attributes.blockDefLayout}">`;
        switch (this.component_attributes.blockShowLayout) {
          case "all":
            HTML += `\n                    <div class="swiffle-mini-nav">\n                        <div class="swiffle-circular-menu">\n                            <h1 class="floating-btn circularMenu">\n                            <div style="opacity:0;margin-left:-15px;margin-top:-15px;height:100%;width:100%;position:absolute;background:black;"></div>\n                                <i>\n                                <a class="hamb">\n                                    <span class="bar"></span>\n                                    <span class="bar"></span>\n                                    <span class="bar"></span>\n                                </a>\n                                </i>\n                            </h1>\n                            <menu class="items-wrapper">\n                                <h1 style="cursor:pointer" class="menu-item toSwipe circularMenu">\n                                    <i><svg pointer-events="all" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">\n                                        <rect x="1" y="1" width="28" height="28" stroke="currentColor" stroke-width="2" fill="transparent"></rect>\n                                        <path transform="rotate(180,15,15)" d="M3 15 A12 6 0 0 1 27 15" fill="transparent" stroke="black" stroke-width="1"></path>\n                                        <rect rx="3" width="12" height="20" stroke-width="1" stroke="black" fill="currentColor" transform="translate(9,4.5)"></rect>\n                                        <rect rx="3" width="12" height="20" stroke-width="1" stroke="black" fill="currentColor" transform="rotate(-15) translate(8.2,6.5)"></rect>\n                                        <path d="M3 15 A12 6 0 0 1 27 15" fill="transparent" stroke="black" stroke-width="1"></path>\n                                        <path d="M7 6 L11 8" fill="transparent" stroke="black" stroke-width="1"></path>\n                                        <path d="M8 11 L10.5 8" fill="transparent" stroke="black" stroke-width="1"></path>\n                                    </svg></i>\n                                </h1>\n                                <h1 style="cursor:pointer" class="menu-item toFluid circularMenu">\n                                    <i><svg pointer-events="all" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">\n                                        <rect x="1" y="1" width="28" height="28" stroke="currentColor" stroke-width="2" fill="transparent"></rect>\n                                        <rect x="4" y="4" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                                        <rect x="12" y="4" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                                        <rect x="4" y="12" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                                        <rect x="12" y="12" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                                        <path d="M20 8 L20 16 M20 16 L18 14 M20 16 L22 14" stroke="currentColor" stroke-width="1" fill="transparent"></path>\n                                    </svg></i>\n                                </h1>\n                                <h1 style="cursor:pointer" class="menu-item toLine circularMenu">\n                                    <i><svg pointer-events="all" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">\n                                        <rect x="1" y="1" width="28" height="28" stroke="currentColor" stroke-width="2" fill="transparent"></rect>\n                                        <rect x="4" y="6" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                                        <rect x="12" y="6" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                                        <rect x="20" y="6" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                                        <path d="M6 20 L24 20 M24 20 L22 18 M24 20 L22 22" stroke="currentColor" stroke-width="1" fill="transparent"></path>\n                                    </svg></i>\n                                </h1>\n                                <h1 style="cursor:pointer" class="menu-item toSwipeFull circularMenu">\n                                    <i><svg pointer-events="all" viewBox= "0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path transform="rotate(180,12,12)" d="M1 12 A10 6 0 0 1 23 12" fill="transparent" stroke="black" stroke-width="1" /><rect rx="3" width="12" height="20" stroke-width="1" stroke="black" fill="currentColor"  transform="translate(6,2.5)" /><rect rx="3" width="12" height="20" stroke-width="1" stroke="black" fill="currentColor" transform="rotate(-15) translate(.2,3)" /><path d="M1 12 A10 6 0 0 1 23 12" fill="transparent" stroke="black" stroke-width="1" /><path d="M5 4 L9 6" fill="transparent" stroke="black" stroke-width="1" /><path d="M6 9 L8.5 6" fill="transparent" stroke="black" stroke-width="1" /></svg></i>\n                                </h1>\n                            </menu>\n                        </div>\n                        \n                    </div>\n                `;
            break;

          case "wrap":
            HTML += `\n                    <div style="cursor:pointer;box-sizing: content-box;" class="toFluid swiffle-switch-nav alt">\n                        <i><svg pointer-events="all" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">\n                            <rect x="1" y="1" width="28" height="28" stroke="currentColor" stroke-width="2" fill="transparent"></rect>\n                            <rect x="4" y="4" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                            <rect x="12" y="4" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                            <rect x="4" y="12" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                            <rect x="12" y="12" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                            <path d="M20 8 L20 16 M20 16 L18 14 M20 16 L22 14" stroke="currentColor" stroke-width="1" fill="transparent"></path>\n                        </svg></i>\n                    </div>\n                `;
            break;

          case "swipe":
            HTML += `\n                    <div style="cursor:pointer;box-sizing: content-box;" class="toSwipe swiffle-switch-nav alt">\n                        <i><svg pointer-events="all" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">\n                            <rect x="1" y="1" width="28" height="28" stroke="currentColor" stroke-width="2" fill="transparent"></rect>\n                            <path transform="rotate(180,15,15)" d="M3 15 A12 6 0 0 1 27 15" fill="transparent" stroke="black" stroke-width="1"></path>\n                            <rect rx="3" width="12" height="20" stroke-width="1" stroke="black" fill="currentColor" transform="translate(9,4.5)"></rect>\n                            <rect rx="3" width="12" height="20" stroke-width="1" stroke="black" fill="currentColor" transform="rotate(-15) translate(8.2,6.5)"></rect>\n                            <path d="M3 15 A12 6 0 0 1 27 15" fill="transparent" stroke="black" stroke-width="1"></path>\n                            <path d="M7 6 L11 8" fill="transparent" stroke="black" stroke-width="1"></path>\n                            <path d="M8 11 L10.5 8" fill="transparent" stroke="black" stroke-width="1"></path>\n                        </svg></i>\n                    </div>\n                `;
            break;

          case "swipefull":
            HTML += `\n                    <div style="cursor:pointer;box-sizing: content-box;" class="toSwipeFull swiffle-switch-nav alt">\n                        <i><svg pointer-events="all" viewBox= "0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path transform="rotate(180,12,12)" d="M1 12 A10 6 0 0 1 23 12" fill="transparent" stroke="black" stroke-width="1" /><rect rx="3" width="12" height="20" stroke-width="1" stroke="black" fill="currentColor"  transform="translate(6,2.5)" /><rect rx="3" width="12" height="20" stroke-width="1" stroke="black" fill="currentColor" transform="rotate(-15) translate(.2,3)" /><path d="M1 12 A10 6 0 0 1 23 12" fill="transparent" stroke="black" stroke-width="1" /><path d="M5 4 L9 6" fill="transparent" stroke="black" stroke-width="1" /><path d="M6 9 L8.5 6" fill="transparent" stroke="black" stroke-width="1" /></svg></i>\n                    </div>\n                `;
            break;

          case "row":
            HTML += `\n                    <div style="cursor:pointer;box-sizing: content-box;" class="toLine swiffle-switch-nav alt">\n                        <i><svg pointer-events="all" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">\n                            <rect x="1" y="1" width="28" height="28" stroke="currentColor" stroke-width="2" fill="transparent"></rect>\n                            <rect x="4" y="6" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                            <rect x="12" y="6" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                            <rect x="20" y="6" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                            <path d="M6 20 L24 20 M24 20 L22 18 M24 20 L22 22" stroke="currentColor" stroke-width="1" fill="transparent"></path>\n                        </svg></i>\n                    </div>\n                `;
            break;
        }
        if (this.component_attributes.blockShowLayout !== "all") {
            switch (this.component_attributes.blockDefLayout) {
              case "wrap":
                HTML += `\n                        <div style="cursor:pointer;display:none;box-sizing: content-box;" class="toFluid swiffle-switch-nav origin">\n                            <i><svg pointer-events="all" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">\n                                <rect x="1" y="1" width="28" height="28" stroke="currentColor" stroke-width="2" fill="transparent"></rect>\n                                <rect x="4" y="4" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                                <rect x="12" y="4" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                                <rect x="4" y="12" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                                <rect x="12" y="12" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                                <path d="M20 8 L20 16 M20 16 L18 14 M20 16 L22 14" stroke="currentColor" stroke-width="1" fill="transparent"></path>\n                            </svg></i>\n                        </div>\n                    `;
                break;

              case "swipe":
                HTML += `\n                        <div style="cursor:pointer;display:none;box-sizing: content-box;" class="toSwipe swiffle-switch-nav origin">\n                            <i><svg pointer-events="all" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">\n                                <rect x="1" y="1" width="28" height="28" stroke="currentColor" stroke-width="2" fill="transparent"></rect>\n                                <path transform="rotate(180,15,15)" d="M3 15 A12 6 0 0 1 27 15" fill="transparent" stroke="black" stroke-width="1"></path>\n                                <rect rx="3" width="12" height="20" stroke-width="1" stroke="black" fill="currentColor" transform="translate(9,4.5)"></rect>\n                                <rect rx="3" width="12" height="20" stroke-width="1" stroke="black" fill="currentColor" transform="rotate(-15) translate(8.2,6.5)"></rect>\n                                <path d="M3 15 A12 6 0 0 1 27 15" fill="transparent" stroke="black" stroke-width="1"></path>\n                                <path d="M7 6 L11 8" fill="transparent" stroke="black" stroke-width="1"></path>\n                                <path d="M8 11 L10.5 8" fill="transparent" stroke="black" stroke-width="1"></path>\n                            </svg></i>\n                        </div>\n                    `;
                break;

              case "swipefull":
                HTML += `\n                        <div style="cursor:pointer;display:none;box-sizing: content-box;" class="toSwipeFull swiffle-switch-nav origin">\n                            <i><svg pointer-events="all" viewBox= "0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path transform="rotate(180,12,12)" d="M1 12 A10 6 0 0 1 23 12" fill="transparent" stroke="black" stroke-width="1" /><rect rx="3" width="12" height="20" stroke-width="1" stroke="black" fill="currentColor"  transform="translate(6,2.5)" /><rect rx="3" width="12" height="20" stroke-width="1" stroke="black" fill="currentColor" transform="rotate(-15) translate(.2,3)" /><path d="M1 12 A10 6 0 0 1 23 12" fill="transparent" stroke="black" stroke-width="1" /><path d="M5 4 L9 6" fill="transparent" stroke="black" stroke-width="1" /><path d="M6 9 L8.5 6" fill="transparent" stroke="black" stroke-width="1" /></svg></i>\n                        </div>\n                    `;
                break;

              case "row":
                HTML += `\n                        <div style="cursor:pointer;display:none;box-sizing: content-box;" class="toLine swiffle-switch-nav origin">\n                            <i><svg pointer-events="all" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">\n                                <rect x="1" y="1" width="28" height="28" stroke="currentColor" stroke-width="2" fill="transparent"></rect>\n                                <rect x="4" y="6" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                                <rect x="12" y="6" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                                <rect x="20" y="6" width="6" height="6" fill="currentColor" stroke="currentColor" stroke-width="1"></rect>\n                                <path d="M6 20 L24 20 M24 20 L22 18 M24 20 L22 22" stroke="currentColor" stroke-width="1" fill="transparent"></path>\n                            </svg></i>\n                        </div>\n                    `;
                break;
            }
        }
        var COMMENTS_CARDID = [];
        var SINGLE_REFFRESH = [];
        var GROUPED_BUNDLE = [];
        HTML += '<div class="swiffle-card-ghost" style="display:none;"></div>';
        try {
            var PAGEHTML = this.swiffle_load_page(data, true, COMMENTS_CARDID, SINGLE_REFFRESH, GROUPED_BUNDLE, this.swiffleTop);
        } catch (e) {
            console.error("swiffle_load_page error:", e);
        }
        HTML += PAGEHTML;
        let ico_prev = "";
        if (likenext && parseInt(this.PG) > 0 && this.swiffle_isPhoneSize) {
            ico_prev = `\n                <svg data-target="${this.ID}" class="no-flip rdl svgtopp" style="width:100%; height:auto; cursor:pointer;" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">\n                    <circle data-target="${this.ID}" class="no-flip rdl" cx="25" cy="25" r="10" fill="transparent" stroke="black" stroke-width="1"></circle>\n                    <path data-target="${this.ID}" class="no-flip rdl spinner" d="M30 25 L20 25 M20 25 L23 22 M20 25 L23 28" stroke="black" stroke-width="2" fill="none"></path>\n                    <defs data-target="${this.ID}" class="no-flip rdl">\n                        <path data-target="${this.ID}" class="no-flip rdl" id="circlePathPrev" d="M25,10 a15,15 0 1,0 0,30 a15,15 0 1,0 0,-30"></path>\n                    </defs>\n                    <text data-target="${this.ID}" class="no-flip rdl" class="no-flip rdl" font-size="8" fill="black" dy="4">\n                        <textPath data-target="${this.ID}" class="no-flip rdl" href="#circlePathPrev" startOffset="50%" text-anchor="middle">${this.swiffleTop._swiffle__("Previous")}</textPath>\n                    </text>\n                </svg>\n                </div>\n                <div data-target="${this.ID}" class="no-flip " style="width:20%; height:auto; min-width: 80px; min-height: 80px;">\n                <svg data-target="${this.ID}" class="no-flip rdt svgtopb" style="width:100%; height:auto; cursor:pointer;" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">\n                    <circle data-target="${this.ID}" class="no-flip rdt" cx="25" cy="25" r="10" fill="transparent" stroke="black" stroke-width="1"></circle>\n                    <path data-target="${this.ID}" class="no-flip rdt spinner" d="M25 19 L25 31 M25 19 L22 22 M25 19 L28 22" stroke="black" stroke-width="2" fill="none"></path>\n                    <defs data-target="${this.ID}" class="no-flip rdt" >\n                        <path data-target="${this.ID}" class="no-flip rdt" id="circlePathStart" d="M25,10 a15,15 0 1,0 0,30 a15,15 0 1,0 0,-30"></path>\n                    </defs>\n                    <text data-target="${this.ID}" class="no-flip rdt" font-size="8" fill="black" dy="4">\n                        <textPath data-target="${this.ID}" class="no-flip rdt" href="#circlePathStart" startOffset="50%" text-anchor="middle">${this.swiffleTop._swiffle__("Beginning")}</textPath>\n                    </text>\n                </svg>\n            `;
        }
        if (this.have_more == "y") {
            HTML += `\n                <div class="swiffle-card more">\n                    <div class="swiffle-card-inner more">\n                        <div data-target="${this.ID}" class="swiffle-card-front no-flip " style="text-align:center;display:flex;justify-content:center;align-items:center;overflow:hidden;">\n                            <div data-target="${this.ID}" class="no-flip " style="width:20%; height:auto; min-width: 80px; min-height: 80px;">\n                                ${ico_prev}\n                                <svg data-target="${this.ID}" class="no-flip rdm svgtop" style="width: 100%; height: auto; cursor: pointer;" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">\n                                    <circle data-target="${this.ID}" class="no-flip rdm" cx="25" cy="25" r="10" fill="transparent" stroke="black" stroke-width="1"></circle>\n                                    <path data-target="${this.ID}" class="no-flip rdm spinner" d="M19 25 L31 25 M25 19 L25 31" stroke="black" stroke-width="2"></path>\n                                    <defs><path data-target="${this.ID}" pointer-events="all" class="no-flip rdm" id="circlePath" d="M25,10 a15,15 0 1,0 0,30 a15,15 0 1,0 0,-30"></path></defs>\n                                    <text data-target="${this.ID}" pointer-events="all" class="no-flip rdm" font-size="8" fill="black" dy="4">\n                                        <textPath data-target="${this.ID}" pointer-events="all" class="no-flip rdm" href="#circlePath" startOffset="50%" text-anchor="middle">${this.swiffleTop._swiffle__("See more")}</textPath>\n                                    </text>\n                                </svg>\n                            </div>\n                        </div>\n                        <div class="swiffle-card-back"></div>\n                    </div>\n                </div>\n            `;
        } else {
            if (ico_prev !== "") {
                HTML += `\n                    <div class="swiffle-card more">\n                        <div class="swiffle-card-inner more">\n                            <div data-target="${this.ID}" class="swiffle-card-front no-flip" style="text-align:center;display:flex;justify-content:center;align-items:center;overflow:hidden;">\n                                <div data-target="${this.ID}" class="no-flip" style="width:20%; height:auto; min-width: 80px; min-height: 80px;">\n                                    ${ico_prev}\n                                </div>\n                            </div>\n                            <div class="swiffle-card-back"></div>\n                        </div>\n                    </div>\n                `;
            }
        }
        if (this.component_attributes.filterbtnshow == true && (this.component_attributes.postsSource.startsWith("category") || /^(csv|csvs|xlsx|gsheet)$/.test(this.component_attributes.postsSource))) {
            let cust_type = "";
            HTML += `\n                <div class="swiffle-filter-button open-filter" ${cust_type} style="top: calc( ${this.component_attributes.cardHeight} *.7 );">\n                    <svg pointer-events="all" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="swiffle-filter-icon">\n                        <path d="M3 4h18l-7 9v7l-4-4v-3L3 4z" fill="currentColor" stroke="currentColor" stroke-width="1"></path>\n                    </svg>\n                    <span>${this.swiffleTop._swiffle__("Filter")}</span>\n                </div>\n            `;
        }
        this.docHTML.className = "swiffle-container-fluid";
        this.docHTML.className = "swiffle-container-fluid";
        if (!this._cardSlots || this.isInEditor()) {
            this.docHTML.innerHTML = HTML;
            this.shadow.appendChild(this.docHTML);
            this._cardSlots = Array.from(this.docHTML.querySelectorAll(".swiffle-card-container > .swiffle-card:not(.more):not(.swiffle-card-ghost)"));
            this._lastVisibleCardCount = this._cardSlots.length;
            this._cardSlots.forEach(slot => {
                this.swiffle_compress_card_back(slot.querySelector(".swiffle-card-back"));
            });
        } else {
            this.swiffle_apply_page_html(HTML);
        }
        const grid = this.shadow.appendChild(this.docHTML);
        this.swiffle_fix_embeds();
        this.swiffle_refreshCards();
        this.ghostCard = this.shadow.querySelector(".swiffle-card-ghost");
        this.currentIndex = 0;
        this.swiffle_sw_initEvt = {};
        this.swiffle_swipeEnding = false;
        this.shadow.offsetHeight;
        if (data.script) {
            const scriptEl = document.createElement("script");
            scriptEl.type = "text/javascript";
            scriptEl.textContent = data.script;
            this.shadow.appendChild(scriptEl);
        }
        this.shadow.querySelector(".cont_mini_cart")?.remove();
        this.style.display = "";
        if (likenext && !this.activeLayout.startsWith("swipe")) {
            setTimeout(() => {
                switch (this.activeLayout) {
                  case "wrap":
                  case "fluid":
                    const top = grid.getBoundingClientRect().top + window.scrollY;
                    window.scrollTo({
                        top: top,
                        behavior: "auto"
                    });
                    break;

                  case "row":
                  case "line":
                    const left = grid.getBoundingClientRect().left + window.scrollX;
                    window.scrollTo({
                        left: left,
                        behavior: "auto"
                    });
                    break;
                }
            }, 200);
        }
        if (likenext) {
            const isAlternate = this.activeLayout.replace("wrap", "fluid").replace("row", "line") !== this.component_attributes.blockDefLayout.replace("wrap", "fluid").replace("row", "line");
            this.shadow.querySelectorAll(".swiffle-switch-nav.alt").forEach(b => {
                b.style.display = isAlternate ? "none" : "";
            });
            this.shadow.querySelectorAll(".swiffle-switch-nav.origin").forEach(b => {
                b.style.display = isAlternate ? "" : "none";
            });
        }
        this.callswiffleapi({
            action: "reviews_mass",
            ids: COMMENTS_CARDID,
            callback: "renderCommentsMass" + "," + this.ID
        });
        this.swiffle_apply_gallery_transform(this.shadow);
        if (this.activeLayout === "swipe") {
            this.swiffle_toSwipe(this.shadow.querySelector(".swiffle-card-container"), true);
        }
        if (this.activeLayout === "swipefull") {
            this.swiffle_toSwipe(this.shadow.querySelector(".swiffle-card-container"), true, true);
        }
        if (this.activeLayout === "fluid" || this.activeLayout === "wrap") {
            this.swiffle_toFluid(this.shadow.querySelector(".swiffle-card-container"));
        }
        if (this.activeLayout === "row" || this.activeLayout === "line") {
            this.swiffle_toLine(this.shadow.querySelector(".swiffle-card-container"));
        }
        if (this._cardSlots) {
            const visibleCount = this._lastVisibleCardCount || 0;
            for (let i = visibleCount; i < this._cardSlots.length; i++) {
                this._cardSlots[i].style.display = "none";
            }
        }
        const params = new URLSearchParams(window.location.search);
        let SWIFFLE_REQUEST_RESET_NEEDED = false;
        const product = params.get("r-product") ? params.get("r-product") : params.get("ref-product");
        if (product) {
            this.swiffleTop.SWIFFLE_REQUEST_TYPE = "prod";
            this.swiffleTop.SWIFFLE_REQUEST_VALUE = "pk_" + product;
            SWIFFLE_REQUEST_RESET_NEEDED = true;
        }
        const cat = params.get("r-cat") ? params.get("r-cat") : params.get("product_category");
        if (cat) {
            this.swiffleTop.SWIFFLE_REQUEST_TYPE = "cat";
            this.swiffleTop.SWIFFLE_REQUEST_VALUE = cat.split("/").pop();
            SWIFFLE_REQUEST_RESET_NEEDED = true;
        }
        const srch = params.get("r-search") ? params.get("r-search") : params.get("search");
        if (srch) {
            this.swiffleTop.SWIFFLE_REQUEST_TYPE = "search";
            this.swiffleTop.SWIFFLE_REQUEST_VALUE = srch.split("/").pop();
            SWIFFLE_REQUEST_RESET_NEEDED = true;
        }
        const srch2 = params.get("s");
        const srch3 = params.get("post_type");
        if (srch2 && srch3) {
            this.swiffleTop.SWIFFLE_REQUEST_TYPE = "search";
            this.swiffleTop.SWIFFLE_REQUEST_VALUE = srch2.split("/").pop();
            SWIFFLE_REQUEST_RESET_NEEDED = true;
        }
        const tg = params.get("r-tag") ? params.get("r-tag") : params.get("tag");
        if (tg) {
            this.swiffleTop.SWIFFLE_REQUEST_TYPE = "tag";
            this.swiffleTop.SWIFFLE_REQUEST_VALUE = tg.split("/").pop();
            SWIFFLE_REQUEST_RESET_NEEDED = true;
        }
    }
    swiffle_callback_load_more(d) {
        this._pageNavLoading = false;
        if (this.swiffle_isPhoneSize) {
            this.renderCallback(d, true);
            return;
        }
        var df = d.posts.filter(o => this.shadow.querySelectorAll(`[data-item="${o.ID}"]`).length === 0);
        d.posts = df;
        var COMMENTS_CARDID = [];
        var SINGLE_REFFRESH = [];
        var GROUPED_BUNDLE = [];
        var moreHTML = this.swiffle_load_page(d, false, COMMENTS_CARDID, SINGLE_REFFRESH, GROUPED_BUNDLE, this.swiffleTop);
        if (d.have_more == "y") {
            moreHTML += `\n                <div class="swiffle-card more">\n                    <div class="swiffle-card-inner more">\n                        <div data-target="${this.ID}" class="swiffle-card-front no-flip rdm" style="text-align:center;display:flex;justify-content:center;align-items:center;overflow:hidden;">\n                            <div data-target="${this.ID}" class="no-flip rdm" style="width:20%; height:auto; min-width: 80px; min-height: 80px;">\n                                <svg data-target="${this.ID}" class="no-flip rdm svgtop" style="width: 100%; height: auto; cursor: pointer;" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">\n                                    <circle data-target="${this.ID}" class="no-flip rdm" cx="25" cy="25" r="10" fill="transparent" stroke="black" stroke-width="1"></circle>\n                                    <path data-target="${this.ID}" class="no-flip rdm spinner" d="M19 25 L31 25 M25 19 L25 31" stroke="black" stroke-width="2"></path>\n                                    <defs><path data-target="${this.ID}" pointer-events="all" class="no-flip rdm" id="circlePath" d="M25,10 a15,15 0 1,0 0,30 a15,15 0 1,0 0,-30"></path></defs>\n                                    <text data-target="${this.ID}" pointer-events="all" class="no-flip rdm" font-size="8" fill="black" dy="4">\n                                        <textPath data-target="${this.ID}" pointer-events="all" class="no-flip rdm" href="#circlePath" startOffset="50%" text-anchor="middle">${this.swiffleTop._swiffle__("See more")}</textPath>\n                                    </text>\n                                </svg>\n                            </div>\n                        </div>\n                        <div class="swiffle-card-back"></div>\n                    </div>\n                </div>\n            `;
        }
        const topel = this.shadow.querySelector(".swiffle-card-container");
        let lstview = null;
        if (topel) {
            lstview = topel.querySelectorAll(".swiffle-card:not(.more)")[topel.querySelectorAll(".swiffle-card:not(.more)").length - 1];
        }
        this.shadow.querySelector(".swiffle-card-container").insertAdjacentHTML("beforeend", moreHTML);
        this.swiffle_fix_embeds();
        if (d.script) {
            const scriptEl = document.createElement("script");
            scriptEl.type = "text/javascript";
            scriptEl.textContent = d.script;
            this.shadow.appendChild(scriptEl);
        }
        var md = this.shadow.querySelectorAll(".swiffle-card.more");
        if (md.length > 0) {
            md[0].remove();
        }
        this.callswiffleapi({
            action: "reviews_mass",
            ids: COMMENTS_CARDID,
            callback: "renderCommentsMass" + "," + this.ID
        });
        this.shadow.querySelectorAll(".swiffle-card .wp-block-gallery").forEach(gallery => {
            const scrollWrapper = document.createElement("div");
            scrollWrapper.classList.add("swiffle-gallery-scroll");
            while (gallery.firstChild) {
                scrollWrapper.appendChild(gallery.firstChild);
            }
            gallery.appendChild(scrollWrapper);
            scrollWrapper.querySelectorAll(".wp-block-image").forEach(imgWrapper => {
                imgWrapper.classList.remove("wp-block-image");
                imgWrapper.classList.add("swiffle-single-img-container");
            });
        });
        if (this.activeLayout == "swipe") {
            this.swiffle_toSwipe(this.shadow.querySelector(".swiffle-card-container"), false);
        }
        if (this.activeLayout === "swipefull") {
            this.swiffle_toSwipe(this.shadow.querySelector(".swiffle-card-container"), false, true);
        }
        if (this.activeLayout === "fluid" || this.activeLayout === "wrap") {
            this.swiffle_toFluid(this.shadow.querySelector(".swiffle-card-container"));
            lstview.scrollIntoView({
                block: "nearest",
                inline: "nearest"
            });
        }
        if (this.activeLayout === "row" || this.activeLayout === "line") {
            this.swiffle_toLine(this.shadow.querySelector(".swiffle-card-container"));
            lstview.scrollIntoView({
                block: "nearest",
                inline: "nearest"
            });
        }
        if (this.activeLayout.startsWith("swipe")) {
            this.swiffle_add_ghost();
        }
    }
    renderComments(data) {
        var doc = data.params.revs;
        var HTML = "";
        if (data.params.pg == 1) {
            if (data.params.can_comment == "") {
                HTML += `\n                    <div class="container_rat">\n                    <p>${this.swiffleTop._swiffle__("Leave a comment")}</p>\n                    <textarea class="no-flip" name="ucomment" data-target="${data.params.id}" data-id="0" data-nonce="${data.params.nonce}" cols="45" rows="8" required="" placeholder="${this.swiffleTop._swiffle__("Your comment")}..."></textarea>\n                    <br>\n                    <p class="message"></p>\n                    <button type="button" data-target="${data.params.id}" data-id="0" class="swiffle-btn no-flip bcm">${this.swiffleTop._swiffle__("Submit")}</button>\n                    <br><br>\n                    </div>\n                    `;
            } else {
                HTML += `\n                    <div class="container_rat">\n                        <p>${data.params.can_comment}</p>\n                    </div>`;
            }
        }
        var i = 0;
        prevlev = 0;
        doc.forEach(c => {
            bt_reply = "";
            if (data.params.can_comment == "") {
                bt_reply = `<button type="button" onclick="this.parentElement.querySelector('.container_rat').classList.toggle('hidden');this.innerHTML=(this.innerHTML=='${this.swiffleTop._swiffle__("Reply")}'?'${this.swiffleTop._swiffle__("Cancel")}':'${this.swiffleTop._swiffle__("Reply")}');" class="swiffle-btn no-flip">${this.swiffleTop._swiffle__("Reply")}</button>`;
            }
            HTML += `\n                <li class="comment" style="margin-left:${8 * c.level}px;">            \n                <div class="customer">\n                <span class="avatar">\n                <img loading="lazy" src="${this.swiffle_extract_avatar_src(c.avatar)}" title="${c.author}">\n                </span>\n                <span class="nickname">${c.author}</a>\n                </div>\n                <div class="assessment">\n                <span class="date">${c.date}</span>\n                </div>\n                <div class="title">${c.title}</div>\n                <div class="comment">\n                <p>${c.comment}</p>\n                <div class="reply">\n                    <div class="container_rat hidden">\n                        <p><b>${this.swiffleTop._swiffle__("Reply")}</b></p>\n                        <textarea class="no-flip" name="ucomment" data-target="${data.params.id}" data-id="${c.id}" data-nonce="${c.nonce}" cols="45" rows="8" required="" placeholder="${this.swiffleTop._swiffle__("Your comment")}..."></textarea>\n                        <br>\n                        <p class="message"></p>\n                        <button type="button" data-target="${data.params.id}" data-id="${c.id}" class="swiffle-btn no-flip bcm">${this.swiffleTop._swiffle__("Submit")}</button>\n                        <br><br>\n                    </div>\n                    ${bt_reply}\n                </div>\n                </div>\n                </li>\n            `;
            prevlev = c.level;
            i += 1;
        });
        var more = "";
        if (data.params.more) {
            more = data.params.more.replace(">More<", ">" + this.swiffleTop._swiffle__("More") + "<");
        }
        var p = this.shadow.querySelectorAll(`.COMMENT_${data.params.id}`);
        if (p.length > 0) {
            if (data.params.pg == "1") {
                p[0].innerHTML = `<ul class="swiffle_comment-section">${HTML}</ul>${more}`;
            } else {
                p[0].querySelector(".more-comment").remove();
                p[0].querySelector(".swiffle_comment-section").insertAdjacentHTML("beforeend", HTML);
                p[0].insertAdjacentHTML("beforeend", `${more}`);
            }
            p.forEach(el => {
                const back = el.closest(".swiffle-card-back");
                if (back && back.dataset.html64) {
                    const tmp = document.createElement("div");
                    tmp.innerHTML = this.bxd(back.dataset.html64);
                    const tmpComment = tmp.querySelector(`.COMMENT_${data.params.id}`);
                    if (tmpComment) {
                        tmpComment.innerHTML = el.innerHTML;
                    }
                    back.dataset.html64 = this.bx(tmp.innerHTML);
                }
            });
        }
    }
    newComment(r) {
        let p = this.shadow.querySelectorAll(`textarea[name=ucomment][data-target="${r.target}"][data-id="${r.id}"][data-nonce="${r.nonce}"]`);
        if (p.length > 0) {
            p = p[0].parentElement;
            let msg = p.querySelector(".message");
            if (r.ERROR) {
                msg.classList.add("error");
                switch (r.ERROR) {
                  case "expired":
                    msg.innerHTML = this.swiffleTop._swiffle__("An error has occurred. Please reload the page and try again.");
                    break;

                  case "closed":
                    msg.innerHTML = this.swiffleTop._swiffle__("Comments are closed.");
                    break;

                  case "success":
                    msg.classList.remove("error");
                    msg.classList.add("success");
                    msg.innerHTML = this.swiffleTop._swiffle__("Your comment is awaiting moderation.");
                    p.querySelector("textarea").value = "";
                    p.querySelector("textarea").classList.toggle("hidden");
                    p.querySelector("button").classList.toggle("hidden");
                    if (r.id != "0") {
                        setTimeout(p => {
                            p.classList.toggle("hidden");
                        }, 5e3, p);
                        p.parentElement.querySelector(".reply>button").classList.toggle("hidden");
                        p.parentElement.querySelector(".reply>button").innerHTML = this.swiffleTop._swiffle__("Reply");
                        setTimeout(p => {
                            p.querySelector(".reply>button").classList.toggle("hidden");
                        }, 5e3, p.parentElement);
                    }
                    setTimeout(msg => {
                        msg.innerHTML = "";
                    }, 5e3, msg);
                    setTimeout(p => {
                        p.querySelector("textarea").classList.toggle("hidden");
                    }, 5e3, p);
                    setTimeout(p => {
                        p.querySelector("button").classList.toggle("hidden");
                    }, 5e3, p);
                    break;

                  default:
                    msg.innerHTML = r.ERROR;
                }
                return;
            }
        }
    }
    render() {
        if (this.component_attributes.proxy === null) {
            if (this.retried < 100) {
                setTimeout(() => {
                    this.render();
                }, 100);
                this.retried += 1;
            } else {
                console.error("Swiffle: proxy is undefined.");
            }
        } else {
            document.body.addEventListener("touchend", function() {}, {
                passive: true
            });
            this.translate_ready = 0;
            const _intlRequestedForProxy = this.component_attributes.proxy;
            const _intlParams = {
                action: "get_intl",
                callback: "get_intl" + "," + this.ID
            };
            this.callswiffleapi(_intlParams);
            this._lastIntlBridge = _intlParams.bridge;
            this._lastIntlRequestedForProxy = _intlRequestedForProxy;
            this.setAllParams();
            this.filter = "e30=";
            let apply_extra = false;
            let woo_extra = {
                search: "",
                sort: "",
                cats: dataf,
                tags: "",
                min: "0",
                max: "500000"
            };
            const extra_search = this.getAttribute("extra_search");
            if (extra_search) {
                woo_extra.search = extra_search;
                apply_extra = true;
            }
            const extra_sort = this.getAttribute("extra_sort");
            if (extra_sort) {
                apply_extra = true;
                woo_extra.sort = extra_sort;
            }
            const extra_cats = this.getAttribute("extra_cats");
            if (extra_cats) {
                apply_extra = true;
                woo_extra.cats = extra_cats;
            }
            const dataf = this.getAttribute("dataf");
            if (dataf) {
                apply_extra = true;
                woo_extra.cats = extra_cats;
            }
            const extra_min = this.getAttribute("extra_min");
            if (extra_min) {
                apply_extra = true;
                woo_extra.min = extra_min;
            }
            const extra_max = this.getAttribute("extra_max");
            if (extra_max) {
                apply_extra = true;
                woo_extra.max = extra_max;
            }
            if (apply_extra) {
                this.filter = this.bx(JSON.stringify(woo_extra));
            }
            const _intlWaitToken = this._intlWaitToken = (this._intlWaitToken || 0) + 1;
            (async () => {
                await new Promise(resolve => {
                    let resolved = false;
                    const _waitStart = Date.now();
                    const MAX_WAIT_MS = 8e3;
                    const tryResolve = () => {
                        if (resolved) return;
                        if (this._intlWaitToken !== _intlWaitToken || this.translate_ready === 1 || Date.now() - _waitStart > MAX_WAIT_MS) {
                            resolved = true;
                            clearInterval(intervalId);
                            resolve();
                        }
                    };
                    const check = () => {
                        tryResolve();
                        if (!resolved) requestAnimationFrame(check);
                    };
                    const intervalId = setInterval(tryResolve, 100);
                    check();
                });
                if (this._intlWaitToken !== _intlWaitToken) {
                    return;
                }
                this.PG = 0;
                this.getData(this.PG);
            })();
        }
    }
    scheduleRender() {
        if (!this.renderScheduled) {
            this.renderScheduled = true;
            let fired = false;
            const fire = () => {
                if (fired) return;
                fired = true;
                this.render();
                this.renderScheduled = false;
            };
            requestAnimationFrame(fire);
            setTimeout(fire, 300);
        }
    }
    connectedCallback() {
        try {
            if (!window.parent._swiffleResetLock) {
                window.parent._swiffleResetLock = false;
                window.parent._swiffleLastDevice = null;
                window.parent._swiffleResetTimer = null;
            }
        } catch (e) {}
        if (!window.swiffle_cur_bridge) window.swiffle_cur_bridge = 0;
        if (this._pendingApiCalls.length > 0) {
            this._pendingApiCalls.forEach(params => this.callswiffleapi(params));
            this._pendingApiCalls = [];
        }
        if (!this.swiffleTop.vh) {
            this.swiffleTop.vh = this.swiffleTop.innerHeight * .01;
            this.swiffleTop.document.documentElement.style.setProperty("--vh", `${this.swiffleTop.vh}px`);
        }
        if (typeof this.swiffleTop._swiffle__ !== "function") {
            this.swiffleTop._swiffle__ = (t, d = null) => {
                if (this.swiffleTop.SWIFFLE_INTL === null || this.swiffleTop.SWIFFLE_INTL === undefined) {
                    return t;
                } else {
                    if (this.swiffleTop.SWIFFLE_INTL[t] === null || this.swiffleTop.SWIFFLE_INTL[t] === undefined) {
                        return t;
                    } else {
                        return this.swiffleTop.SWIFFLE_INTL[t];
                    }
                }
            };
        }
        this.scheduleRender();
        this._resize_owner = this._resize_owner.bind(this);
        const win = this.ownerDocument.defaultView;
        win.addEventListener("resize", this._resize_owner);
        this._listeners.push(() => win.removeEventListener("resize", this._resize_owner));
        this._visibility = this._visibility.bind(this);
        this.swiffleTop.addEventListener("visibilitychange", this._visibility);
        this._listeners.push(() => this.swiffleTop.removeEventListener("visibilitychange", this._visibility));
        this._focusout = this._focusout.bind(this);
        this.shadow.addEventListener("focusout", this._focusout);
        this._listeners.push(() => this.shadow.removeEventListener("focusout", this._focusout));
        this._change = this._change.bind(this);
        this.shadow.addEventListener("change", this._change);
        this._listeners.push(() => this.shadow.removeEventListener("change", this._change));
        this._click_component = this._click_component.bind(this);
        this.swiffleTop.addEventListener("click", this._click_component);
        this._listeners.push(() => this.swiffleTop.removeEventListener("click", this._click_component));
        this._click = this._click.bind(this);
        this.shadow.addEventListener("click", this._click);
        this._listeners.push(() => this.shadow.removeEventListener("click", this._click));
        this.shadow.removeEventListener("touchstart", this._touchstartHandle);
        document.removeEventListener("touchmove", this._touchmoveHandle);
        this.shadow.removeEventListener("touchend", this._touchendHandle);
        this.shadow.removeEventListener("mousedown", this._mousedownHandle);
        document.removeEventListener("mousemove", this._mousemoveHandle);
        this.shadow.removeEventListener("mouseup", this._mouseupHandle);
        if (this.isTouchDevice) {
            this._touchstartHandle = this._touchstartHandle.bind(this);
            this.shadow.addEventListener("touchstart", this._touchstartHandle, {
                passive: false
            });
            this._listeners.push(() => this.shadow.removeEventListener("touchstart", this._touchstartHandle));
            this._touchmoveHandle = this._touchmoveHandle.bind(this);
            const doc = this.shadow;
            doc.addEventListener("touchmove", this._touchmoveHandle, {
                passive: false
            });
            this._listeners.push(() => doc.removeEventListener("touchmove", this._touchmoveHandle));
            this._touchendHandle = this._touchendHandle.bind(this);
            this.shadow.addEventListener("touchend", this._touchendHandle, {
                passive: false
            });
            this._listeners.push(() => this.shadow.removeEventListener("touchend", this._touchendHandle));
        } else {
            this._mousedownHandle = this._mousedownHandle.bind(this);
            this.shadow.addEventListener("mousedown", this._mousedownHandle, {
                passive: false
            });
            this._listeners.push(() => this.shadow.removeEventListener("mousedown", this._mousedownHandle));
            this._mousemoveHandle = this._mousemoveHandle.bind(this);
            const doc = this.shadow;
            doc.addEventListener("mousemove", this._mousemoveHandle, {
                passive: false
            });
            this._listeners.push(() => doc.removeEventListener("mousemove", this._mousemoveHandle));
            this._mouseupHandle = this._mouseupHandle.bind(this);
            this.shadow.addEventListener("mouseup", this._mouseupHandle, {
                passive: false
            });
            this._listeners.push(() => this.shadow.removeEventListener("mouseup", this._mouseupHandle));
        }
        const wrapper = this.closest('[draggable="true"]');
        if (wrapper) {
            wrapper.setAttribute("draggable", "false");
            wrapper.addEventListener("dragstart", e => {
                e.preventDefault();
                e.stopImmediatePropagation();
            }, true);
        } else {
            setTimeout(() => {
                const elRoot = this.getRootNode()?.host || this.closest(".elementor-widget");
                if (elRoot) {
                    elRoot.setAttribute("draggable", "false");
                    elRoot.addEventListener("dragstart", e => {
                        e.preventDefault();
                        e.stopImmediatePropagation();
                    }, true);
                }
            }, 500);
        }
        this._keydown = this._keydown.bind(this);
        this.shadow.addEventListener("keydown", this._keydown);
        this._listeners.push(() => this.shadow.removeEventListener("keydown", this._keydown));
        this.swiffleTop.document.addEventListener("DOMContentLoaded", () => {
            this._searchfield_doc = this._searchfield_doc.bind(this);
            const doc = this.swiffleTop.document;
            doc.addEventListener("keydown", this._searchfield_doc);
            this._listeners.push(() => doc.removeEventListener("keydown", this._searchfield_doc));
            doc.addEventListener("focusout", this._searchfield_doc);
            this._listeners.push(() => doc.removeEventListener("focusout", this._searchfield_doc));
        });
        const newElement = document.createElement("span");
        newElement.className = "swiffle-back-" + (this.component_attributes.cardBackStyle || "clean");
        newElement.innerHTML = `\n            <div class="zoomfull"></div>\n            <div class="overlay" data-where=""></div>\n            <div class="modal" data-where="">\n                <div class="modal-body">\n                    <div class="modal-body-header">\n                        <div class="modal-body-header-titre"></div>\n                        <span class="modal-body-header-titre-close">✖︎</span>\n                    </div>\n                    <div class="modal-content"></div>\n                </div>\n            </div>\n            <div class="overlay side" data-where="side"></div>\n            <div class="modal side" data-where="side">\n                <div class="modal-body">\n                    <div class="modal-body-header">\n                        <div class="modal-body-header-titre"></div>\n                        <span class="modal-body-header-titre-close">✖︎</span>\n                    </div>\n                    <div class="modal-content"></div>\n                </div>\n            </div>\n            <div id="swiffle-toast" style="display:none">\n                <span id="swiffle-toast-msg"></span>\n            </div>\n        `;
        this.shadow.appendChild(newElement);
    }
    _swiffle_editor_toolbar_offset() {
        if (!document.body.classList.contains("block-editor-page")) return 0;
        const selectors = [ "#wpadminbar", ".interface-interface-skeleton__header", ".edit-post-header", ".editor-header" ];
        let bottom = 0;
        selectors.forEach(sel => {
            const el = document.querySelector(sel);
            if (el) bottom = Math.max(bottom, el.getBoundingClientRect().bottom);
        });
        return Math.ceil(bottom);
    }
    swiffle_open_modal(html = "RAS", where = "side", title = "", size = "80") {
        const modal = this.shadow.querySelector(".modal" + (where === "" ? "" : "." + where));
        modal.style.width = size + "%";
        if (where === "") {
            modal.style.right = (100 - size) / 2 + "%";
        }
        const overlay = this.shadow.querySelector(".overlay" + (where === "" ? "" : "." + where));
        modal.querySelector(".modal-body-header-titre").innerHTML = title;
        modal.querySelector(".modal-content").innerHTML = html;
        const closeBtn = modal.querySelector(".modal-body-header-titre-close");
        const offset = this._swiffle_editor_toolbar_offset();
        closeBtn.style.marginTop = offset ? 50 + offset + "px" : "";
        modal.classList.add("open");
        overlay.classList.add("visible");
        document.body.classList.add("swiffle-no-scroll");
    }
    swiffle_close_modal(e) {
        const modal = this.shadow.querySelector(`.modal[data-where="${e.dataset.where}"]`);
        const overlay = this.shadow.querySelector(`.overlay[data-where="${e.dataset.where}"]`);
        modal.classList.remove("open");
        modal.style.right = "";
        modal.querySelector(".modal-content").innerHTML = "";
        overlay.classList.remove("visible");
        if (this.shadow.querySelectorAll(".overlay.visible").length === 0) {
            document.body.classList.remove("swiffle-no-scroll");
        }
    }
    swiffle_close_all_modals(e) {
        const blocks = this.ownerDocument.querySelectorAll("swiffle-grid");
        blocks.forEach(b => {
            if (b.shadowRoot) {
                const cart = b.shadowRoot.querySelectorAll(".modal.open");
                if (cart.length > 0) {
                    cart.forEach(c => {
                        c.classList.remove("open");
                    });
                    const ovl = b.shadowRoot.querySelectorAll(".overlay.visible");
                    ovl.forEach(c => {
                        c.classList.remove("visible");
                    });
                }
            }
        });
    }
    swiffle_toast(html, likeModal = false) {
        if (typeof html === "string" && html.includes("user-select:all")) {
            this.swiffle_open_modal(`<div class="swiffle-denied" style="padding:10px 4px;line-height:1.5;">${html}<p><button type="button" class="swiffle-denied-copy" style="margin-top:12px;padding:6px 14px;cursor:pointer;">${this.swiffleTop._swiffle__("Copy the address to allow")}</button></p></div>`, "", "", "50");
            const box = this.shadow.querySelector('.modal[data-where=""] .swiffle-denied');
            const url = box && box.querySelector("span");
            const btn = box && box.querySelector(".swiffle-denied-copy");
            if (url && btn) {
                const selectUrl = () => {
                    try {
                        const range = document.createRange();
                        range.selectNodeContents(url);
                        const sel = window.getSelection();
                        sel.removeAllRanges();
                        sel.addRange(range);
                    } catch (e) {}
                };
                btn.addEventListener("click", () => {
                    try {
                        navigator.clipboard.writeText(url.textContent).then(() => {
                            btn.textContent = "✔";
                        }, selectUrl);
                    } catch (e) {
                        selectUrl();
                    }
                });
            }
            return;
        }
        this.shadow.getElementById("swiffle-toast-msg").innerHTML = html;
        const toast = this.shadow.getElementById("swiffle-toast");
        toast.style.display = "block";
        const offset = this._swiffle_editor_toolbar_offset();
        toast.style.top = offset ? 20 + offset + "px" : "";
        if (likeModal === true) {
            toast.style.background = "white";
            toast.style.color = "unset";
            toast.style.minWidth = "70vw";
            toast.style.maxWidth = "80vw";
        }
        setTimeout(() => {
            const toast = this.shadow.getElementById("swiffle-toast");
            toast.style.display = "none";
            toast.style.top = "";
            toast.style.background = "#111111";
            toast.style.color = "#eeeeee";
            toast.style.minWidth = "unset";
            toast.style.maxWidth = "200px";
        }, 5e3);
    }
    swiffle_zoom_img() {
        this._listeners_zoom.forEach(fn => fn());
        this._listeners_zoom = [];
        const zoomContainer = this.shadow.querySelector(".zoom-container");
        const zoomedImage = this.shadow.getElementById("zoomed-image");
        if (!zoomContainer || !zoomedImage) return;
        this.shadow.addEventListener("resize", this._updateSizes);
        this._listeners_zoom.push(() => this.shadow.removeEventListener("resize", this._updateSizes));
        zoomContainer.addEventListener("mousemove", this._movezoom);
        this._listeners_zoom.push(() => zoomContainer.removeEventListener("mousemove", this._movezoom));
        zoomContainer.addEventListener("touchmove", this._movezoom);
        this._listeners_zoom.push(() => zoomContainer.removeEventListener("touchmove", this._movezoom));
        zoomedImage.addEventListener("touchmove", this._movezoom);
        this._listeners_zoom.push(() => zoomedImage.removeEventListener("touchmove", this._movezoom));
        zoomContainer.addEventListener("mouseleave", this._zoomMouseLeave);
        this._listeners_zoom.push(() => zoomContainer.removeEventListener("mouseleave", this._zoomMouseLeave));
        this._updateSizes();
    }
    swiffle_gallery_init(element) {
        if (element._galleryListeners) {
            element._galleryListeners.forEach(fn => fn());
        }
        element._galleryListeners = [];
        const shadow = element;
        const mainImg = shadow.querySelector(".woo_like_main-img");
        if (!mainImg) return;
        const mainWrapper = shadow.querySelector(".woo_like_main");
        const thumbs = shadow.querySelectorAll(".woo_like_thumbs div");
        const zoomBtn = shadow.querySelector(".woo_like_zoom-btn");
        const lightbox = shadow.querySelector(".woo_like_lightbox");
        const lightboxImg = shadow.querySelector(".woo_like_lightbox-img");
        const closeBtn = shadow.querySelector(".woo_like_close");
        const nextBtn = shadow.querySelector(".woo_like_next");
        const prevBtn = shadow.querySelector(".woo_like_prev");
        const originalParent = lightbox.parentNode;
        const originalNext = lightbox.nextSibling;
        let currentIndex = 0;
        let isZoomed = false;
        let zoomLevel = 1;
        let lastTapTime = 0;
        element._onThumbClick = e => {
            const thumb = e.currentTarget;
            thumbs.forEach(t => t.classList.remove("active"));
            thumb.classList.add("active");
            mainImg.src = thumb.dataset.full;
            currentIndex = [ ...thumbs ].indexOf(thumb);
        };
        element._onMainMouseMove = e => {
            const rect = mainWrapper.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width * 100;
            const y = (e.clientY - rect.top) / rect.height * 100;
            mainImg.style.transformOrigin = `${x}% ${y}%`;
            mainImg.style.transform = "scale(2)";
        };
        element._onMainMouseLeave = () => {
            mainImg.style.transform = "scale(1)";
        };
        element._onMainTouchStart = e => {
            element._touchStartX = e.changedTouches[0].clientX;
            element._touchStartY = e.changedTouches[0].clientY;
        };
        element._onMainTouchEnd = e => {
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            const deltaX = touchEndX - element._touchStartX;
            const deltaY = touchEndY - element._touchStartY;
            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
            const now = Date.now();
            const timeSinceLastTap = now - lastTapTime;
            lastTapTime = now;
            const rect = mainWrapper.getBoundingClientRect();
            const x = (touchEndX - rect.left) / rect.width * 100;
            const y = (touchEndY - rect.top) / rect.height * 100;
            if (distance < 10) {
                if (timeSinceLastTap < 300) {
                    mainImg.style.transformOrigin = `${x}% ${y}%`;
                    mainImg.style.transform = "scale(3)";
                    zoomLevel = 3;
                    isZoomed = true;
                } else {
                    if (!isZoomed) {
                        mainImg.style.transformOrigin = `${x}% ${y}%`;
                        mainImg.style.transform = "scale(2)";
                        zoomLevel = 2;
                        isZoomed = true;
                    } else {
                        mainImg.style.transform = "scale(1)";
                        zoomLevel = 1;
                        isZoomed = false;
                    }
                }
            } else {
                if (deltaX > 50) {
                    currentIndex = (currentIndex - 1 + thumbs.length) % thumbs.length;
                } else if (deltaX < -50) {
                    currentIndex = (currentIndex + 1) % thumbs.length;
                }
                const newFull = thumbs[currentIndex].dataset.full;
                mainImg.src = newFull;
                thumbs.forEach(t => t.classList.remove("active"));
                thumbs[currentIndex].classList.add("active");
                mainImg.style.transform = "scale(1)";
                zoomLevel = 1;
                isZoomed = false;
            }
        };
        element._onZoomClick = () => {
            if (this.shadow.querySelectorAll(".swiffle-card-inner.swiffle-card-flipped .woo_like_lightbox").length > 0) {
                this.shadow.prepend(lightbox);
                lightbox.classList.add("fulltop");
            }
            lightbox.classList.remove("woo_like_hidden");
            lightboxImg.src = thumbs[currentIndex].dataset.full;
            const offset = this._swiffle_editor_toolbar_offset();
            closeBtn.style.top = offset ? 20 + offset + "px" : "";
        };
        element._onCloseClick = () => {
            mainImg.style.transform = "scale(1)";
            zoomLevel = 1;
            isZoomed = false;
            lightbox.classList.add("woo_like_hidden");
            if (this.shadow.querySelectorAll(".woo_like_lightbox.fulltop").length > 0) {
                const lbtop = this.shadow.querySelector(".woo_like_lightbox.fulltop");
                if (originalNext) {
                    originalParent.insertBefore(lbtop, originalNext);
                } else {
                    originalParent.appendChild(lbtop);
                }
                lbtop.classList.remove("fulltop");
            }
        };
        element._onNextClick = () => {
            currentIndex = (currentIndex + 1) % thumbs.length;
            lightboxImg.src = thumbs[currentIndex].dataset.full;
        };
        element._onPrevClick = () => {
            currentIndex = (currentIndex - 1 + thumbs.length) % thumbs.length;
            lightboxImg.src = thumbs[currentIndex].dataset.full;
        };
        element._onLightboxTouchStart = e => {
            element._ltouchStartX = e.changedTouches[0].clientX;
        };
        element._onLightboxTouchEnd = e => {
            const ltouchEndX = e.changedTouches[0].clientX;
            const deltaX = ltouchEndX - element._ltouchStartX;
            if (Math.abs(deltaX) > 50) {
                if (deltaX > 0) {
                    prevBtn.click();
                } else {
                    nextBtn.click();
                }
            }
        };
        thumbs.forEach(thumb => {
            thumb.addEventListener("click", element._onThumbClick);
            element._galleryListeners.push(() => thumb.removeEventListener("click", element._onThumbClick));
        });
        const isTouchDevice = matchMedia("(hover: none)").matches;
        if (!isTouchDevice) {
            mainWrapper.addEventListener("mousemove", element._onMainMouseMove);
            element._galleryListeners.push(() => mainImg.removeEventListener("mousemove", element._onMainMouseMove));
            mainWrapper.addEventListener("mouseleave", element._onMainMouseLeave);
            element._galleryListeners.push(() => mainImg.removeEventListener("mouseleave", element._onMainMouseLeave));
        }
        if (isTouchDevice) {
            mainWrapper.addEventListener("touchstart", element._onMainTouchStart, {
                passive: true
            });
            element._galleryListeners.push(() => mainImg.removeEventListener("touchstart", element._onMainTouchStart));
            mainWrapper.addEventListener("touchend", element._onMainTouchEnd, {
                passive: true
            });
            element._galleryListeners.push(() => mainImg.removeEventListener("touchend", element._onMainTouchEnd));
        }
        zoomBtn.addEventListener("click", element._onZoomClick);
        element._galleryListeners.push(() => zoomBtn.removeEventListener("click", element._onZoomClick));
        closeBtn.addEventListener("click", element._onCloseClick);
        element._galleryListeners.push(() => closeBtn.removeEventListener("click", element._onCloseClick));
        nextBtn.addEventListener("click", element._onNextClick);
        element._galleryListeners.push(() => nextBtn.removeEventListener("click", element._onNextClick));
        prevBtn.addEventListener("click", element._onPrevClick);
        element._galleryListeners.push(() => prevBtn.removeEventListener("click", element._onPrevClick));
        lightbox.addEventListener("touchstart", element._onLightboxTouchStart, {
            passive: true
        });
        element._galleryListeners.push(() => lightbox.removeEventListener("touchstart", element._onLightboxTouchStart));
        lightbox.addEventListener("touchend", element._onLightboxTouchEnd, {
            passive: true
        });
        element._galleryListeners.push(() => lightbox.removeEventListener("touchend", element._onLightboxTouchEnd));
    }
    swiffle_add_ghost() {
        const container = this.shadowRoot.querySelector(".swiffle-card-container");
        if (!container) return;
        let ghost = container.querySelector(".swiffle-card-ghost");
        if (!ghost) {
            ghost = document.createElement("div");
            ghost.className = "swiffle-card swiffle-card-ghost";
            ghost.style.position = "absolute";
            ghost.style.top = "0";
            ghost.style.left = "0";
            ghost.style.zIndex = "1";
            ghost.style.transform = "translate3d(0,200vh,0)";
            container.appendChild(ghost);
        }
        ghost.style.display = "";
        ghost.style.visibility = "hidden";
        this.ghostCard = ghost;
    }
    swiffle_remove_ghost() {
        const ghost = this.shadow.querySelector(".swiffle-card-ghost");
        if (ghost) {
            ghost.innerHTML = "";
            ghost.style.visibility = "hidden";
        }
    }
    static get observedAttributes() {
        return [ "datak", "datablock", "dataf", "extra_search", "extra_sort", "extra_cats", "extra_min", "extra_max" ];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue !== newValue) {
            this.scheduleRender();
        }
    }
    swiffle_load_page(d, fullHdrFtr = true, COMMENTS_CARDID = [], SINGLE_REFFRESH = [], GROUPED_BUNDLE = [], swiffleTop) {
        const _src = this.component_attributes.cardSource || "";
        const allowedPrefixes = [ "csv:", "csvs:", "xlsx:", "rss:", "category:" ];
        const isAllowed = allowedPrefixes.some(prefix => _src.startsWith(prefix));
        const tabularPrefixes = [ "csv:", "csvs:", "xlsx:" ];
        const tabularPrefix = tabularPrefixes.find(prefix => _src.startsWith(prefix));
        const looksLikeRemoteValue = tabularPrefix && /^https?:\/\//i.test(_src.slice(tabularPrefix.length));
        if (!isAllowed || looksLikeRemoteValue) {
            d.posts = [];
            d.have_more = "n";
        }
        if (this.isRemote(true)) {
            if (this.isInEditor()) {
                window.top.postMessage({
                    type: "swiffleUnauthorizedDomainNotice"
                }, "*");
            } else {
                this.swiffle_toast(this.swiffleTop._swiffle__("Service denied"));
                d.posts = [];
                d.have_more = false;
                this.component_attributes.filterbtnshow = false;
            }
        }
        var HTML = "";
        this.have_more = d.have_more;
        if (this.component_attributes.cardSource.startsWith("csv:") || this.component_attributes.cardSource.startsWith("csvs:") || this.component_attributes.cardSource.startsWith("xlsx:") || this.component_attributes.cardSource.startsWith("gsheet:")) {
            if (Array.isArray(d.filters) && d.filters.length) {
                this._tabFilters = d.filters;
            }
            if (d.posts.length > 0 && d.posts[0]) {
                {
                    let hdr = d.posts.shift();
                    let imgcol = hdr.find(i => i.toLowerCase().startsWith("img_"));
                    let titlecol = hdr.find(i => i.toLowerCase().startsWith("tit_"));
                    let navurlcol = hdr.find(i => i.toLowerCase().startsWith("nav_"));
                    let abstractcol = hdr.find(i => !i.toLowerCase().startsWith("hidden_") && !i.toLowerCase().startsWith("flt") && !i.toLowerCase().startsWith("nav_") && !i.toLowerCase().startsWith("img_") && !i.toLowerCase().startsWith("map_") && !i.toLowerCase().startsWith("imgz_") && !i.toLowerCase().startsWith("slide") && i !== titlecol);
                    const kv = Object.fromEntries(hdr.map((key, index) => [ key, index ]));
                    const imgidx = kv[imgcol] ?? -1;
                    const titleidx = kv[titlecol];
                    const abstractidx = kv[abstractcol] ?? -1;
                    const navurlidx = kv[navurlcol] ?? -1;
                    var flowTitle = this.component_attributes.cardFlowTitle;
                    var oFlowTitle = this.component_attributes.cardFlowTitleShow ? `<div class="swiffle-card-tag">${flowTitle}</div>` : "";
                    d.posts.forEach(e => {
                        let img = e[imgidx];
                        let the_title = e[titleidx] || "";
                        let the_title_back = the_title;
                        let oAbstract = "";
                        if (this.component_attributes.cardAbstractShow) {
                            if (this.component_attributes.cardClick === "none") {
                                oAbstract = `<div>${e[abstractidx] || ""}</div>`;
                            } else {
                                oAbstract = `<div class="swiffle-summary">${e[abstractidx] || ""}</div>`;
                            }
                        }
                        let lslides = [];
                        let lslidezooms = [];
                        let lslidefulls = [];
                        let firstSlideIdx = null;
                        let firstSlideZoomIdx = null;
                        let firstSlideFullIdx = null;
                        let backBlocks = [];
                        hdr.forEach((col, idx) => {
                            const lower = col.toLowerCase();
                            const val = e[idx];
                            if (!val) return;
                            if (col === imgcol || col === titlecol || col === abstractcol || col === navurlcol || lower.startsWith("hidden_") || lower.startsWith("flt_")) return;
                            let html = "";
                            if (lower.startsWith("slide_")) {
                                lslides.push(encodeURI(val));
                                if (firstSlideIdx === null) firstSlideIdx = idx;
                                return;
                            }
                            if (lower.startsWith("slidezoom_")) {
                                lslidezooms.push(encodeURI(val));
                                if (firstSlideZoomIdx === null) firstSlideZoomIdx = idx;
                                return;
                            }
                            if (lower.startsWith("slidefull_")) {
                                lslidefulls.push(encodeURI(val));
                                if (firstSlideFullIdx === null) firstSlideFullIdx = idx;
                                return;
                            }
                            if (lower.startsWith("map_")) {
                                this.MAP += 1;
                                const MAP = this.MAP;
                                const _swiffleMapAddress = JSON.stringify(String(val)).replace(/</g, "\\u003C").replace(/>/g, "\\u003E").replace(/&/g, "&amp;").replace(/'/g, "&#39;");
                                const _swiffleMapTitle = JSON.stringify(String(the_title)).replace(/</g, "\\u003C").replace(/>/g, "\\u003E").replace(/&/g, "&amp;").replace(/'/g, "&#39;");
                                const iframeHTML = `\n                                    <iframe style="width:100%;height:calc(${this.component_attributes.cardHeight} * .6);\n                                                border:0;overflow:hidden;"\n                                            srcdoc='<!DOCTYPE html>\n                            <html>\n                            <head>\n                                <title>Carte OpenStreetMap</title>\n                                <link rel="stylesheet" href="${this._swiffleCssBase}vendor/leaflet.css"/>\n                                <script src="${this._swiffleJsBase}vendor/leaflet/leaflet.js"><\/script>\n                                <style>\n                                    body {overflow:hidden;padding:0;margin:0;border:0;}\n                                    .leaflet-container {\n                                        padding:0;margin:0;border:0;\n                                        height: calc(${this.component_attributes.cardHeight} * .6);\n                                        width: 100%;\n                                    }\n                                    #fallback_${MAP} {\n                                        text-align:center;\n                                        padding:1em;\n                                        font-family:sans-serif;\n                                        height: calc(${this.component_attributes.cardHeight} * .6);\n                                        width: 100%;\n                                    }\n                                </style>\n                            </head>\n                            <body>\n                                <div id="map_${MAP}"></div>\n                                <div id="fallback_${MAP}"></div>\n\n                                <script>\n                                    const address = ${_swiffleMapAddress};\n                                    const title = ${_swiffleMapTitle};\n\n                                    async function getCoordinates(address) {\n                                        const url = "https://nominatim.openstreetmap.org/search?format=json&q=" + encodeURIComponent(address);\n                                        try {\n                                            const response = await fetch(url);\n                                            const data = await response.json();\n                                            return data.length > 0 ? { lat: data[0].lat, lon: data[0].lon } : null;\n                                        } catch (error) {\n                                            return null;\n                                        }\n                                    }\n\n                                    // Inside a page builder editor the map document has no address of\n                                    // its own, so OpenStreetMap refuses its tiles (no Referer, "Access\n                                    // blocked" image instead of an error). There, show the map embed\n                                    // hosted by OpenStreetMap itself, which loads its own tiles.\n                                    const inEditor = ${this.isInEditor() ? "true" : "false"};\n                                    function switchToOsmEmbed(coords) {\n                                        const fallback = document.getElementById("fallback_${MAP}");\n                                        document.getElementById("map_${MAP}").style.display = "none";\n                                        fallback.style.display = "block";\n                                        fallback.style.padding = "0";\n                                        const lat = parseFloat(coords.lat), lon = parseFloat(coords.lon), d = 0.01;\n                                        const url = "https://www.openstreetmap.org/export/embed.html?bbox=" + (lon - d) + "," + (lat - d) + "," + (lon + d) + "," + (lat + d) + "&layer=mapnik&marker=" + lat + "," + lon;\n                                        fallback.innerHTML = "<iframe width=\\"100%\\" height=\\"100%\\" frameborder=\\"0\\" src=\\"" + url + "\\"></iframe>";\n                                    }\n\n                                    function switchToUmap(address, coords = null) {\n                                        const fallback = document.getElementById("fallback_${MAP}");\n                                        const mapDiv = document.getElementById("map_${MAP}");\n                                        mapDiv.style.display = "none";\n                                        fallback.style.display = "block";\n\n                                        let iframeURL = "https://umap.openstreetmap.fr/fr/map/?scaleControl=false&miniMap=false&scrollWheelZoom=false&allowEdit=false&moreControl=false&datalayersControl=false";\n                                        if (coords) {\n                                            iframeURL += "#16/" + coords.lat + "/" + coords.lon;\n                                        }\n\n                                        fallback.innerHTML = "<iframe width=\\"100%\\" height=\\"100%\\" frameborder=\\"0\\" allowfullscreen src=\\"" + iframeURL + "\\"></iframe>";\n                                    }\n\n                                    async function initMap() {\n                                        let coords = null;\n\n                                        if (/^-?\\d{1,3}\\.\\d+,\\s*-?\\d{1,3}\\.\\d+$/.test(address)) {\n                                            const parts = address.split(",");\n                                            const lat = parseFloat(parts[0]);\n                                            const lon = parseFloat(parts[1]);\n                                            coords = { lat: lat, lon: lon };\n                                        } else {\n                                            coords = await getCoordinates(address);\n                                        }\n\n                                        if (coords && inEditor) {\n                                            switchToOsmEmbed(coords);\n                                            return;\n                                        }\n                                        if (coords) {\n                                            try {\n                                                var map = L.map("map_${MAP}").setView([coords.lat, coords.lon], 16);\n                                                var tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {\n                                                    attribution: "&copy; OpenStreetMap contributors"\n                                                });\n\n                                                tileLayer.on("tileerror", function() {\n                                                    switchToUmap(address, coords);\n                                                });\n\n                                                tileLayer.addTo(map);\n                                                L.marker([coords.lat, coords.lon]).addTo(map).bindPopup((function(s){var d=document.createElement("div");d.textContent=s;return d.innerHTML;})(title)).openPopup();\n\n                                                setTimeout(function() {\n                                                    map.invalidateSize();\n                                                }, 500);\n\n                                            } catch (err) {\n                                                switchToUmap(address, coords);\n                                            }\n                                        } else {\n                                            switchToUmap(address, coords);\n                                        }\n                                    }\n\n                                    initMap();\n                                <\/script>\n                            </body>\n                            </html>'>\n                                    </iframe>\n                                `;
                                html += `\n                                    <div class="custom_container" style="text-align:center;height:220px;">\n                                        <span data-map="${this.bx(iframeHTML)}" data-loadedmap="0"></span>\n                                    </div>\n                                `;
                                backBlocks.push({
                                    idx: idx,
                                    html: html
                                });
                                return;
                            }
                            if (lower.startsWith("img_")) {
                                html += `\n                                    <div data-full="${encodeURI(val)}" class="custom_container" style="height:unset;">\n                                        <img data-loadedf="0" data-full="${encodeURI(val)}"\n                                            style="width:100%;height:auto;" src="">\n                                    </div>\n                                `;
                                backBlocks.push({
                                    idx: idx,
                                    html: html
                                });
                                return;
                            }
                            if (lower.startsWith("imgz_")) {
                                if (this.swiffle_isPhoneSize) {
                                    html += `\n                                        <div class="custom_container">\n                                            <div class="slide"\n                                                data-image="${encodeURI(val)}"\n                                                data-loaded="0"\n                                                style="background-size: cover;background-position: center center;height:100%;width:100%;position:relative;">\n                                                <button class="woo_like_zoom custom_fs no-flip" aria-label="Zoom">\n                                                    <svg class="woo_like_zoom-icon custom_fs no-flip"\n                                                        viewBox="0 0 24 24" width="24" height="24"\n                                                        fill="none" stroke="black" stroke-width="2"\n                                                        stroke-linecap="round" stroke-linejoin="round">\n                                                        <circle cx="11" cy="11" r="8" class="custom_fs no-flip"></circle>\n                                                        <line x1="21" y1="21" x2="16.65" y2="16.65" class="custom_fs no-flip"></line>\n                                                    </svg>\n                                                </button>\n                                            </div>\n                                        </div>\n                                    `;
                                } else {
                                    html += `\n                                        <div class="custom_container">\n                                            <div class="slide"\n                                                style="background-image: url(${encodeURI(val)});\n                                                        background-size: cover;\n                                                        background-position: center center;\n                                                        height:100%;width:100%;position:relative;">\n                                                <button class="woo_like_zoom custom_fs no-flip" aria-label="Zoom">\n                                                    <svg class="woo_like_zoom-icon custom_fs no-flip"\n                                                        viewBox="0 0 24 24" width="24" height="24"\n                                                        fill="none" stroke="black" stroke-width="2"\n                                                        stroke-linecap="round" stroke-linejoin="round">\n                                                        <circle cx="11" cy="11" r="8" class="custom_fs no-flip"></circle>\n                                                        <line x1="21" y1="21" x2="16.65" y2="16.65" class="custom_fs no-flip"></line>\n                                                    </svg>\n                                                </button>\n                                            </div>\n                                        </div>\n                                    `;
                                }
                                backBlocks.push({
                                    idx: idx,
                                    html: html
                                });
                                return;
                            }
                            if (lower.startsWith("imgzfs_")) {
                                if (this.swiffle_isPhoneSize) {
                                    html += `\n                                        <div class="custom_container">\n                                            <div class="slide"\n                                                data-image="${encodeURI(val)}"\n                                                data-loaded="0"\n                                                style="background-size: cover;background-position: center center;height:100%;width:100%;position:relative;">\n                                                <button class="woo_like_zoom swiffle-btn-zoom-g no-flip" aria-label="Zoom">\n                                                    <svg class="woo_like_zoom-icon swiffle-btn-zoom-g no-flip"\n                                                        viewBox="0 0 24 24" width="24" height="24"\n                                                        fill="none" stroke="black" stroke-width="2"\n                                                        stroke-linecap="round" stroke-linejoin="round">\n                                                        <circle cx="11" cy="11" r="8" class="swiffle-btn-zoom-g no-flip"></circle>\n                                                        <line x1="21" y1="21" x2="16.65" y2="16.65" class="swiffle-btn-zoom-g no-flip"></line>\n                                                    </svg>\n                                                </button>\n                                            </div>\n                                        </div>\n                                    `;
                                } else {
                                    html += `\n                                        <div class="custom_container">\n                                            <div class="slide"\n                                                style="background-image: url(${encodeURI(val)});\n                                                        background-size: cover;\n                                                        background-position: center center;\n                                                        height:100%;width:100%;position:relative;">\n                                                <button class="woo_like_zoom swiffle-btn-zoom-g no-flip" aria-label="Zoom">\n                                                    <svg class="woo_like_zoom-icon swiffle-btn-zoom-g no-flip"\n                                                        viewBox="0 0 24 24" width="24" height="24"\n                                                        fill="none" stroke="black" stroke-width="2"\n                                                        stroke-linecap="round" stroke-linejoin="round">\n                                                        <circle cx="11" cy="11" r="8" class="swiffle-btn-zoom-g no-flip"></circle>\n                                                        <line x1="21" y1="21" x2="16.65" y2="16.65" class="swiffle-btn-zoom-g no-flip"></line>\n                                                    </svg>\n                                                </button>\n                                            </div>\n                                        </div>\n                                    `;
                                }
                                backBlocks.push({
                                    idx: idx,
                                    html: html
                                });
                                return;
                            }
                            html += `<div class="swiffle-block-back ${this.swiffle_col_class(col)}">${val}</div>`;
                            backBlocks.push({
                                idx: idx,
                                html: html
                            });
                        });
                        const HTMLgal4 = this.makeSlider("slide", lslides);
                        const HTMLgal5 = this.makeSlider("slidezoom", lslidezooms);
                        const HTMLgal6 = this.makeSlider("slidefull", lslidefulls);
                        let moreHTML = "";
                        hdr.forEach((col, idx) => {
                            const lower = col.toLowerCase();
                            if (col === imgcol || col === titlecol || col === abstractcol || col === navurlcol || lower.startsWith("hidden_") || lower.startsWith("flt_")) return;
                            if (idx === firstSlideIdx && HTMLgal4) moreHTML += HTMLgal4;
                            if (idx === firstSlideZoomIdx && HTMLgal5) moreHTML += HTMLgal5;
                            if (idx === firstSlideFullIdx && HTMLgal6) moreHTML += HTMLgal6;
                            backBlocks.filter(b => b.idx === idx).forEach(b => moreHTML += b.html);
                        });
                        let caction = this.component_attributes.cardClick;
                        let curl = "";
                        const toNewTab = this.component_attributes.cardClick === "navigateurlnew";
                        let navValue = navurlidx > -1 ? String(e[navurlidx] ?? "").trim() : "";
                        if (/^\s*(javascript|data|vbscript):/i.test(navValue)) navValue = "";
                        if (navValue !== "") {
                            caction = toNewTab ? "navigatenew" : "navigate";
                            curl = navValue.replace(/&(?!#?\w+;)/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
                        } else if (this.component_attributes.cardClick.startsWith("navigateurl") && this.component_attributes.cardNavUrl.length > 0) {
                            caction = toNewTab ? "navigatenew" : "navigate";
                            curl = this.component_attributes.cardNavUrl;
                        }
                        if (navurlidx > -1 || caction === "navigate" || caction === "navigatenew") {
                            moreHTML = "";
                        }
                        let title1 = "", title2 = "";
                        const alt_title = the_title;
                        if (this.component_attributes.cardContentOnly && this.component_attributes.cardClick !== "none") {
                            the_title = `${the_title}<span class="swiffle-content-only-badge">→</span>`;
                        }
                        if (this.component_attributes.cardTitleOverPicture) {
                            title1 = `\n                                <div class="swiffle-card-title swiffle-over-picture"\n                                    style="margin-bottom: calc(${this.component_attributes.cardRadiusPxl}px * .30);">\n                                    ${the_title}\n                                </div>`;
                        } else {
                            title2 = `<div class="swiffle-card-title"><b>${the_title}</b></div>`;
                        }
                        HTML += `\n                            <div class="swiffle-card">\n                                <div class="swiffle-card-inner ${caction.split("/")[0] == "modal" ? "doModal" : ""}"\n                                    data-action="${caction}" data-nav="${curl}">\n                                    \n                                    <div class="swiffle-card-front ${this.component_attributes.cardIconShow ? "icon" : ""}"\n                                        style="${this.component_attributes.cardContentOnly ? "background-color:transparent!important;box-shadow:unset;" : ""}">\n                                        <div class="swiffle-card-body">\n                                            <div class="swiffle-u-card-header">\n                                                <img src="${img}" alt="${alt_title}">\n                                                ${title1}\n                                            </div>\n                                            <div class="swiffle-u-card-body">\n                                                ${title2}\n                                                ${oFlowTitle}\n                                                ${oAbstract}\n                                            </div>\n                                        </div>\n                                    </div>\n\n                                    <div class="swiffle-card-back">\n                                        <div class="swiffle-card-title-back">${the_title_back}</div>\n                                        ${moreHTML}\n                                        <br><br><br><br>\n                                    </div>\n                                </div>\n                            </div>\n                        `;
                    });
                }
            }
        }
        if (this.component_attributes.cardSource.startsWith("rss:")) {
            d.posts.forEach(e => {
                var video = "";
                if (e.video) {
                    video = e.video;
                }
                var btn = "";
                if (this.component_attributes.cardNavShow == true && e.url) {
                    const btnLabel = video ? swiffleTop._swiffle__("Watch on YouTube") : swiffleTop._swiffle__("Visit Site");
                    btn = `<a href="${e.url}" target="_blank" rel="noopener" class="swiffle-btn no-flip">${btnLabel}</a>`;
                }
                var flowTitle = this.component_attributes.cardFlowTitle.trim() == "" ? e.tag : this.component_attributes.cardFlowTitle;
                var oFlowTitle = "";
                if (this.component_attributes.cardFlowTitleShow == true) {
                    oFlowTitle = `<div class="swiffle-card-tag">${flowTitle}</div>`;
                }
                var oAbstract = "";
                if (this.component_attributes.cardAbstractShow == true) {
                    if (this.component_attributes.cardClick === "none") {
                        oAbstract = `<div>${e.description}</div>`;
                    } else {
                        oAbstract = `<div class="swiffle-summary">${e.description}</div>`;
                    }
                }
                var author = "";
                if (e.author_display && e.author_display.length > 1) {
                    author = e.author_display;
                }
                var title1 = "", title2 = "";
                const cleantitle = String(e.title).replace(/&(?!#?\w+;)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
                var frontTitle = cleantitle;
                if (this.component_attributes.cardContentOnly == true && this.component_attributes.cardClick !== "none") {
                    frontTitle = `${cleantitle}<span class="swiffle-content-only-badge">→</span>`;
                }
                if (this.component_attributes.cardTitleOverPicture == true) {
                    title1 = `<div style="margin-bottom: calc( ${this.component_attributes.cardRadiusPxl}px * .30 );" class="swiffle-card-title swiffle-over-picture">${frontTitle}</div>`;
                } else {
                    title2 = `<div class="swiffle-card-title"><b>${frontTitle}</b></div>`;
                }
                HTML += `\n                <div class="swiffle-card">\n                    <div class="swiffle-card-inner ${this.component_attributes.cardClick.split("/")[0] == "modal" ? "doModal" : ""}" data-action="${this.component_attributes.cardClick}" data-nav="${e.url}">\n                        <div class="swiffle-card-front ${this.component_attributes.cardIconShow == true ? "icon" : ""}" style="${this.component_attributes.cardContentOnly == true ? "background-color:transparent!important;box-shadow:unset;" : ""}">\n                            <div class="swiffle-card-body">\n                                <div class="swiffle-u-card-header">\n                                    <img src="${e.img}" alt="${cleantitle}">\n                                    ${title1}\n                                </div>\n                                <div class="swiffle-u-card-body">\n                                    ${title2}\n                                    ${oFlowTitle}\n                                    ${oAbstract}\n                                </div>\n                            </div>\n                        </div>\n                        <div class="swiffle-card-back">\n                            <div class="swiffle-card-title-back">${cleantitle}</div>\n                            ${video}\n                            ${e.description ? `<div class="adjust swiffle-rss-text">${e.description}</div>` : ""}\n                            ${video ? "" : `<img src="" data-full="${e.img}" data-loadedf="0" alt="${cleantitle}" style="width:100%;">`}\n                            <div class="swiffle-author">\n                                ${e.source_logo ? `<img class="swiffle-author-logo" src="${e.source_logo}" alt="">` : ""}\n                                <span class="swiffle-author-name">${e.author_display}</span>\n                            </div>\n                            ${btn}\n                        </div>\n                    </div>\n                </div>\n                `;
            });
        }
        if (this.component_attributes.cardSource.startsWith("category:")) {
            let X = this.bxd(d.site_header);
            let X1 = X.replace(/.x3C/g, "<").replace(/\t/g, "").replace(/:root{/g, ":host{").replace(/\bhtml\s*{/g, ":host{").replace(/\bbody\s*{/g, ":host{");
            let X2 = document.createElement("span");
            X2.innerHTML = X1;
            if (fullHdrFtr == false) {
                X2.querySelectorAll("[id]").forEach(se => {
                    if (this.shadow.querySelectorAll(`#${se.id}`).length > 0) {
                        se.remove();
                    }
                });
                X2.querySelectorAll("[href").forEach(se => {
                    if (this.shadow.querySelectorAll(`[href='${se.href}']`).length > 0) {
                        se.remove();
                    }
                });
            }
            X2.querySelectorAll("meta,title,.swiffle-only").forEach(se => {
                se.remove();
            });
            const _swfBase = u => {
                try {
                    return new URL(u).pathname.split("/").pop();
                } catch (e) {
                    return u;
                }
            };
            X2.querySelectorAll("script").forEach(oldScript => {
                if (oldScript.src) {
                    const base = _swfBase(oldScript.src);
                    const already = [ ...document.querySelectorAll("script[src]") ].some(s => _swfBase(s.src) === base);
                    if (!already) {
                        const newScript = document.createElement("script");
                        newScript.src = oldScript.src;
                        newScript.async = false;
                        document.head.appendChild(newScript);
                    }
                } else if (!this._isWP && oldScript.textContent.trim()) {
                    const _ic = oldScript.textContent.trim();
                    const hash = "swi" + this.bx(_ic.slice(0, 256));
                    if (!document.head.querySelector(`script[data-swk='${hash}']`)) {
                        const newScript = document.createElement("script");
                        newScript.textContent = _ic;
                        newScript.dataset.swk = hash;
                        document.head.appendChild(newScript);
                    }
                }
                oldScript.remove();
            });
            HTML += X2.innerHTML;
            d.posts.forEach(p => {
                var img = "";
                switch (this.component_attributes.cardimgsize) {
                  case "large":
                    img = p.img == false ? "" : `<img src="${p.img}" alt="${p.title}" />`;
                    break;

                  case "medium":
                    img = p.img == false ? "" : `<img src="${p.img_medium}" alt="${p.title}" />`;
                    break;

                  case "thumbnail":
                    img = p.img == false ? "" : `<img src="${p.img_thumbnail}" alt="${p.title}" />`;
                    break;
                }
                var rawContent = document.createElement("span");
                rawContent.innerHTML = p.content;
                var flowTitle = this.component_attributes.cardFlowTitle.trim() == "" ? p.category : this.component_attributes.cardFlowTitle;
                var oFlowTitle = "";
                if (this.component_attributes.cardFlowTitleShow == true) {
                    oFlowTitle = `<div class="swiffle-card-tag">${flowTitle}</div>`;
                }
                var oAbstract = "";
                if (this.component_attributes.cardAbstractShow == true) {
                    if (this.component_attributes.cardClick === "none") {
                        oAbstract = `<div>${p.content}</div>`;
                    } else {
                        oAbstract = `<div class="swiffle-summary">${rawContent.innerText}</div>`;
                    }
                }
                var title1 = "", title2 = "";
                var frontTitle = p.title;
                if (this.component_attributes.cardContentOnly == true && this.component_attributes.cardClick !== "none") {
                    frontTitle = `${p.title}<span class="swiffle-content-only-badge">→</span>`;
                }
                if (this.component_attributes.cardTitleOverPicture == true) {
                    title1 = `<div style="margin-bottom: calc( ${this.component_attributes.cardRadiusPxl}px * .30 );" class="swiffle-card-title swiffle-over-picture">${frontTitle}</div>`;
                } else {
                    title2 = `<div class="swiffle-card-title"><b>${frontTitle}</b></div>`;
                }
                var caction = this.component_attributes.cardClick;
                var curl = p.url;
                if (this.component_attributes.cardClick.startsWith("navigateurl") && p.navurl) {
                    caction = "navigate";
                    if (this.component_attributes.cardClick === "navigateurlnew") {
                        caction = "navigatenew";
                    }
                    curl = p.navurl;
                }
                HTML += `\n                <div class="swiffle-card">\n                    <div class="swiffle-card-inner ${this.component_attributes.cardClick.split("/")[0] == "modal" ? "doModal" : ""}" data-action="${caction}" data-nav="${curl}">\n                        <div class="swiffle-card-front ${this.component_attributes.cardIconShow == true ? "icon" : ""}" style="${this.component_attributes.cardContentOnly == true ? "background-color:transparent!important;box-shadow:unset;" : ""}">\n                            <div class="swiffle-card-body">\n                                <div class="swiffle-u-card-header">\n                                    ${img}\n                                    ${title1}\n                                </div>\n                                <div class="swiffle-u-card-body">\n                                    ${title2}\n                                    ${oFlowTitle}\n                                    ${oAbstract}\n                                </div>\n                            </div>\n                        </div>\n                        <div class="swiffle-card-back">\n                            <div class="swiffle-card-title-back">${p.title}</div>\n                                <p>${p.content}</p>\n                            <span class="COMMENT_${p.ID}"></span>\n                        </div>\n                    </div>\n                </div>\n                `;
                if (this.component_attributes.blockShowComments == true) {
                    COMMENTS_CARDID.push(p.ID);
                }
            });
            if (d.site_footer) {
                const Xf = this.bxd(d.site_footer);
                const decoded = Xf.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
                const tmp = document.createElement("div");
                tmp.innerHTML = decoded;
                tmp.querySelectorAll("script").forEach(oldScript => {
                    if (oldScript.src) {
                        const base = oldScript.src.split("/").pop();
                        const exists = [ ...document.querySelectorAll("script[src]") ].some(s => s.src.split("/").pop() === base);
                        if (!exists) {
                            const newScript = document.createElement("script");
                            newScript.src = oldScript.src;
                            newScript.async = false;
                            document.head.appendChild(newScript);
                        }
                    }
                });
            }
            requestAnimationFrame(() => {
                this.shadow.querySelectorAll(".wp-block-gallery").forEach(gallery => {
                    if (gallery.dataset.swiffleGalleryFixed) return;
                    const match = [ ...gallery.classList ].find(c => c.startsWith("columns-"));
                    const cols = match ? parseInt(match.split("-")[1]) : 3;
                    gallery.style.cssText += `;display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px;`;
                    gallery.querySelectorAll("figure.wp-block-image, figure.wp-block-gallery-item, li.blocks-gallery-item").forEach(fig => {
                        fig.style.cssText += ";margin:0;width:100%;";
                        const imgEl = fig.querySelector("img");
                        if (imgEl) imgEl.style.cssText += ";width:100%;height:auto;display:block;";
                    });
                    gallery.dataset.swiffleGalleryFixed = "1";
                });
            });
        }
        return HTML;
    }
    swiffle_endSwipe(target) {
        const doc = this.ownerDocument;
        const topWin = this.swiffleTop || window;
        doc.body.classList.remove("swiffle-no-scroll");
        doc.body.style.position = "";
        doc.body.style.top = "";
        doc.body.style.width = "";
        if (this.memoScroll !== null && this.memoScroll !== undefined) {
            const y = parseInt(this.memoScroll, 10);
            topWin.scrollTo(0, y);
            this.memoScroll = null;
        }
        if (this.preventTouchScroll) {
            doc.removeEventListener("touchmove", this.preventTouchScroll);
            this.preventTouchScroll = null;
        }
        const containerFluid = this.findUpTag(target, "swiffle-container-fluid");
        if (containerFluid) {
            containerFluid.classList.remove("swiffle-swipe-cards-overlay");
        }
        this.shadowRoot.host.classList.remove("swiffle-full-mode");
        const topel = this.findUpTag(target, "swiffle-card-container");
        if (!topel) return;
        topel.classList.remove("swiffle-card-swipable", "swiffle-card-swipable-full");
        const cards = topel.querySelectorAll(".swiffle-card");
        cards.forEach(card => {
            card.classList.remove("swipable", "viewed");
            card.style.position = "";
            card.style.top = "";
            card.style.left = "";
            card.style.transform = "";
            card.style.zIndex = "";
            card.style.transitionDuration = "";
            card.style.marginTop = "";
            card.style.marginLeft = "";
            const inner = card.querySelector(".swiffle-card-inner");
            if (inner && !inner.classList.contains("more")) {
                inner.classList.remove("swiffle-card-flipped");
            }
            if (card.style.display !== "none") {
                card.style.visibility = "visible";
            }
        });
        this.swiffle_remove_ghost();
        this.cards.forEach(card => {
            card.style.position = "";
            card.style.top = "";
            card.style.left = "";
        });
        this.currentIndex = 0;
    }
    swiffle_toFluid(target) {
        const topel = this.findUpTag(target, "swiffle-card-container");
        if (topel !== null) {
            this.swiffle_endSwipe(target);
            topel.classList.remove("auto-overflow-scroll");
            this.activeLayout = "fluid";
            if (this.ghostCard) {
                this.ghostCard.style.display = "none";
            }
        }
    }
    swiffle_toLine(target) {
        const topel = this.findUpTag(target, "swiffle-card-container");
        if (topel !== null) {
            this.swiffle_endSwipe(target);
            topel.classList.add("auto-overflow-scroll");
            this.activeLayout = "line";
        }
    }
    swiffle_toSwipe(target, reset = true, fullMode = false) {
        const doc = this.ownerDocument;
        const conte = this.findUpTag(target, "swiffle-container-fluid");
        if (reset === true) {
            this.swiffle_endSwipe(target);
        }
        const proceedWithSwipeSetup = () => {
            if (fullMode === true && reset === true) {
                doc.body.classList.add("swiffle-no-scroll");
                doc.body.style.position = "fixed";
                doc.body.style.top = `-${this.memoScroll || 0}px`;
                doc.body.style.width = "100%";
            }
            if (fullMode === true && !this.preventTouchScroll) {
                this.preventTouchScroll = e => {
                    const path = e.composedPath();
                    const isInsideModal = path.some(el => el instanceof Element && (el.classList.contains("modal") && el.classList.contains("open") || el.classList.contains("swiffle-card-back")));
                    const isSwipeActive = this.activeLayout === "swipe" || this.activeLayout === "swipefull";
                    if (isInsideModal || !isSwipeActive) return;
                    e.preventDefault();
                };
                doc.addEventListener("touchmove", this.preventTouchScroll, {
                    passive: false
                });
            }
            if (fullMode === true && reset === true) {
                if (conte) conte.classList.add("swiffle-swipe-cards-overlay");
                this.shadowRoot.host.style.setProperty("--swiffle-cardHeight", "85vh");
                this.shadowRoot.host.style.setProperty("--swiffle-cardWidth", "60vh");
                this.shadowRoot.host.style.setProperty("--swiffle-cardWidthMax", "90vw");
            }
            const topel = this.shadowRoot.querySelector(".swiffle-card-container");
            if (!topel) return;
            this.swiffle_refreshCards();
            if (!this.cards.length) return;
            this.activeLayout = fullMode ? "swipefull" : "swipe";
            this.swiffle_toSwipe_continueCardStack(topel, fullMode, conte);
        };
        if (fullMode === true && reset === true) {
            const topWinForMemo = this.swiffleTop || window;
            this.memoScroll = topWinForMemo.scrollY || doc.documentElement.scrollTop;
        }
        if (this._isSafariIOS && fullMode === true) {
            const topWin = this.swiffleTop || window;
            topWin.scrollTo(topWin.scrollX || 0, 0);
            requestAnimationFrame(() => {
                requestAnimationFrame(proceedWithSwipeSetup);
            });
        } else {
            proceedWithSwipeSetup();
        }
    }
    swiffle_toSwipe_continueCardStack(topel, fullMode, conte) {
        this.cards.forEach(card => {
            card.style.position = "absolute";
            card.style.top = "0";
            card.style.left = "0";
        });
        topel.classList.remove("swiffle-card-swipable", "swiffle-card-swipable-full", "auto-overflow-scroll");
        topel.classList.add(fullMode ? "swiffle-card-swipable-full" : "swiffle-card-swipable");
        let idx = this.cards.findIndex(c => !c.classList.contains("viewed"));
        if (idx === -1) idx = 0;
        this.currentIndex = idx;
        this.cards.forEach((card, i) => {
            card.classList.remove("swipable");
            card.style.transitionDuration = "";
            card.style.marginTop = "";
            card.style.marginLeft = "";
            if (i < this.currentIndex) {
                card.classList.add("viewed");
                card.style.transform = "translate3d(0,200vh,0)";
                card.style.zIndex = 1;
            } else if (i === this.currentIndex) {
                card.classList.remove("viewed");
                card.style.transform = "translate3d(0,0,0)";
                card.style.zIndex = 3;
                card.classList.add("swipable");
            } else if (i === this.currentIndex + 1) {
                card.classList.remove("viewed");
                card.style.transform = "translate3d(0,0,0)";
                card.style.zIndex = 2;
            } else {
                card.classList.remove("viewed");
                card.style.transform = "translate3d(0,200vh,0)";
                card.style.zIndex = 1;
            }
        });
        if (conte) this.swiffle_add_ghost();
    }
    swiffle_onSwipeSuccess(direction = "forward") {
        if (this.swiffle_swipeEnding) return;
        this.swiffle_swipeEnding = true;
        clearTimeout(this._swipeEndingWatchdog);
        this._swipeEndingWatchdog = setTimeout(() => {
            if (this.swiffle_swipeEnding) {
                console.warn("Swiffle: swipeEnding lock force-released by the watchdog (500ms) — an unhandled exit path likely still exists.");
                this.swiffle_swipeEnding = false;
            }
        }, 500);
        try {
            const container = this.shadowRoot.querySelector(".swiffle-card-container");
            if (!container || !this.cards.length) {
                this.swiffle_swipeEnding = false;
                clearTimeout(this._swipeEndingWatchdog);
                return;
            }
            const active = this.cards[this.currentIndex];
            if (!active) {
                this.swiffle_swipeEnding = false;
                clearTimeout(this._swipeEndingWatchdog);
                return;
            }
        } catch (err) {
            console.error("Swiffle: error in swiffle_onSwipeSuccess, lock released to avoid a deadlock.", err);
            this.swiffle_swipeEnding = false;
            clearTimeout(this._swipeEndingWatchdog);
            return;
        }
        setTimeout(() => {
            try {
                const active = this.cards[this.currentIndex];
                if (active) {
                    active.style.visibility = "hidden";
                }
                if (direction === "forward" && this.currentIndex < this.cards.length - 1) {
                    this.currentIndex++;
                } else if (direction === "backward" && this.currentIndex > 0) {
                    this.currentIndex--;
                }
                this.swiffle_updateStack();
                const newActive = this.cards[this.currentIndex];
                if (newActive) {
                    newActive.style.visibility = "visible";
                }
                if (this.ghostCard) {
                    this.ghostCard.style.visibility = "hidden";
                    this.ghostCard.style.transform = "translate3d(0,200vh,0)";
                    const nextIndex = this.currentIndex + 1;
                    const nextCard = this.cards[nextIndex];
                    if (nextCard) {
                        nextCard.style.visibility = "visible";
                    }
                }
            } catch (err) {
                console.error("Swiffle: error while finalizing the swipe, lock released to avoid a deadlock.", err);
            } finally {
                this.swiffle_swipeEnding = false;
                clearTimeout(this._swipeEndingWatchdog);
            }
        }, 3);
    }
    swiffle_onSwipeCancel() {
        const container = this.shadowRoot.querySelector(".swiffle-card-container");
        if (!container || !this.cards.length) return;
        const active = this.cards[this.currentIndex];
        if (!active) return;
        active.style.transitionDuration = ".3s";
        active.style.marginLeft = "0";
        active.style.marginTop = "0";
        active.style.left = "0";
        active.style.top = "0";
        active.style.transform = "translate3d(0,0,0) rotate(0deg)";
        active.style.zIndex = 3;
        this.cards.forEach((card, i) => {
            card.style.left = "";
            card.style.top = "";
            if (i < this.currentIndex) {
                card.classList.add("viewed");
                card.style.transform = "translate3d(0,200vh,0)";
                card.style.zIndex = 1;
            } else if (i === this.currentIndex) {
                card.classList.remove("viewed");
                card.style.transform = "translate3d(0,0,0)";
                card.style.zIndex = 3;
                card.classList.add("swipable");
            } else if (i === this.currentIndex + 1) {
                card.classList.remove("viewed");
                card.style.transform = "translate3d(0,0,0)";
                card.style.zIndex = 2;
            } else {
                card.classList.remove("viewed");
                card.style.transform = "translate3d(0,200vh,0)";
                card.style.zIndex = 1;
            }
        });
        if (this.ghostCard) {
            this.ghostCard.style.visibility = "hidden";
            this.ghostCard.style.transform = "translate3d(0,200vh,0)";
            const nextIndex = this.currentIndex + 1;
            const nextCard = this.cards[nextIndex];
            if (nextCard) {
                nextCard.style.visibility = "visible";
            }
        }
        setTimeout(() => {
            active.style.transitionDuration = "";
        }, 300);
        this.swiffle_sw_initEvt = {};
    }
    swiffle_updateStack() {
        const container = this.shadowRoot.querySelector(".swiffle-card-container");
        if (!container || !this.cards.length) return;
        this.cards.forEach((card, i) => {
            card.classList.remove("swipable");
            card.style.transitionDuration = "";
            card.style.marginLeft = "";
            card.style.marginTop = "";
            card.style.left = "";
            card.style.top = "";
            card.style.visibility = "visible";
            if (i < this.currentIndex) {
                card.classList.add("viewed");
                card.style.transform = "translate3d(0,200vh,0)";
                card.style.zIndex = 1;
            } else if (i === this.currentIndex) {
                card.classList.remove("viewed");
                card.style.transform = "translate3d(0,0,0)";
                card.style.zIndex = 3;
                card.classList.add("swipable");
            } else if (i === this.currentIndex + 1) {
                card.classList.remove("viewed");
                card.style.transform = "translate3d(0,0,0)";
                card.style.zIndex = 2;
            } else {
                card.classList.remove("viewed");
                card.style.transform = "translate3d(0,200vh,0)";
                card.style.zIndex = 1;
            }
        });
        const ghost = container.querySelector(".swiffle-card-ghost");
        const next = this.cards[this.currentIndex + 1];
        if (next && ghost) this.swiffle_add_ghost(); else if (ghost) this.swiffle_remove_ghost();
        this.swiffle_sw_initEvt = {};
        this.swiffle_swipeEnding = false;
    }
    swiffle_addCardToStack(ncard) {
        const container = this.shadowRoot.querySelector(".swiffle-card-container");
        if (!container) return;
        const activeCard = this.cards[this.currentIndex];
        activeCard.insertAdjacentElement("afterend", ncard);
        this.cards.splice(this.currentIndex + 1, 0, ncard);
    }
    swiffle_fix_embeds() {
        requestAnimationFrame(() => this.swiffle_fit_summaries());
        if (this._embedObserver || !this.component_attributes.cardSource.startsWith("category:")) return;
        const _responsiveIframe = (src, allow = "", ratio = 56.25) => {
            const iframe = document.createElement("iframe");
            iframe.src = src;
            iframe.allow = allow || "accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share";
            iframe.allowFullscreen = true;
            iframe.dataset.swkFixed = "1";
            iframe.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;border:0;";
            const wrapper = document.createElement("div");
            wrapper.className = "no-flip";
            wrapper.style.cssText = "position:relative;padding-bottom:" + ratio.toFixed(2) + "%;height:0;overflow:hidden;max-width:100%;";
            wrapper.appendChild(iframe);
            return wrapper;
        };
        const _settings = el => {
            try {
                return JSON.parse(el.dataset.settings || "{}");
            } catch (e) {
                return {};
            }
        };
        const _scrollable = el => {
            el.style.setProperty("overflow-x", "auto", "important");
            el.style.setProperty("max-width", "100%", "important");
            el.style.setProperty("display", "block", "important");
        };
        this._embedObserver = new MutationObserver(() => {
            this.shadow.querySelectorAll(".wp-block-audio audio:not([data-swk-fixed])").forEach(el => {
                el.dataset.swkFixed = "1";
                el.classList.add("no-flip");
                el.style.setProperty("width", "100%", "important");
                el.style.setProperty("max-width", "100%", "important");
                el.style.setProperty("display", "block", "important");
            });
            this.shadow.querySelectorAll(".wp-block-table:not([data-swk-fixed])").forEach(el => {
                el.dataset.swkFixed = "1";
                _scrollable(el);
                const table = el.querySelector("table");
                if (table) table.style.setProperty("min-width", "100%", "important");
            });
            this.shadow.querySelectorAll(".swiffle-card-back img:not([data-swk-fixed]), .modal-body img:not([data-swk-fixed])").forEach(img => {
                if (img.closest(".wp-block-gallery")) return;
                img.dataset.swkFixed = "1";
                img.style.setProperty("max-width", "100%", "important");
                img.style.setProperty("height", "auto", "important");
                img.style.setProperty("display", "block", "important");
                img.style.setProperty("border-radius", "var(--swiffle-cardImgRadiusPxl)", "important");
            });
            this.shadow.querySelectorAll(".wp-block-code:not([data-swk-fixed])," + ".wp-block-preformatted:not([data-swk-fixed])").forEach(el => {
                el.dataset.swkFixed = "1";
                _scrollable(el);
                const pre = el.tagName === "PRE" ? el : el.querySelector("pre");
                if (pre) {
                    pre.style.setProperty("overflow-x", "auto", "important");
                    pre.style.setProperty("white-space", "pre", "important");
                }
            });
            this.shadow.querySelectorAll(".wp-block-embed__wrapper iframe:not([data-swk-fixed])," + ".wp-video iframe:not([data-swk-fixed])," + 'iframe[src*="youtube"]:not([data-swk-fixed]),' + 'iframe[src*="vimeo"]:not([data-swk-fixed]),' + 'iframe[src*="spotify"]:not([data-swk-fixed]),' + 'iframe[src*="soundcloud"]:not([data-swk-fixed]),' + 'iframe[src*="dailymotion"]:not([data-swk-fixed])').forEach(iframe => {
                iframe.dataset.swkFixed = "1";
                const w = parseInt(iframe.width || iframe.getAttribute("width") || 560);
                const h = parseInt(iframe.height || iframe.getAttribute("height") || 315);
                const ratio = h / w * 100;
                const wrapper = iframe.closest(".wp-block-embed__wrapper") || iframe.parentElement;
                if (wrapper) {
                    wrapper.classList.add("no-flip");
                    wrapper.style.setProperty("position", "relative", "important");
                    wrapper.style.setProperty("padding-bottom", ratio.toFixed(2) + "%", "important");
                    wrapper.style.setProperty("height", "0", "important");
                    wrapper.style.setProperty("overflow", "hidden", "important");
                    wrapper.style.setProperty("max-width", "100%", "important");
                    iframe.style.setProperty("position", "absolute", "important");
                    iframe.style.setProperty("top", "0", "important");
                    iframe.style.setProperty("left", "0", "important");
                    iframe.style.setProperty("width", "100%", "important");
                    iframe.style.setProperty("height", "100%", "important");
                    iframe.style.setProperty("border", "0", "important");
                }
            });
            this.shadow.querySelectorAll(".wp-block-video video:not([data-swk-fixed])").forEach(el => {
                el.dataset.swkFixed = "1";
                el.classList.add("no-flip");
                el.style.setProperty("width", "100%", "important");
                el.style.setProperty("max-width", "100%", "important");
                el.style.setProperty("height", "auto", "important");
                el.style.setProperty("display", "block", "important");
            });
            this.shadow.querySelectorAll('[data-e-type="e-youtube"]:not([data-swk-fixed])').forEach(el => {
                el.dataset.swkFixed = "1";
                try {
                    const s = _settings(el);
                    const src = s.source || "";
                    let videoId = "";
                    try {
                        const u = new URL(src);
                        videoId = u.searchParams.get("v") || u.pathname.replace(/^\//, "");
                    } catch (e) {}
                    if (!videoId) return;
                    const p = new URLSearchParams;
                    if (s.autoplay) p.set("autoplay", "1");
                    if (s.mute) p.set("mute", "1");
                    if (!s.controls) p.set("controls", "0");
                    if (s.cc_load_policy) p.set("cc_load_policy", "1");
                    if (s.loop) p.set("loop", "1");
                    if (s.rel === false) p.set("rel", "0");
                    if (s.start) p.set("start", s.start);
                    if (s.end) p.set("end", s.end);
                    const host = s.privacy ? "https://www.youtube-nocookie.com" : "https://www.youtube.com";
                    let url = host + "/embed/" + videoId;
                    const qs = p.toString();
                    if (qs) url += "?" + qs;
                    el.replaceWith(_responsiveIframe(url));
                } catch (e) {}
            });
            this.shadow.querySelectorAll('[data-e-type="e-vimeo"]:not([data-swk-fixed])').forEach(el => {
                el.dataset.swkFixed = "1";
                try {
                    const s = _settings(el);
                    let videoId = "";
                    try {
                        videoId = new URL(s.source || "").pathname.replace(/^\//, "");
                    } catch (e) {}
                    if (!videoId) return;
                    const p = new URLSearchParams;
                    if (s.autoplay) p.set("autoplay", "1");
                    if (s.mute) p.set("muted", "1");
                    if (!s.controls) p.set("controls", "0");
                    if (s.loop) p.set("loop", "1");
                    let url = "https://player.vimeo.com/video/" + videoId;
                    const qs = p.toString();
                    if (qs) url += "?" + qs;
                    el.replaceWith(_responsiveIframe(url));
                } catch (e) {}
            });
            this.shadow.querySelectorAll('[data-e-type="e-dailymotion"]:not([data-swk-fixed])').forEach(el => {
                el.dataset.swkFixed = "1";
                try {
                    const s = _settings(el);
                    let videoId = "";
                    try {
                        const u = new URL(s.source || "");
                        videoId = u.pathname.split("/").pop();
                    } catch (e) {}
                    if (!videoId) return;
                    const p = new URLSearchParams;
                    if (s.autoplay) p.set("autoplay", "1");
                    if (s.mute) p.set("mute", "1");
                    if (!s.controls) p.set("controls", "0");
                    if (s.loop) p.set("loop", "1");
                    let url = "https://www.dailymotion.com/embed/video/" + videoId;
                    const qs = p.toString();
                    if (qs) url += "?" + qs;
                    el.replaceWith(_responsiveIframe(url));
                } catch (e) {}
            });
            this.shadow.querySelectorAll('[data-e-type="e-soundcloud"]:not([data-swk-fixed])').forEach(el => {
                el.dataset.swkFixed = "1";
                try {
                    const s = _settings(el);
                    const src = s.source || s.url || "";
                    if (!src) return;
                    const p = new URLSearchParams({
                        url: encodeURIComponent(src),
                        color: "%23ff5500",
                        auto_play: s.autoplay ? "true" : "false",
                        hide_related: "false",
                        show_comments: "true",
                        show_user: "true",
                        show_reposts: "false",
                        show_teaser: "true",
                        visual: "true"
                    });
                    const url = "https://w.soundcloud.com/player/?" + p.toString();
                    const wrapper = document.createElement("div");
                    wrapper.className = "no-flip";
                    wrapper.style.cssText = "max-width:100%;";
                    const iframe = document.createElement("iframe");
                    iframe.src = url;
                    iframe.style.cssText = "width:100%;height:300px;border:0;display:block;";
                    iframe.dataset.swkFixed = "1";
                    iframe.allow = "autoplay";
                    wrapper.appendChild(iframe);
                    el.replaceWith(wrapper);
                } catch (e) {}
            });
            this.shadow.querySelectorAll('[data-e-type="e-self-hosted-video"]:not([data-swk-fixed]),' + ".e-self-hosted-video-base:not([data-swk-fixed])").forEach(el => {
                el.dataset.swkFixed = "1";
                el.classList.add("no-flip");
                el.style.setProperty("width", "100%", "important");
                el.style.setProperty("max-width", "100%", "important");
                el.style.setProperty("height", "auto", "important");
                el.style.setProperty("display", "block", "important");
                el.style.setProperty("margin", "0", "important");
                el.style.setProperty("padding", "0", "important");
                el.style.setProperty("box-sizing", "border-box", "important");
                let parent = el.parentElement;
                while (parent && !parent.classList.contains("swiffle-card-back") && !parent.classList.contains("modal-content") && !parent.classList.contains("modal-body")) {
                    parent.style.setProperty("overflow", "hidden", "important");
                    parent.style.setProperty("max-width", "100%", "important");
                    parent.style.setProperty("margin-left", "0", "important");
                    parent.style.setProperty("padding-left", "0", "important");
                    parent.style.setProperty("box-sizing", "border-box", "important");
                    parent = parent.parentElement;
                }
            });
            this.shadow.querySelectorAll('[data-e-type="e-google-map"]:not([data-swk-fixed])').forEach(el => {
                el.dataset.swkFixed = "1";
                try {
                    const s = _settings(el);
                    const address = encodeURIComponent(s.address || s.location || "");
                    if (!address) return;
                    const url = "https://www.openstreetmap.org/export/embed.html?" + "layer=mapnik&query=" + address;
                    el.replaceWith(_responsiveIframe(url, "", 50));
                } catch (e) {}
            });
            this.shadow.querySelectorAll('[data-e-type="e-countdown"]:not([data-swk-fixed])').forEach(el => {
                el.dataset.swkFixed = "1";
                try {
                    const s = _settings(el);
                    const due = new Date(s.due_date || s.date + " " + (s.time || "00:00:00"));
                    if (isNaN(due)) return;
                    const cd = document.createElement("div");
                    cd.style.cssText = "display:flex;gap:12px;justify-content:center;flex-wrap:wrap;font-family:inherit;";
                    const labels = [ "Days", "Hours", "Minutes", "Seconds" ];
                    const spans = labels.map(label => {
                        const unit = document.createElement("div");
                        unit.style.cssText = "text-align:center;min-width:52px;";
                        const num = document.createElement("div");
                        num.style.cssText = "font-size:2em;font-weight:700;line-height:1;";
                        num.textContent = "00";
                        const lbl = document.createElement("div");
                        lbl.style.cssText = "font-size:.7em;opacity:.7;margin-top:4px;";
                        lbl.textContent = label;
                        unit.appendChild(num);
                        unit.appendChild(lbl);
                        cd.appendChild(unit);
                        return num;
                    });
                    const update = () => {
                        const diff = Math.max(0, due - Date.now());
                        spans[0].textContent = String(Math.floor(diff / 864e5)).padStart(2, "0");
                        spans[1].textContent = String(Math.floor(diff / 36e5) % 24).padStart(2, "0");
                        spans[2].textContent = String(Math.floor(diff / 6e4) % 60).padStart(2, "0");
                        spans[3].textContent = String(Math.floor(diff / 1e3) % 60).padStart(2, "0");
                        if (diff > 0) requestAnimationFrame(update);
                    };
                    update();
                    el.replaceWith(cd);
                } catch (e) {}
            });
        });
        this._embedObserver.observe(this.shadow, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: [ "src" ]
        });
    }
    findUpTag(el, cls) {
        if (!el) return null;
        if (el.classList && el.classList.contains(cls)) return el;
        while (el.parentNode) {
            el = el.parentNode;
            if (el.classList && el.classList.contains(cls)) return el;
        }
        return null;
    }
    swiffle_getParamValue(url, key) {
        return new URL(url).searchParams.get(key);
    }
    bx(str) {
        return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function toSolidBytes(match, p1) {
            return String.fromCharCode("0x" + p1);
        }));
    }
    bxd(str) {
        return decodeURIComponent(atob(str).split("").map(function(c) {
            return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(""));
    }
    callswiffleapi(params) {
        if (!this._msgHooked) {
            this._pendingApiCalls.push(params);
            return;
        }
        if (typeof this.awaitProxyRetries === "undefined") {
            this.awaitProxyRetries = 10;
        }
        if (!this.component_attributes.proxy && this.awaitProxyRetries > 0) {
            this.awaitProxyRetries--;
            setTimeout(() => {
                this.callswiffleapi(params);
            }, 100);
            return;
        }
        this.awaitProxyRetries = undefined;
        if (this._knownDeniedProxy === this.component_attributes.proxy) {
            this._intlCorrectionRetries = undefined;
            this._correctingIntl = false;
        }
        if (params.action !== "get_intl" && this._intlProxy !== this.component_attributes.proxy && this._knownDeniedProxy !== this.component_attributes.proxy) {
            if (typeof this._intlCorrectionRetries === "undefined") {
                this._intlCorrectionRetries = 30;
            }
            if (this._intlCorrectionRetries > 0) {
                this._intlCorrectionRetries--;
                if (!this._correctingIntl) {
                    this._correctingIntl = true;
                    this.translate_ready = 0;
                    const _intlRequestedForProxy = this.component_attributes.proxy;
                    const _intlParams = {
                        action: "get_intl",
                        callback: "get_intl," + this.ID
                    };
                    this.callswiffleapi(_intlParams);
                    this._lastIntlBridge = _intlParams.bridge;
                    this._lastIntlRequestedForProxy = _intlRequestedForProxy;
                }
                setTimeout(() => {
                    this.callswiffleapi(params);
                }, 100);
                return;
            }
            this._intlCorrectionRetries = undefined;
        } else {
            this._intlCorrectionRetries = undefined;
        }
        if (this.component_attributes.blockLang !== "") {
            params.locale = this.component_attributes.blockLang;
        }
        var cur_bridge = 0;
        var bdg = document.createElement("iframe");
        bdg.style.display = "none";
        bdg.classList.add("bz");
        bdg.classList.add("swiffleX");
        cur_bridge = window.swiffle_cur_bridge;
        bdg.id = "swifflePool" + window.swiffle_cur_bridge;
        window.swiffle_cur_bridge += 1;
        this.shadow.appendChild(bdg);
        params.bridge = cur_bridge;
        if (!this._bridgeProxy) this._bridgeProxy = {};
        this._bridgeProxy[cur_bridge] = this.component_attributes.proxy;
        const _sentProxy = this.component_attributes.proxy;
        setTimeout(() => {
            if (this.shadow && this.shadow.querySelector("#" + bdg.id)) {
                bdg.remove();
                const _lastOk = this._lastReplyByProxy && this._lastReplyByProxy[_sentProxy];
                if (_lastOk && Date.now() - _lastOk < 3e4) {
                    console.warn("Swiffle: reply for bridge " + bdg.id + " (" + params.action + ") not matched; the source site is answering, no alert shown.");
                    return;
                }
                this.style.display = "";
                this.swiffle_toast(this.swiffleTop._swiffle__("No response from the source site — check the URL is correct and reachable."));
            }
        }, 1e4);
        let isblob = window.location.protocol === "blob:" ? "y" : "n";
        params.isblob = isblob;
        params.iseditor = this.isInEditor() ? "y" : "n";
        if (!this.swiffleTop) this.swiffleTop = {};
        if (!this.swiffleTop.SWIFFLE_TOKENS) this.swiffleTop.SWIFFLE_TOKENS = {};
        const shopKey = this.getSwiffleTokenStorageKey();
        if (!this.swiffleTop.SWIFFLE_TOKENS[shopKey]) {
            try {
                const stored = this.swiffleTop.localStorage.getItem(shopKey);
                if (stored) this.swiffleTop.SWIFFLE_TOKENS[shopKey] = stored;
            } catch (e) {}
        }
        if (this.swiffleTop.SWIFFLE_TOKENS[shopKey]) {
            params.swiffle_token = this.swiffleTop.SWIFFLE_TOKENS[shopKey];
        }
        let lw = window;
        try {
            while (lw.location.origin === "null" && lw !== lw.parent) {
                lw = lw.parent;
                void lw.location.href;
            }
        } catch (e) {
            lw = window;
        }
        const u = new URL(lw.location.href);
        params.replyto = (isblob === "y" ? "" : u.origin) + (u.pathname.endsWith("/") ? u.pathname : u.pathname + "/");
        const proxyUrl = this.component_attributes.proxy;
        let verifyPromise = null;
        if (isblob === "y" && params.iseditor === "y") {
            try {
                if (window.parent && window.parent.location.protocol !== "blob:" && typeof window.parent.fetch === "function") {
                    if (!window.swiffle_origin_verify) window.swiffle_origin_verify = {};
                    let entry = window.swiffle_origin_verify[proxyUrl];
                    if (!entry || Date.now() - entry.at > 2e4) {
                        const originToken = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, "0")).join("");
                        const ping = window.parent.fetch(proxyUrl + "?boqVpod_verify=" + originToken, {
                            mode: "no-cors"
                        }).catch(() => {});
                        entry = {
                            token: originToken,
                            at: Date.now(),
                            promise: Promise.race([ ping, new Promise(resolve => setTimeout(resolve, 2e3)) ])
                        };
                        window.swiffle_origin_verify[proxyUrl] = entry;
                    }
                    params.originToken = entry.token;
                    verifyPromise = entry.promise;
                }
            } catch (e) {}
        } else if (params.iseditor !== "y" && this.isInCrossOriginFrame()) {
            try {
                if (!window.swiffle_origin_verify) window.swiffle_origin_verify = {};
                let entry = window.swiffle_origin_verify[proxyUrl];
                if (!entry || Date.now() - entry.at > 2e4) {
                    const originToken = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, "0")).join("");
                    const pingUrl = proxyUrl + "?boqVpod_verify=" + originToken;
                    const ping = Promise.allSettled([ fetch(pingUrl, {
                        mode: "no-cors",
                        credentials: "omit",
                        referrerPolicy: "origin"
                    }), fetch(pingUrl, {
                        method: "POST",
                        mode: "no-cors",
                        credentials: "omit"
                    }) ]);
                    entry = {
                        token: originToken,
                        at: Date.now(),
                        promise: Promise.race([ ping, new Promise(resolve => setTimeout(resolve, 2e3)) ])
                    };
                    window.swiffle_origin_verify[proxyUrl] = entry;
                }
                params.originToken = entry.token;
                verifyPromise = entry.promise;
            } catch (e) {}
        }
        if (verifyPromise) {
            verifyPromise.then(() => {
                bdg.src = proxyUrl + "?boqVpod_call=" + this.bx(JSON.stringify(params));
            });
        } else {
            bdg.src = proxyUrl + "?boqVpod_call=" + this.bx(JSON.stringify(params));
        }
    }
    getData(pg, callback = "renderTop", maxonly = "false") {
        let gets = "e30=";
        let blockdata = "e30=";
        const extra_blockdata = this.getAttribute("blockdata");
        if (extra_blockdata) {
            blockdata = extra_blockdata;
        }
        if (this.component_attributes.proxy !== "") {
            if (maxonly !== "false") {
                this.callswiffleapi({
                    action: "getposts",
                    order: this.component_attributes.orderby,
                    block_filter: this.filter,
                    pg: pg,
                    ps: this.component_attributes.blockcardsperpg,
                    gets: gets,
                    blockdata: blockdata,
                    maxonly: maxonly,
                    headers: "y",
                    cardSource: this.component_attributes.cardSource,
                    rssopts: (this.component_attributes.rssFullDescription ? "d" : "") + (this.component_attributes.rssShowLinks ? "l" : ""),
                    callback: callback + "," + this.ID
                });
                return;
            }
            if (this.filter === "e30=") {
                this.callswiffleapi({
                    action: "getposts",
                    order: this.component_attributes.orderby,
                    filtertitle: this.component_attributes.filtertitle,
                    pg: pg,
                    ps: this.component_attributes.blockcardsperpg,
                    gets: gets,
                    blockdata: blockdata,
                    headers: "y",
                    cardSource: this.component_attributes.cardSource,
                    rssopts: (this.component_attributes.rssFullDescription ? "d" : "") + (this.component_attributes.rssShowLinks ? "l" : ""),
                    callback: callback + "," + this.ID
                });
            } else {
                this.callswiffleapi({
                    action: "getposts",
                    order: this.component_attributes.orderby,
                    block_filter: this.filter,
                    pg: pg,
                    ps: this.component_attributes.blockcardsperpg,
                    gets: gets,
                    blockdata: blockdata,
                    headers: "y",
                    cardSource: this.component_attributes.cardSource,
                    rssopts: (this.component_attributes.rssFullDescription ? "d" : "") + (this.component_attributes.rssShowLinks ? "l" : ""),
                    callback: callback + "," + this.ID
                });
            }
        }
    }
    swiffle_safe_color(c) {
        c = String(c || "").trim();
        return /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([0-9.,%\s\/+-]+\))$/i.test(c) ? c : "";
    }
    swiffle_col_class(col) {
        const name = String(col || "").toLowerCase().replace(/^[a-z]{2,9}_(?=.)/, "");
        const slug = name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
        return slug ? "swiffle-col-" + slug : "";
    }
    swiffle_fit_summaries(root) {
        const scope = root || this.shadow;
        if (!scope) return;
        if (!this._swiffleSummaryObserver && typeof ResizeObserver !== "undefined") {
            this._swiffleSummaryObserver = new ResizeObserver(entries => {
                entries.forEach(en => {
                    const s = en.target.querySelector(":scope > .swiffle-summary");
                    if (s) this.swiffle_fit_summary(s);
                });
            });
            if (this._listeners) this._listeners.push(() => this._swiffleSummaryObserver && this._swiffleSummaryObserver.disconnect());
        }
        scope.querySelectorAll(".swiffle-summary").forEach(s => {
            this.swiffle_fit_summary(s);
            if (this._swiffleSummaryObserver && s.parentElement && !s.parentElement._swiffleObserved) {
                s.parentElement._swiffleObserved = true;
                this._swiffleSummaryObserver.observe(s.parentElement);
            }
        });
        if (document.fonts && document.fonts.ready && !this._swiffleFontsFit) {
            this._swiffleFontsFit = true;
            document.fonts.ready.then(() => this.swiffle_fit_summaries());
        }
    }
    swiffle_fit_summary(s) {
        const box = s.parentElement;
        if (!box || !s.isConnected) return;
        s.style.removeProperty("--swiffle-summary-lines");
        s.style.removeProperty("max-height");
        const cs = getComputedStyle(s);
        let lh = parseFloat(cs.lineHeight);
        if (!lh || isNaN(lh)) lh = (parseFloat(cs.fontSize) || 14) * 1.4;
        const boxRect = box.getBoundingClientRect();
        if (!boxRect.height) return;
        const room = boxRect.bottom - (parseFloat(getComputedStyle(box).paddingBottom) || 0) - s.getBoundingClientRect().top;
        const lines = Math.max(1, Math.floor(room / lh));
        s.style.setProperty("--swiffle-summary-lines", lines);
        s.style.maxHeight = lines * lh + "px";
        s.classList.toggle("is-cut", s.scrollHeight > lines * lh + 1);
    }
    isInCrossOriginFrame() {
        if (window === window.top) return false;
        try {
            void window.top.document;
            return false;
        } catch (e) {
            return true;
        }
    }
    swiffleNavigate(url, sameOriginTarget) {
        if (!this.isInCrossOriginFrame()) {
            sameOriginTarget.location.href = url;
            return;
        }
        try {
            window.top.location.href = url;
        } catch (e) {
            window.open(url, "_blank");
        }
    }
    getSwiffleGlobalWindow() {
        let w = window;
        try {
            while (w !== w.parent) {
                if (w.SWIFFLE_AJAX_URL && w.location.protocol !== "blob:") {
                    return w;
                }
                w = w.parent;
            }
            void window.parent.document;
            return window.parent;
        } catch (e) {
            return window;
        }
    }
    loadSwiffleCss() {
        if (this.cssLoaded) {
            return;
        }
        this.cssLoaded = true;
        const today = new Date;
        const dayStamp = `${today.getFullYear()}${today.getMonth() + 1}${today.getDate()}`;
        var cacheStamp = dayStamp;
        if (this.swiffleTop && this.swiffleTop.SWIFFLE_CACHE_VERSION) {
            cacheStamp = this.swiffleTop.SWIFFLE_CACHE_VERSION;
        }
        this.swifflegrid_css = document.createElement("link");
        this.swifflegrid_css.setAttribute("rel", "stylesheet");
        this.shadow.appendChild(this.swifflegrid_css);
        const derivedHref = _swiffleDeriveCssHref();
        const cssHref = derivedHref || `${this.component_attributes.componentPath}swifflegrid.css?v=${cacheStamp}`;
        const cssBase = derivedHref ? derivedHref.replace(/swifflegrid\.css.*$/, "") : this.component_attributes.componentPath;
        this._swiffleCssBase = cssBase;
        this._swiffleJsBase = _swiffleDeriveJsBase() || cssBase.replace("/css/", "/js/");
        this.swifflegrid_css.setAttribute("href", cssHref);
        const customHref = `${cssBase}swifflegrid_custom.css?v=${dayStamp}`;
        const customCss = document.createElement("link");
        customCss.setAttribute("rel", "stylesheet");
        customCss.setAttribute("href", customHref);
        this.shadow.appendChild(customCss);
    }
    _swiffle_fix_yt_close(lightbox) {
        const offset = this._swiffle_editor_toolbar_offset();
        if (!offset) return;
        const content = lightbox.querySelector(".yt-content");
        const closeBtn = lightbox.querySelector(".yt-close");
        const naturalTop = content.getBoundingClientRect().top - 40;
        if (naturalTop < offset) {
            closeBtn.style.top = offset - content.getBoundingClientRect().top + "px";
        }
    }
    openYouTubeLightbox(url) {
        url = url.split("?")[0] + "?playsinline=1";
        const lightbox = document.createElement("div");
        lightbox.className = "yt-lightbox";
        lightbox.innerHTML = `\n            <div class="yt-backdrop"></div>\n            <div class="yt-content">\n                <button class="yt-close">✕</button>\n                <iframe\n                    src="${url}"\n                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"\n                    allowfullscreen\n                ></iframe>\n            </div>\n        `;
        this.shadow.prepend(lightbox);
        this._swiffle_fix_yt_close(lightbox);
        lightbox.querySelector(".yt-close").onclick = () => lightbox.remove();
        lightbox.querySelector(".yt-backdrop").onclick = () => lightbox.remove();
    }
    openVideoLightbox(url) {
        const lightbox = document.createElement("div");
        lightbox.className = "yt-lightbox";
        lightbox.innerHTML = `\n            <div class="yt-backdrop"></div>\n            <div class="yt-content">\n                <button class="yt-close">✕</button>\n                <video src="${url}" controls autoplay playsinline></video>\n            </div>\n        `;
        this.shadow.prepend(lightbox);
        this._swiffle_fix_yt_close(lightbox);
        lightbox.querySelector(".yt-close").onclick = () => lightbox.remove();
        lightbox.querySelector(".yt-backdrop").onclick = () => lightbox.remove();
    }
    makeSlider(type, items) {
        if (!items || items.length === 0) return "";
        const isZoom = type === "slidezoom";
        const isFull = type === "slidefull";
        if (isFull) {
            const norm = item => {
                if (typeof item === "string") {
                    return {
                        full: item,
                        thumb: item
                    };
                }
                return item;
            };
            const normalized = items.map(norm);
            const first = normalized[0];
            const mimg = first.full;
            const mthumb = first.thumb;
            let THUMBHTML = `\n                <div data-full="${mimg}" class="active no-flip woo_like_thumb">\n                    <img src="" data-thumb="${mthumb}" data-full="${mimg}" data-loadedf="0" class="no-flip" />\n                </div>\n            `;
            normalized.slice(1).forEach(obj => {
                THUMBHTML += `\n                    <div data-full="${obj.full}" class="no-flip woo_like_thumb">\n                        <img src="" data-thumb="${obj.thumb}" data-full="${obj.full}" data-loadedf="0" class="no-flip woo_like_thumb" />\n                    </div>\n                `;
            });
            return `\n                <div class="woo_like_gallery" style="width:95%; padding:2%;">\n                    <div class="woo_like_main">\n                        <img class="woo_like_main-img"\n                            src=""\n                            data-full="${mimg}"\n                            data-loadedf="0"\n                            alt="" />\n\n                        <button class="swiffle-flip-back">\n                            ${this._iconFlip()}\n                        </button>\n\n                        <button class="woo_like_zoom-btn no-flip" aria-label="Zoom">\n                            ${this._iconZoom()}\n                        </button>\n                    </div>\n\n                    <div class="woo_like_thumbs-wrapper" style="width:95%; padding:2%;">\n                        <div class="woo_like_thumbs no-flip">\n                            ${THUMBHTML}\n                        </div>\n                    </div>\n\n                    <div class="woo_like_lightbox woo_like_hidden">\n                        <button class="woo_like_close no-flip">✕</button>\n                        <button class="woo_like_prev no-flip">←</button>\n                        <button class="woo_like_next no-flip">→</button>\n                        <img class="woo_like_lightbox-img no-flip" src="" alt="Zoom" />\n                    </div>\n                </div>\n            `;
        }
        const slides = items.map(i => {
            let decoded = i.startsWith("%3C") ? decodeURIComponent(i) : i;
            if (decoded.startsWith("<video")) {
                return `\n                    <div class="slide no-flip" style="display:flex;justify-content:center;align-items:center;background:black;">\n                        <button class="woo_like_zoom custom_fs no-flip" aria-label="Zoom">\n                            ${this._iconZoom()}\n                        </button>\n                        <span data-video="${this.bx(decoded)}" data-loadedv="0"></span>\n                        <div class="playpause custom_fs no-flip"></div>\n                    </div>\n                `;
            }
            if (decoded.startsWith("<iframe")) {
                return `\n                    <div class="slide no-flip" style="display:flex;justify-content:center;align-items:center;background:black;">\n                        <button class="woo_like_zoom custom_fs no-flip" aria-label="Zoom">\n                            ${this._iconZoom()}\n                        </button>\n                        <span data-frame="${this.bx(decoded)}" data-loadedfr="0"></span>\n                    </div>\n                `;
            }
            const zoomClass = isZoom ? "swiffle-btn-zoom-g" : "custom_fs";
            const bg = this.swiffle_isPhoneSize ? `data-image="${decoded}" data-loaded="0" style="background-size:cover;background-position:center;"` : `style="background-image:url(${decoded});background-size:cover;background-position:center;"`;
            return `\n                <div class="slide" ${bg}>\n                    <button class="woo_like_zoom ${zoomClass} no-flip" aria-label="Zoom">\n                        ${this._iconZoom()}\n                    </button>\n                </div>\n            `;
        }).join("");
        return `\n            <br>\n            <div class="swiffle-slider" style="width:95%; padding:2%;">\n                ${slides}\n            </div>\n        `;
    }
    getSwiffleTokenStorageKey() {
        let shopOrigin = "default";
        try {
            shopOrigin = new URL(this.component_attributes.proxy).origin;
        } catch (e) {}
        return "swiffle_token_" + shopOrigin;
    }
    _iconZoom() {
        return `\n            <svg class="woo_like_zoom-icon no-flip" viewBox="0 0 24 24" width="24" height="24"\n                fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\n                <circle cx="11" cy="11" r="8" class="no-flip"/>\n                <line x1="21" y1="21" x2="16.65" y2="16.65" class="no-flip"/>\n            </svg>\n        `;
    }
    _iconFlip() {
        return `\n            <svg class="woo_like_zoom-icon" width="22" height="22" viewBox="0 0 24 24"\n                fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\n                <path d="M3 12c0-4.5 3.5-8 8-8h2"></path>\n                <path d="M21 12c0 4.5-3.5 8-8 8h-2"></path>\n                <polyline points="11 4 13 4 13 6"></polyline>\n                <polyline points="13 20 11 20 11 18"></polyline>\n            </svg>\n        `;
    }
    _message(e) {
        try {
            if (false) {} else {
                if (e.data.type === "swiffle-refresh") {
                    this.render();
                }
                if (e.data.type === "swiffleUnauthorizedDomainNotice") {
                    if (!this.isConnected) {
                        return;
                    }
                    if (!this.isInEditor()) {
                        return;
                    }
                    this.swiffle_toast(this.swiffleTop._swiffle__('This domain is not yet on the source site\'s "URLs allowed to embed" list (Swiffle Grid settings). Add it there before publishing, or this block will show no data to visitors.'));
                }
                if (e.data.type === "updateIsPhone") {
                    if (e.data.senderId !== this.ID) {
                        return;
                    }
                    const newDevice = e.data.value ? "mobile" : "desktop";
                    if (this._swiffleLastDevice === newDevice) {
                        return;
                    }
                    this._swiffleLastDevice = newDevice;
                    if (this._swiffleResetLock) {
                        return;
                    }
                    clearTimeout(this._swiffleResetTimer);
                    if (this.isInEditor()) {
                        this._swiffleResetTimer = setTimeout(() => {
                            this._swiffleResetLock = true;
                            const clone = this.cloneNode(false);
                            this.replaceWith(clone);
                            setTimeout(() => {
                                this._swiffleResetLock = false;
                            }, 200);
                        }, 150);
                    } else {
                        const clone = this.cloneNode(false);
                        this.replaceWith(clone);
                    }
                } else {
                    if (e.data.type && e.data.data && e.data.type === "swiffle") {
                        var y = JSON.parse(this.bxd(e.data.data));
                        var cbe = y.callback.split(",");
                        var pool = this.shadow.querySelector("#swifflePool" + y.bridge);
                        if (pool) {
                            pool.remove();
                        }
                        if (cbe.length == 2) {
                            var callback = cbe[0];
                            var requestor = cbe[1];
                            if (requestor == this.ID) {
                                if (this._bridgeProxy && this._bridgeProxy[y.bridge] !== undefined) {
                                    if (!this._lastReplyByProxy) this._lastReplyByProxy = {};
                                    this._lastReplyByProxy[this._bridgeProxy[y.bridge]] = Date.now();
                                }
                                switch (callback) {
                                  case "get_intl":
                                    if (String(y.bridge) !== String(this._lastIntlBridge)) {
                                        break;
                                    }
                                    this.swiffleTop.SWIFFLE_INTL = JSON.parse(this.bxd(y.intl));
                                    this.swiffleTop.SWIFFLE_WOO_ON = false;
                                    this._intlProxy = this._lastIntlRequestedForProxy;
                                    this._correctingIntl = false;
                                    const _path = this.swiffleTop.SWIFFLE_CLI_CS_DIR || window.SWIFFLE_CLI_CS_DIR;
                                    const _ajax = this.swiffleTop.SWIFFLE_AJAX_URL || window.SWIFFLE_AJAX_URL;
                                    this.ownerDocument.defaultView.top.postMessage({
                                        type: "updateData",
                                        value: "swiffle-translate-ready",
                                        componentPath: _path ? this.bxd(_path) : "",
                                        proxy: _ajax ? this.bxd(_ajax).split("wp-admin")[0] : "",
                                        categories: y.wp_categories || [],
                                        woocategories: y.woo_categories || [],
                                        customConnectors: y.custom_connectors || []
                                    }, "*");
                                    this.translate_ready = 1;
                                    break;

                                  case "renderTop":
                                    this.renderCallback(y);
                                    break;

                                  case "loadMore":
                                    this.swiffle_callback_load_more(y);
                                    break;

                                  case "renderComments":
                                    this.renderComments(y);
                                    break;

                                  case "renderCommentsMass":
                                    y.massrevs.forEach(r => this.renderComments(r));
                                    break;

                                  case "newComment":
                                    this.newComment(y);
                                    break;

                                  case "swiffle_navigate":
                                    if (this.isInEditor()) {
                                        this.swiffle_toast(this.swiffleTop._swiffle__("Edition mode, navigation cancelled!"));
                                    } else {
                                        this.swiffleNavigate(y.url, this.swiffleTop);
                                    }
                                    break;

                                  case "swiffle_display_custom_form":
                                    {
                                        const [htmlPart, jsPart] = y.form.split("\x3c!--SWIFFLE_SCRIPT--\x3e");
                                        const HTML = `\n                                            <link rel="stylesheet" href="${this._swiffleCssBase}vendor/pico.min.css" />\n                                            <div>\n                                                <form class="fltfrm">\n                                                    ${htmlPart}\n                                                    <div class="form_control">\n                                                        <div class="form_control_container" style="width:100%;">\n                                                            <div class="form_control_container">\n                                                                <div type="button" class="process_filter btn">\n                                                                    ${this.swiffleTop._swiffle__("Filter")}\n                                                                </div>\n                                                            </div>\n                                                        </div>\n                                                    </div>\n                                                </form>\n                                            </div>\n                                        `;
                                        this.swiffle_open_modal(HTML, "", `<h2>${this.swiffleTop._swiffle__("Filter")}</h2>`);
                                        const modal = this.shadowRoot.querySelector(".fltfrm");
                                        if (!modal) break;
                                        const ok = modal.querySelector(".process_filter");
                                        if (!ok) break;
                                        this._filterModal = modal;
                                        if (jsPart) {
                                            const script = document.createElement("script");
                                            script.textContent = `\n                                            (() => {\n                                                const modal = document.querySelector('swiffle-grid').shadowRoot.querySelector('.fltfrm');\n                                                ${jsPart}\n                                            })();\n                                            `;
                                            this.shadowRoot.appendChild(script);
                                        }
                                        ok.addEventListener("click", this._onFilterClick);
                                        this._listeners.push(() => ok.removeEventListener("click", this._onFilterClick));
                                        break;
                                    }

                                  case "notify":
                                    if (String(y.bridge) === String(this._lastIntlBridge)) {
                                        this._correctingIntl = false;
                                        this._knownDeniedProxy = this._lastIntlRequestedForProxy;
                                    }
                                    if (this._bridgeProxy && this._bridgeProxy[y.bridge] !== this.component_attributes.proxy) {
                                        break;
                                    }
                                    if (y.alert) {
                                        this.style.display = "";
                                        this.swiffle_toast(this.swiffleTop._swiffle__(y.alert));
                                    }
                                    break;
                                }
                                if (y.swiffle_token) {
                                    if (!this.swiffleTop) this.swiffleTop = {};
                                    if (!this.swiffleTop.SWIFFLE_TOKENS) this.swiffleTop.SWIFFLE_TOKENS = {};
                                    const shopKey = this.getSwiffleTokenStorageKey();
                                    this.swiffleTop.SWIFFLE_TOKENS[shopKey] = y.swiffle_token;
                                    try {
                                        this.swiffleTop.localStorage.setItem(shopKey, y.swiffle_token);
                                    } catch (e) {}
                                }
                            }
                        }
                        if (this._bridgeProxy) delete this._bridgeProxy[y.bridge];
                        delete y.bridge;
                        if (pool) {
                            pool.remove();
                        }
                    }
                }
            }
        } catch (e) {}
    }
    _resize_owner(e) {
        const currentWidth = this.ownerDocument.defaultView.innerWidth || this.ownerDocument.documentElement.clientWidth;
        if (currentWidth === this._swiffleLastWidth) {
            return;
        }
        this._swiffleLastWidth = currentWidth;
        this.swiffleTop.vh = this.swiffleTop.innerHeight * .01;
        this.swiffleTop.document.documentElement.style.setProperty("--vh", `${this.swiffleTop.vh}px`);
        const isCoarsePointer = this.ownerDocument.defaultView.matchMedia("(pointer: coarse)").matches;
        let new_swiffle_isPhoneSize;
        if (isCoarsePointer) {
            const physicalShortSide = Math.min(this.ownerDocument.defaultView.screen.width, this.ownerDocument.defaultView.screen.height);
            new_swiffle_isPhoneSize = physicalShortSide < 550;
        } else {
            new_swiffle_isPhoneSize = currentWidth < 500;
        }
        if (this.ownerDocument.documentElement.querySelectorAll('[name="editor-canvas"]').length > 0) {
            const iframe = this.ownerDocument.documentElement.querySelector('[name="editor-canvas"]');
            const iframeWindow = iframe?.contentWindow;
            const iframeDocument = iframeWindow?.document;
            const iframeWidth = iframeWindow?.innerWidth || iframeDocument?.documentElement.clientWidth;
            new_swiffle_isPhoneSize = iframeWidth < 500;
        }
        if (new_swiffle_isPhoneSize !== this.swiffle_isPhoneSize) {
            this.swiffle_isPhoneSize = new_swiffle_isPhoneSize;
            const phoneMsgTarget = this.isInCrossOriginFrame() ? window : this.ownerDocument.defaultView.top;
            phoneMsgTarget.postMessage({
                type: "updateIsPhone",
                value: this.swiffle_isPhoneSize,
                senderId: this.ID
            }, "*");
            this.scheduleRender();
        }
    }
    _visibility() {}
    _focusout(e) {}
    _change(e) {}
    _click_component(e) {
        if (!e.target) return;
    }
    _click(e) {
        if (!e.target) return;
        const target = e.target;
        if (target.tagName == "A" || e.target.tagName == "INPUT") return;
        if (this.pleasewait === false && (this.findUpTag(target, "modal-body-header-titre-close") !== null || this.findUpTag(target, "overlay") !== null)) {
            this.swiffle_close_modal(this.findUpTag(target, "modal") || this.findUpTag(target, "overlay"));
        }
        this._click_component(e);
        if (this.findUpTag(target, "open-filter")) {
            if (this.findUpTag(target, "open-filter").dataset.type) {
                this.callswiffleapi({
                    action: "build_custom_form",
                    type: this.findUpTag(target, "open-filter").dataset.type,
                    callback: "swiffle_display_custom_form" + "," + this.ID
                });
                return;
            } else {
                var HTML = `\n                        <link rel="stylesheet" href="${this._swiffleCssBase}vendor/pico.min.css" />\n                        <div>\n                            <form class="fltfrm">\n                                <div class="form_control">\n                                    <div class="form_control_container"  style="width:100%;">\n                                        <input name="FILTR_search" class="FILTR_search" type="search" id="search" name="search">\n                                    </div>\n                                </div>\n                `;
                HTML += this.swiffle_table_filters_html();
            }
            HTML += `\n                        <div class="form_control">\n                            <div class="form_control_container" style="width:100%;">\n                                <div class="form_control_container">\n                                    <div type="button" style="background: ${this.component_attributes.cardBgColorButton}; border-color: ${this.component_attributes.cardBgColorButton}; color: ${this.component_attributes.cardFtColorButton};" class="process_filter btn">${this.swiffleTop._swiffle__("Filter")}</div>\n                                </div>\n                            </div>\n                        </div>\n                    </form>\n                </div>\n            `;
            this.swiffle_open_modal(HTML, "", `<h2>${this.swiffleTop._swiffle__("Filter")}</h2>`);
            const modal = this.shadowRoot.querySelector(".fltfrm");
            const ok = modal.querySelector(".process_filter");
            const get_filters = () => {
                const fields = modal.querySelectorAll('[name^="FILTR_"]');
                const jsonObject = {};
                fields.forEach(field => {
                    const key = field.name.replace("FILTR_", "");
                    if (field.type === "checkbox") {
                        if (field.checked) {
                            if (!jsonObject[key]) {
                                jsonObject[key] = field.value;
                            } else {
                                jsonObject[key] += `,${field.value}`;
                            }
                        }
                    } else {
                        jsonObject[key] = field.value;
                    }
                });
                return jsonObject;
            };
            const process_filter = () => {
                this.filter = this.bx(JSON.stringify(get_filters()));
                this.PG = 0;
                this.getData(this.PG);
                setTimeout(() => {
                    this.swiffle_close_modal(this.shadow.querySelector(".modal.open"));
                }, 100);
            };
            ok.addEventListener("click", () => {
                process_filter();
            });
            return;
        }
        let topflpb = this.findUpTag(target, "svgtopb");
        if (topflpb === null) {
            topflpb = this.findUpTag(target, "rdt");
        }
        if (topflpb !== null && target.dataset && target.dataset.target) {
            if (this._pageNavLoading) return;
            this._pageNavLoading = true;
            const spinner = topflpb.querySelectorAll(".spinner");
            if (spinner.length > 0) {
                if (!spinner[0].classList.contains("loading")) {
                    spinner[0].classList.add("loading");
                }
            }
            this.PG = 0;
            this.getData(this.PG, callback = "loadMore");
            return;
        }
        let topflpp = this.findUpTag(target, "svgtopp");
        if (topflpp === null) {
            topflpp = this.findUpTag(target, "rdl");
        }
        if (topflpp !== null && target.dataset && target.dataset.target) {
            if (this._pageNavLoading) return;
            this._pageNavLoading = true;
            const spinner = topflpp.querySelectorAll(".spinner");
            if (spinner.length > 0) {
                if (!spinner[0].classList.contains("loading")) {
                    spinner[0].classList.add("loading");
                }
            }
            this.PG -= 1;
            this.getData(this.PG, callback = "loadMore");
            return;
        }
        let topflp = this.findUpTag(target, "svgtop");
        if (topflp === null) {
            topflp = this.findUpTag(target, "rdm");
        }
        if (topflp !== null && target.dataset && target.dataset.target) {
            if (this._pageNavLoading) return;
            this._pageNavLoading = true;
            const spinner = topflp.querySelectorAll(".spinner");
            if (spinner.length > 0) {
                if (!spinner[0].classList.contains("loading")) {
                    spinner[0].classList.add("loading");
                }
            }
            this.PG += 1;
            this.getData(this.PG, callback = "loadMore");
            return;
        }
        if (this.findUpTag(target, "swiffle-card-front")) return;
        topflp = this.findUpTag(target, "more-comment");
        if (topflp !== null && target.dataset && target.dataset.carddata && target.dataset.npg) {
            this.callswiffleapi({
                action: "reviews",
                carddata: target.dataset.carddata,
                pg: target.dataset.npg,
                callback: "renderComments" + "," + this.ID
            });
            return;
        }
        topflp = this.findUpTag(target, "bcm");
        if (topflp !== null && target.dataset && target.dataset.target && target.dataset.id) {
            const etf = target.parentElement.querySelector(`textarea[name=ucomment][data-id="${target.dataset.id}"][data-target="${target.dataset.target}"]`);
            this.callswiffleapi({
                action: "newcomment",
                comment: etf.value,
                target: etf.dataset.target,
                id: etf.dataset.id,
                nonce: etf.dataset.nonce,
                callback: "newComment" + "," + this.ID
            });
            return;
        }
        if (target.classList && (target.classList.contains("swiffle-btn-zoom") || target.classList.contains("swiffle-btn-zoom-g") || target.classList.contains("swiffle-bt-zoom")) || target.classList.contains("custom_fs")) {
            const slide = target.closest(".slide");
            const bg = slide.style.backgroundImage;
            var imu = bg.slice(4, -1).replace(/["']/g, "");
            if (target.classList.contains("custom")) {
                const imul = this.findUpTag(target, "custom_container");
                if (imul !== null) {
                    imu = imul.querySelector("img").src;
                }
            }
            if (target.classList.contains("custom_fs")) {
                const slide = target.closest(".slide");
                const video = slide.querySelector("video");
                if (video) {
                    this.openVideoLightbox(video.src);
                    return;
                }
                const iframe = slide.querySelector("iframe");
                if (iframe) {
                    this.openYouTubeLightbox(iframe.src);
                    return;
                }
                const lightbox = document.createElement("div");
                lightbox.classList.add("woo_like_lightbox");
                lightbox.innerHTML = `\n                            <button class="woo_like_close no-flip" onclick="this.closest('.woo_like_lightbox').remove()">✕</button>\n                            <img class="woo_like_lightbox-img no-flip" src="${imu}">\n                    `;
                this.shadow.prepend(lightbox);
                lightbox.classList.add("fulltop");
                lightbox.classList.remove("woo_like_hidden");
                const closeBtn = lightbox.querySelector(".woo_like_close");
                const offset = this._swiffle_editor_toolbar_offset();
                if (offset) closeBtn.style.top = 20 + offset + "px";
                closeBtn.onclick = () => {
                    lightbox.remove();
                };
            } else {
                this.swiffle_open_modal(`\n                        <div style="display: flex;justify-content: center;align-items: center;height: 80vh;width: 100%;background-color: #f0f0f0;">\n                            <div class="zoom-container">\n                                <img id="zoomed-image" src="${imu}" alt="Zoom">\n                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="zoom-drag-icon" >\n                                    <g data-name="Layer 2"><g data-name="move"><rect width="24" height="24" transform="rotate(180 12 12)" opacity="0"></rect><path d="M21.71 11.31l-3-3a1 1 0 0 0-1.42 1.42L18.58 11H13V5.41l1.29 1.3A1 1 0 0 0 15 7a1 1 0 0 0 .71-.29 1 1 0 0 0 0-1.42l-3-3A1 1 0 0 0 12 2a1 1 0 0 0-.7.29l-3 3a1 1 0 0 0 1.41 1.42L11 5.42V11H5.41l1.3-1.29a1 1 0 0 0-1.42-1.42l-3 3A1 1 0 0 0 2 12a1 1 0 0 0 .29.71l3 3A1 1 0 0 0 6 16a1 1 0 0 0 .71-.29 1 1 0 0 0 0-1.42L5.42 13H11v5.59l-1.29-1.3a1 1 0 0 0-1.42 1.42l3 3A1 1 0 0 0 12 22a1 1 0 0 0 .7-.29l3-3a1 1 0 0 0-1.42-1.42L13 18.58V13h5.59l-1.3 1.29a1 1 0 0 0 0 1.42A1 1 0 0 0 18 16a1 1 0 0 0 .71-.29l3-3A1 1 0 0 0 22 12a1 1 0 0 0-.29-.69z"></path></g></g>\n                                </svg>\n\n                            </div>\n                        </div>\n                    `, "", "");
                this.swiffle_zoom_img();
            }
        }
        if (this.findUpTag(target, "circularMenu") !== null) {
            this.findUpTag(target, "swiffle-circular-menu").classList.toggle("active");
        }
        if (this.findUpTag(target, "no-flip")) return;
        if (this.findUpTag(target, "swiffle-card-back")) {
            if (this.isFlipping) {
                return;
            }
            this.isFlipping = true;
            setTimeout(() => {
                this.isFlipping = false;
            }, 500);
            const topel = this.findUpTag(target, "swiffle-card-inner");
            topel.querySelectorAll(".swiffle-spoiler-container").forEach(container => {
                const wrapper = container.querySelector(".swiffle-spoiler-wrapper");
                const toggle = container.querySelector(".swiffle-spoiler-toggle");
                const label = container.querySelector(".swiffle-spoiler-label");
                toggle.checked = false;
                toggle.style.display = "";
                label.style.display = "";
            });
            const back = topel.querySelector(".swiffle-card-back");
            if (back && !back.dataset.html64 && this.isFlipping === false) {
                setTimeout(() => {
                    back.dataset.html64 = this.bx(back.innerHTML);
                    back.innerHTML = "";
                }, 500);
            }
            topel.classList.toggle("swiffle-card-flipped");
        }
        if (this.findUpTag(target, "toSwipe") !== null) {
            this.swiffle_toSwipe(target, true);
            const src = this.findUpTag(target, "toSwipe");
            if (this.findUpTag(target, "swiffle-switch-nav") !== null) {
                src.style.display = "none";
            }
            if (src.classList.contains("origin")) {
                src.parentElement.querySelector(".swiffle-switch-nav.alt").style.display = "block";
            } else {
                if (src.classList.contains("alt")) {
                    src.parentElement.querySelector(".swiffle-switch-nav.origin").style.display = "block";
                }
            }
        }
        if (this.findUpTag(target, "toSwipeFull") !== null) {
            this.swiffle_toSwipe(target, true, true);
            const src = this.findUpTag(target, "toSwipeFull");
            if (this.findUpTag(target, "swiffle-switch-nav") !== null) {
                src.style.display = "none";
            }
            if (src.classList.contains("origin")) {
                src.parentElement.querySelector(".swiffle-switch-nav.alt").style.display = "block";
            } else {
                if (src.classList.contains("alt")) {
                    src.parentElement.querySelector(".swiffle-switch-nav.origin").style.display = "block";
                }
            }
        }
        if (this.findUpTag(target, "toLine") !== null) {
            this.swiffle_toLine(target);
            const src = this.findUpTag(target, "toLine");
            if (this.findUpTag(target, "swiffle-switch-nav") !== null) {
                src.style.display = "none";
            }
            if (src.classList.contains("origin")) {
                src.parentElement.querySelector(".swiffle-switch-nav.alt").style.display = "block";
            } else {
                if (src.classList.contains("alt")) {
                    src.parentElement.querySelector(".swiffle-switch-nav.origin").style.display = "block";
                }
            }
        }
        if (this.findUpTag(target, "toFluid") !== null) {
            this.swiffle_toFluid(target);
            const src = this.findUpTag(target, "toFluid");
            if (this.findUpTag(target, "swiffle-switch-nav") !== null) {
                src.style.display = "none";
            }
            if (src.classList.contains("origin")) {
                src.parentElement.querySelector(".swiffle-switch-nav.alt").style.display = "block";
            } else {
                if (src.classList.contains("alt")) {
                    src.parentElement.querySelector(".swiffle-switch-nav.origin").style.display = "block";
                }
            }
        }
        this.swiffle_sw_initEvt = {};
    }
    swiffle_table_filters_html() {
        const src = this.component_attributes.cardSource || "";
        if (!Array.isArray(this._tabFilters) || !this._tabFilters.length || !/^(csv|csvs|xlsx|gsheet):/.test(src)) {
            return "";
        }
        let cur = {};
        try {
            cur = this.filter ? JSON.parse(this.bxd(this.filter)) : {};
        } catch (err) {
            cur = {};
        }
        const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
        let out = "";
        this._tabFilters.forEach(f => {
            const key = String(f.key).replace(/[^a-z0-9]/gi, "");
            const chosen = String(cur[key] || "").split(",").map(v => v.trim().toLowerCase()).filter(v => v);
            out += `<div class="form_control"><div class="form_control_container" style="width:100%;display:block"><fieldset class="swiffle-tab-filter" style="display:flex;flex-wrap:wrap;justify-content:flex-start;gap:4px 18px;margin:0 0 14px;padding:0;border:0"><legend style="width:100%;margin-bottom:4px"><b>${esc(f.label)}</b></legend>`;
            if (f.type === "text") {
                out += `<input type="text" name="FILTR_${key}" value="${esc(cur[key] || "")}">`;
            } else {
                (f.values || []).forEach(v => {
                    const on = chosen.includes(String(v).toLowerCase()) ? " checked" : "";
                    out += `<label style="display:inline-flex;align-items:center;gap:6px;margin:0;width:auto"><input type="checkbox" name="FILTR_${key}" value="${esc(v)}"${on} style="margin:0"> ${esc(v)}</label>`;
                });
            }
            out += "</fieldset></div></div>";
        });
        return out;
    }
    _keydown(e) {
        if (e.key === "Enter") {
            if (e.target.classList.contains("FILTR_search")) {
                e.preventDefault();
                e.stopPropagation();
                const frm = this.findUpTag(e.target, "fltfrm");
                if (frm !== null) {
                    frm.querySelector(".process_filter").click();
                }
                return;
            }
            if (e.target.name && e.target.name.startsWith("FILTR_")) {
                e.preventDefault();
                e.stopPropagation();
                const frm = this.findUpTag(e.target, "fltfrm");
                if (frm !== null) {
                    frm.querySelector(".process_filter").click();
                }
                return;
            }
        }
    }
    _searchfield_doc(e) {
        const t = e.target;
        if (!t?.classList?.contains("search-field")) {
            return;
        }
        if (e.type === "keydown" && e.key !== "Enter") {
            return;
        }
        e.preventDefault();
        e.stopImmediatePropagation();
        this.swiffleTop.document.querySelectorAll("swiffle-grid").forEach(grid => {
            if (grid.component_attributes.followpagefilter === true) {
                grid.swiffleSetAttribute("filtertitle", t.value || "");
            }
        });
    }
    _updateSizes() {
        const zoomedImage = this.shadow.getElementById("zoomed-image");
        if (!zoomedImage) return;
        const newSize = Math.min(window.innerHeight * .6, window.innerWidth * .6);
        zoomedImage.style.width = `${newSize * 4}px`;
        zoomedImage.style.height = "auto";
    }
    _movezoom(e) {
        const zoomContainer = this.shadow.querySelector(".zoom-container");
        const zoomedImage = this.shadow.getElementById("zoomed-image");
        const zoomDragIcon = this.shadow.querySelector(".zoom-drag-icon");
        if (!zoomContainer || !zoomedImage) return;
        e.preventDefault();
        zoomDragIcon.style.display = "none";
        const clientX = e.type === "touchmove" ? e.touches[0]?.clientX ?? e.changedTouches[0]?.clientX : e.clientX;
        const clientY = e.type === "touchmove" ? e.touches[0]?.clientY ?? e.changedTouches[0]?.clientY : e.clientY;
        const rect = zoomContainer.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        const percentX = Math.max(0, Math.min(1, x / rect.width));
        const percentY = Math.max(0, Math.min(1, y / rect.height));
        const maxMoveX = -(zoomedImage.clientWidth - rect.width);
        const maxMoveY = -(zoomedImage.clientHeight - rect.height);
        zoomedImage.style.transform = `translate(${percentX * maxMoveX}px, ${percentY * maxMoveY}px)`;
    }
    _zoomMouseLeave() {
        const zoomedImage = this.shadow.getElementById("zoomed-image");
        if (!zoomedImage) return;
        setTimeout(() => {
            zoomedImage.style.transform = "translate(-30%, -30%)";
        }, 200);
    }
    _getFiltersFromModal() {
        const modal = this._filterModal;
        if (!modal) return {};
        const fields = modal.querySelectorAll('[name^="FILTR_"]');
        const jsonObject = {};
        fields.forEach(field => {
            const key = field.name.replace("FILTR_", "");
            if (field.type === "checkbox") {
                if (field.checked) {
                    if (!jsonObject[key]) {
                        jsonObject[key] = field.value;
                    } else {
                        jsonObject[key] += `,${field.value}`;
                    }
                }
            } else {
                jsonObject[key] = field.value;
            }
        });
        return jsonObject;
    }
    _onFilterClick(e) {
        if (!this._filterModal) return;
        const filters = this._getFiltersFromModal();
        this.filter = this.bx(JSON.stringify(filters));
        this.PG = 0;
        this.getData(this.PG);
        setTimeout(() => {
            const opened = this.shadow.querySelector(".modal.open");
            if (opened) {
                this.swiffle_close_modal(opened);
            }
            this._filterModal = null;
        }, 100);
    }
    _touchstartHandle=e => {
        if (!e.target) return;
        if (e.target.tagName == "A" || e.target.tagName == "INPUT") return;
        if (e.target.classList.contains("woo_like_thumbs")) return;
        if (e.target.classList.contains("woo_like_thumb")) return;
        if (e.target.classList.contains("woo_like_main")) return;
        if (this.findUpTag(e.target, "swiffle-card-back")) return;
        if (!this.findUpTag(e.target, "swiffle-card")) return;
        var topel = this.findUpTag(e.target, "swiffle-card");
        if (topel) {
            var vx = e.type === "touchstart" ? e.touches[0] ? e.touches[0].clientX : e.changedTouches[0].clientX : e.clientX;
            var vy = e.type === "touchstart" ? e.touches[0] ? e.touches[0].clientY : e.changedTouches[0].clientY : e.clientY;
            this.swiffle_sw_initEvt.top = 0;
            this.swiffle_sw_initEvt.left = 0;
            this.swiffle_sw_initEvt.swiffle_card = topel;
            this.swiffle_sw_initEvt.currentX = vx;
            this.swiffle_sw_initEvt.currentY = vy;
        }
    };
    _touchmoveHandle=e => {
        if (!e.target) return;
        if (!this.swiffle_sw_initEvt.swiffle_card) return;
        if (e.target.tagName == "A" || e.target.tagName == "INPUT" || e.target.id && e.target.id == "zoomed-image") return;
        if (this.swiffle_sw_initEvt.swiffle_card.classList.contains("swipable")) {
            var vx = e.type === "touchmove" ? e.touches[0] ? e.touches[0].clientX : e.changedTouches[0].clientX : e.clientX;
            var vy = e.type === "touchmove" ? e.touches[0] ? e.touches[0].clientY : e.changedTouches[0].clientY : e.clientY;
            const deltaX = vx - this.swiffle_sw_initEvt.currentX;
            if (this.currentIndex === 0 && deltaX > 0) {
                const card = this.swiffle_sw_initEvt.swiffle_card;
                card.style.transition = "transform 80ms ease";
                card.style.transform = "scale(0.97)";
                setTimeout(() => {
                    card.style.transform = "scale(1)";
                }, 80);
                this.swiffle_sw_initEvt.blockSwipe = true;
                return;
            }
            if (this.currentIndex === this.cards.length - 1 && deltaX < 0) {
                const card = this.swiffle_sw_initEvt.swiffle_card;
                card.style.transition = "transform 80ms ease";
                card.style.transform = "scale(0.97)";
                setTimeout(() => {
                    card.style.transform = "scale(1)";
                }, 80);
                this.swiffle_sw_initEvt.blockSwipe = true;
                return;
            }
            if (deltaX > 0 && this.currentIndex > 0 && this.ghostCard && !this.swiffle_sw_initEvt.ghostPrepared) {
                const nextIndex = this.currentIndex + 1;
                const nextCard = this.cards[nextIndex];
                if (nextCard) {
                    nextCard.style.visibility = "hidden";
                }
                const prevIndex = this.currentIndex - 1;
                const prevCard = this.cards[prevIndex];
                if (prevCard) {
                    const clnr = document.createElement("div");
                    clnr.innerHTML = prevCard.innerHTML;
                    if (clnr.querySelector(".swiffle-card-back")) {
                        clnr.querySelector(".swiffle-card-back").remove();
                    }
                    this.ghostCard.innerHTML = clnr.innerHTML;
                    clnr.remove();
                    this.ghostCard.style.visibility = "visible";
                    this.ghostCard.style.transform = "translate3d(0,0,0)";
                    this.ghostCard.style.zIndex = 1;
                    this.swiffle_sw_initEvt.ghostPrepared = true;
                }
            }
            if (deltaX < 0 && this.swiffle_sw_initEvt.ghostPrepared) {
                if (this.ghostCard) {
                    this.ghostCard.style.visibility = "hidden";
                    this.ghostCard.style.transform = "translate3d(0,200vh,0)";
                }
                const nextIndex = this.currentIndex + 1;
                const nextCard = this.cards[nextIndex];
                if (nextCard) {
                    nextCard.style.visibility = "visible";
                }
                this.swiffle_sw_initEvt.ghostPrepared = false;
            }
            this.swiffle_sw_initEvt.swiffle_card.style.marginTop = this.swiffle_sw_initEvt.top - (this.swiffle_sw_initEvt.currentY - vy) + "px";
            this.swiffle_sw_initEvt.swiffle_card.style.marginLeft = this.swiffle_sw_initEvt.left - (this.swiffle_sw_initEvt.currentX - vx) + "px";
            this.swiffle_sw_initEvt.swiffle_card.style.transform = "rotate(" + parseInt(this.swiffle_sw_initEvt.currentX - vx) * -.3 + "deg)";
            if (this.swiffle_sw_initEvt.currentX - vx > 200) {
                this.swiffle_onSwipeSuccess("forward");
                return;
            }
            if (vx - this.swiffle_sw_initEvt.currentX > 200) {
                this.swiffle_onSwipeCancel();
                return;
            }
        }
    };
    _touchendHandle=e => {
        if (!e.target) return;
        if (!this.swiffle_sw_initEvt.swiffle_card) return;
        if (e.target.tagName == "A" || e.target.tagName == "INPUT") return;
        if (this.swiffle_sw_initEvt.blockSwipe) {
            this.swiffle_sw_initEvt = {};
            return;
        }
        var vx = e.type === "touchend" ? e.touches[0] ? e.touches[0].clientX : e.changedTouches[0].clientX : e.clientX;
        if (Math.abs(this.swiffle_sw_initEvt.currentX - vx) < 2) {
            if (e.target.classList.contains("no-flip")) {
                this.swiffle_sw_initEvt = {};
                return;
            }
            var topel = this.findUpTag(e.target, "swiffle-card-inner");
            if (topel) {
                if (topel.dataset && topel.dataset.action && topel.dataset.action === "none") {
                    this.swiffle_sw_initEvt = {};
                    return;
                }
                if (topel.classList.contains("doModal")) {
                    const modsize = topel.dataset.action.split("/")[1];
                    var bknode = topel.querySelector(".swiffle-card-back");
                    if (bknode && bknode.dataset.html64) {
                        bknode.innerHTML = this.bxd(bknode.dataset.html64);
                        delete bknode.dataset.html64;
                        this.swiffle_apply_gallery_transform(bknode);
                    }
                    this.pleasewait = true;
                    setTimeout(() => {
                        this.pleasewait = false;
                    }, 1e3);
                    this.swiffle_open_modal(bknode.innerHTML, "side", "", modsize);
                    try {
                        bknode.querySelectorAll('input[data-item][data-var="0"]').forEach(e => {
                            this.shadow.querySelector(`.modal.side.open input[data-item="${e.dataset.item}"][data-var="0"]`).value = e.value;
                        });
                        this.shadow.querySelector(".modal.side.open").querySelectorAll(".swiffle-spoiler-container").forEach(container => {
                            const wrapper = container.querySelector(".swiffle-spoiler-wrapper");
                            const toggle = container.querySelector(".swiffle-spoiler-toggle");
                            const label = container.querySelector(".swiffle-spoiler-label");
                            if (wrapper.scrollHeight <= wrapper.clientHeight) {
                                toggle.style.display = "none";
                                label.style.display = "none";
                            }
                        });
                        const modal = this.shadow.querySelector(".modal.side.open");
                        setTimeout(() => {
                            modal.querySelectorAll('[data-loaded="0"]').forEach(slide => {
                                const url = slide.dataset.image;
                                const img = new Image;
                                img.src = url;
                                img.onload = () => {
                                    slide.style.backgroundImage = `url("${url}")`;
                                    slide.dataset.loaded = "1";
                                };
                            });
                            modal.querySelectorAll('[data-loadedf="0"]').forEach(slide => {
                                const url = slide.dataset.full;
                                const img = new Image;
                                img.src = url;
                                img.onload = () => {
                                    slide.src = url;
                                    slide.dataset.loadedf = "1";
                                };
                            });
                            modal.querySelectorAll('[data-loadedfr="0"]').forEach(slide => {
                                const nhtml = slide.dataset.frame;
                                slide.innerHTML = this.bxd(nhtml);
                                slide.dataset.loaded = "1";
                            });
                            modal.querySelectorAll('[data-loadedv="0"]').forEach(slide => {
                                const nhtml = slide.dataset.video;
                                slide.outerHTML = this.bxd(nhtml);
                                slide.dataset.loaded = "1";
                            });
                            modal.querySelectorAll('[data-loadedmap="0"]').forEach(el => {
                                const encoded = el.dataset.map;
                                el.outerHTML = this.bxd(encoded);
                            });
                        }, 10);
                    } catch (err) {
                        console.error("Swiffle: error while finalizing the modal, forced close to avoid a global deadlock.", err);
                        this.swiffle_close_all_modals();
                        document.body.classList.remove("swiffle-no-scroll");
                    }
                    this.swiffle_sw_initEvt = {};
                    this.swiffle_gallery_init(this.shadow.querySelector(".modal.side.open"));
                    return;
                }
                if (topel.dataset && topel.dataset.action && topel.dataset.nav) {
                    if (topel.dataset.action == "navigate") {
                        if (this.isInEditor()) {
                            this.swiffle_toast(this.swiffleTop._swiffle__("Edition mode, navigation cancelled!"));
                        } else {
                            this.swiffleNavigate(topel.dataset.nav, window);
                        }
                        return;
                    }
                    if (topel.dataset.action == "navigatenew") {
                        if (this.isInEditor()) {
                            this.swiffle_toast(this.swiffleTop._swiffle__("Edition mode, navigation cancelled!"));
                        } else {
                            window.open(topel.dataset.nav, "_blank").focus();
                        }
                        return;
                    }
                }
                if (!topel.classList.contains("doModal")) {
                    if (this.isFlipping) {
                        return;
                    }
                    this.isFlipping = true;
                    setTimeout(() => {
                        this.isFlipping = false;
                    }, 500);
                    const back = topel.querySelector(".swiffle-card-back");
                    if (back && back.dataset.html64) {
                        back.innerHTML = this.bxd(back.dataset.html64);
                        delete back.dataset.html64;
                        this.swiffle_apply_gallery_transform(back);
                    }
                    topel.classList.toggle("swiffle-card-flipped");
                    setTimeout(() => {
                        topel.querySelectorAll(".swiffle-spoiler-container").forEach(container => {
                            const wrapper = container.querySelector(".swiffle-spoiler-wrapper");
                            const toggle = container.querySelector(".swiffle-spoiler-toggle");
                            const label = container.querySelector(".swiffle-spoiler-label");
                            if (wrapper.scrollHeight <= wrapper.clientHeight) {
                                toggle.style.display = "none";
                                label.style.display = "none";
                            }
                        });
                        topel.querySelectorAll('[data-loaded="0"]').forEach(slide => {
                            const url = slide.dataset.image;
                            const img = new Image;
                            img.src = url;
                            img.onload = () => {
                                slide.style.backgroundImage = `url("${url}")`;
                                slide.dataset.loaded = "1";
                            };
                        });
                        topel.querySelectorAll('[data-loadedf="0"]').forEach(slide => {
                            const url = slide.dataset.full;
                            const img = new Image;
                            img.src = url;
                            img.onload = () => {
                                slide.src = url;
                                slide.dataset.loadedf = "1";
                            };
                        });
                        topel.querySelectorAll('[data-loadedfr="0"]').forEach(slide => {
                            const nhtml = slide.dataset.frame;
                            slide.innerHTML = this.bxd(nhtml);
                            slide.dataset.loaded = "1";
                        });
                        topel.querySelectorAll('[data-loadedv="0"]').forEach(slide => {
                            const nhtml = slide.dataset.video;
                            slide.outerHTML = this.bxd(nhtml);
                            slide.dataset.loaded = "1";
                        });
                        topel.querySelectorAll('[data-loadedmap="0"]').forEach(el => {
                            const encoded = el.dataset.map;
                            el.outerHTML = this.bxd(encoded);
                        });
                    }, 300);
                    this.swiffle_gallery_init(topel.querySelector(".swiffle-card-back"));
                }
            }
            this.swiffle_sw_initEvt = {};
        } else {
            if (this.swiffle_swipeEnding) {
                this.swiffle_sw_initEvt = {};
                return;
            }
            if (this.swiffle_sw_initEvt.swiffle_card.classList.contains("swipable")) {
                const deltaX = this.swiffle_sw_initEvt.currentX - vx;
                const thresholdLeft = 60;
                const thresholdRight = 40;
                if (deltaX > thresholdLeft) {
                    this.swiffle_onSwipeSuccess("forward");
                } else if (deltaX < -thresholdRight) {
                    this.swiffle_onSwipeSuccess("backward");
                } else {
                    this.swiffle_sw_initEvt.swiffle_card.style.marginLeft = "0";
                    this.swiffle_sw_initEvt.swiffle_card.style.marginTop = "0";
                    this.swiffle_onSwipeCancel();
                }
            }
        }
        this.swiffle_sw_initEvt = {};
    };
    _mousedownHandle=e => {
        if (!e.target) return;
        if (e.target.tagName == "A" || e.target.tagName == "INPUT") return;
        if (this.findUpTag(e.target, "swiffle-card-back")) return;
        if (!this.findUpTag(e.target, "swiffle-card")) return;
        var topel = this.findUpTag(e.target, "swiffle-card");
        if (topel && this.activeLayout && this.activeLayout.startsWith("swipe") && this.isInEditor()) {
            e.stopPropagation();
        }
        if (topel) {
            var vx = e.type === "touchstart" ? e.touches[0] ? e.touches[0].clientX : e.changedTouches[0].clientX : e.clientX;
            var vy = e.type === "touchstart" ? e.touches[0] ? e.touches[0].clientY : e.changedTouches[0].clientY : e.clientY;
            this.swiffle_sw_initEvt.firstRealMove = undefined;
            this.swiffle_sw_initEvt.top = 0;
            this.swiffle_sw_initEvt.left = 0;
            this.swiffle_sw_initEvt.swiffle_card = topel;
            this.swiffle_sw_initEvt.currentX = vx;
            this.swiffle_sw_initEvt.currentY = e.clientY;
            this.swiffle_sw_initEvt.top = parseInt(this.swiffle_sw_initEvt.swiffle_card.style.marginTop || "0");
            this.swiffle_sw_initEvt.left = this.swiffle_sw_initEvt.swiffle_card.offsetLeft;
        }
    };
    _mousemoveHandle=e => {
        if (!e.target) return;
        if (!this.swiffle_sw_initEvt) return;
        if (!this.swiffle_sw_initEvt.swiffle_card) return;
        if (e.target.tagName == "A" || e.target.tagName == "INPUT") return;
        if (this.swiffle_sw_initEvt.swiffle_card.classList.contains("swipable")) {
            var vx = e.type === "touchmove" ? e.touches[0] ? e.touches[0].clientX : e.changedTouches[0].clientX : e.clientX;
            var vy = e.type === "touchmove" ? e.touches[0] ? e.touches[0].clientY : e.changedTouches[0].clientY : e.clientY;
            const deltaX = vx - this.swiffle_sw_initEvt.currentX;
            if (this.currentIndex === 0 && deltaX > 0) {
                const card = this.swiffle_sw_initEvt.swiffle_card;
                card.style.transition = "transform 80ms ease";
                card.style.transform = "scale(0.97)";
                setTimeout(() => {
                    card.style.transform = "scale(1)";
                }, 80);
                this.swiffle_sw_initEvt.blockSwipe = true;
                return;
            }
            if (this.currentIndex === this.cards.length - 1 && deltaX < 0) {
                const card = this.swiffle_sw_initEvt.swiffle_card;
                card.style.transition = "transform 80ms ease";
                card.style.transform = "scale(0.97)";
                setTimeout(() => {
                    card.style.transform = "scale(1)";
                }, 80);
                this.swiffle_sw_initEvt.blockSwipe = true;
                return;
            }
            if (this.swiffle_sw_initEvt.firstRealMove === undefined) {
                this.swiffle_sw_initEvt.firstRealMove = true;
            }
            this.swiffle_sw_initEvt.swiffle_card.style.marginTop = this.swiffle_sw_initEvt.top - (this.swiffle_sw_initEvt.currentY - vy) + "px";
            this.swiffle_sw_initEvt.swiffle_card.style.marginLeft = this.swiffle_sw_initEvt.left - (this.swiffle_sw_initEvt.currentX - vx) + "px";
            this.swiffle_sw_initEvt.swiffle_card.style.transform = "rotate(" + parseInt(this.swiffle_sw_initEvt.currentX - vx) * -.3 + "deg)";
            if (this.swiffle_sw_initEvt.currentX - vx > 200) {
                this.swiffle_onSwipeSuccess("forward");
                return;
            }
            if (vx - this.swiffle_sw_initEvt.currentX > 200) {
                this.swiffle_onSwipeCancel();
                return;
            }
            if (deltaX > 0 && this.currentIndex > 0 && this.ghostCard && !this.swiffle_sw_initEvt.ghostPrepared) {
                const nextIndex = this.currentIndex + 1;
                const nextCard = this.cards[nextIndex];
                if (nextCard) {
                    nextCard.style.visibility = "hidden";
                }
                const prevIndex = this.currentIndex - 1;
                const prevCard = this.cards[prevIndex];
                if (prevCard) {
                    const clnr = document.createElement("div");
                    clnr.innerHTML = prevCard.innerHTML;
                    if (clnr.querySelector(".swiffle-card-back")) {
                        clnr.querySelector(".swiffle-card-back").remove();
                    }
                    this.ghostCard.innerHTML = clnr.innerHTML;
                    clnr.remove();
                    this.ghostCard.style.visibility = "visible";
                    this.ghostCard.style.transform = "translate3d(0,0,0)";
                    this.ghostCard.style.zIndex = 1;
                    this.swiffle_sw_initEvt.ghostPrepared = true;
                }
            }
            if (deltaX < 0 && this.swiffle_sw_initEvt.ghostPrepared) {
                if (this.ghostCard) {
                    this.ghostCard.style.visibility = "hidden";
                    this.ghostCard.style.transform = "translate3d(0,200vh,0)";
                }
                const nextIndex = this.currentIndex + 1;
                const nextCard = this.cards[nextIndex];
                if (nextCard) {
                    nextCard.style.visibility = "visible";
                }
                this.swiffle_sw_initEvt.ghostPrepared = false;
            }
        }
    };
    _mouseupHandle=e => {
        if (e.type === "touchend") {
            e.preventDefault();
            e.stopImmediatePropagation();
            return;
        }
        if (!e.target) return;
        if (!this.swiffle_sw_initEvt) return;
        if (!this.swiffle_sw_initEvt.swiffle_card) return;
        if (e.target.tagName == "A" || e.target.tagName == "INPUT") return;
        if (this.swiffle_sw_initEvt.blockSwipe) {
            this.swiffle_sw_initEvt = {};
            return;
        }
        var vx = e.type === "touchend" ? e.touches[0] ? e.touches[0].clientX : e.changedTouches[0].clientX : e.clientX;
        if (Math.abs(this.swiffle_sw_initEvt.currentX - vx) < 2) {
            if (e.target.classList.contains("no-flip")) {
                this.swiffle_sw_initEvt = {};
                return;
            }
            var topel = this.findUpTag(e.target, "swiffle-card-inner");
            if (topel) {
                if (topel.dataset && topel.dataset.action && topel.dataset.action === "none") {
                    this.swiffle_sw_initEvt = {};
                    return;
                }
                if (topel.classList.contains("doModal")) {
                    const modsize = topel.dataset.action.split("/")[1];
                    var bknode = topel.querySelector(".swiffle-card-back");
                    if (bknode && bknode.dataset.html64) {
                        bknode.innerHTML = this.bxd(bknode.dataset.html64);
                        delete bknode.dataset.html64;
                        this.swiffle_apply_gallery_transform(bknode);
                    }
                    this.swiffle_open_modal(bknode.innerHTML, "side", "", modsize);
                    this.pleasewait = true;
                    setTimeout(() => {
                        this.pleasewait = false;
                    }, 1e3);
                    try {
                        bknode.querySelectorAll('input[data-item][data-var="0"]').forEach(e => {
                            this.shadow.querySelector(`.modal.side.open input[data-item="${e.dataset.item}"][data-var="0"]`).value = e.value;
                        });
                        this.shadow.querySelector(".modal.side.open").querySelectorAll(".swiffle-spoiler-container").forEach(container => {
                            const wrapper = container.querySelector(".swiffle-spoiler-wrapper");
                            const toggle = container.querySelector(".swiffle-spoiler-toggle");
                            const label = container.querySelector(".swiffle-spoiler-label");
                            if (wrapper.scrollHeight <= wrapper.clientHeight) {
                                toggle.style.display = "none";
                                label.style.display = "none";
                            }
                        });
                        const modal = this.shadow.querySelector(".modal.side.open");
                        setTimeout(() => {
                            modal.querySelectorAll('[data-loaded="0"]').forEach(slide => {
                                const url = slide.dataset.image;
                                const img = new Image;
                                img.src = url;
                                img.onload = () => {
                                    slide.style.backgroundImage = `url("${url}")`;
                                    slide.dataset.loaded = "1";
                                };
                            });
                            modal.querySelectorAll('[data-loadedf="0"]').forEach(slide => {
                                const url = slide.dataset.full;
                                const img = new Image;
                                img.src = url;
                                img.onload = () => {
                                    slide.src = url;
                                    slide.dataset.loadedf = "1";
                                };
                            });
                            modal.querySelectorAll('[data-loadedfr="0"]').forEach(slide => {
                                const nhtml = slide.dataset.frame;
                                slide.innerHTML = this.bxd(nhtml);
                                slide.dataset.loaded = "1";
                            });
                            modal.querySelectorAll('[data-loadedv="0"]').forEach(slide => {
                                const nhtml = slide.dataset.video;
                                slide.outerHTML = this.bxd(nhtml);
                                slide.dataset.loaded = "1";
                            });
                            modal.querySelectorAll('[data-loadedmap="0"]').forEach(el => {
                                const encoded = el.dataset.map;
                                el.outerHTML = this.bxd(encoded);
                            });
                        }, 10);
                    } catch (err) {
                        console.error("Swiffle: error while finalizing the modal, forced close to avoid a global deadlock.", err);
                        this.swiffle_close_all_modals();
                        document.body.classList.remove("swiffle-no-scroll");
                    }
                    this.swiffle_sw_initEvt = {};
                    this.swiffle_gallery_init(this.shadow.querySelector(".modal.side.open"));
                    return;
                }
                if (topel.dataset && topel.dataset.action && topel.dataset.nav) {
                    if (topel.dataset.action == "navigate") {
                        if (this.isInEditor()) {
                            this.swiffle_toast(this.swiffleTop._swiffle__("Edition mode, navigation cancelled!"));
                        } else {
                            this.swiffleNavigate(topel.dataset.nav, window);
                        }
                        return;
                    }
                    if (topel.dataset.action == "navigatenew") {
                        if (this.isInEditor()) {
                            this.swiffle_toast(this.swiffleTop._swiffle__("Edition mode, navigation cancelled!"));
                        } else {
                            window.open(topel.dataset.nav, "_blank").focus();
                        }
                        return;
                    }
                }
                if (!topel.classList.contains("doModal")) {
                    if (this.isFlipping) {
                        return;
                    }
                    this.isFlipping = true;
                    setTimeout(() => {
                        this.isFlipping = false;
                    }, 500);
                    const back = topel.querySelector(".swiffle-card-back");
                    if (back && back.dataset.html64) {
                        back.innerHTML = this.bxd(back.dataset.html64);
                        delete back.dataset.html64;
                        this.swiffle_apply_gallery_transform(back);
                    }
                    topel.classList.toggle("swiffle-card-flipped");
                    setTimeout(() => {
                        topel.querySelectorAll(".swiffle-spoiler-container").forEach(container => {
                            const wrapper = container.querySelector(".swiffle-spoiler-wrapper");
                            const toggle = container.querySelector(".swiffle-spoiler-toggle");
                            const label = container.querySelector(".swiffle-spoiler-label");
                            if (wrapper.scrollHeight <= wrapper.clientHeight) {
                                toggle.style.display = "none";
                                label.style.display = "none";
                            }
                        });
                        topel.querySelectorAll('[data-loaded="0"]').forEach(slide => {
                            const url = slide.dataset.image;
                            const img = new Image;
                            img.src = url;
                            img.onload = () => {
                                slide.style.backgroundImage = `url("${url}")`;
                                slide.dataset.loaded = "1";
                            };
                        });
                        topel.querySelectorAll('[data-loadedf="0"]').forEach(slide => {
                            const url = slide.dataset.full;
                            const img = new Image;
                            img.src = url;
                            img.onload = () => {
                                slide.src = url;
                                slide.dataset.loadedf = "1";
                            };
                        });
                        topel.querySelectorAll('[data-loadedfr="0"]').forEach(slide => {
                            const nhtml = slide.dataset.frame;
                            slide.innerHTML = this.bxd(nhtml);
                            slide.dataset.loaded = "1";
                        });
                        topel.querySelectorAll('[data-loadedv="0"]').forEach(slide => {
                            const nhtml = slide.dataset.video;
                            slide.outerHTML = this.bxd(nhtml);
                            slide.dataset.loaded = "1";
                        });
                        topel.querySelectorAll('[data-loadedmap="0"]').forEach(el => {
                            const encoded = el.dataset.map;
                            el.outerHTML = this.bxd(encoded);
                        });
                    }, 300);
                    this.swiffle_gallery_init(topel.querySelector(".swiffle-card-back"));
                }
            }
            this.swiffle_sw_initEvt = {};
        } else {
            if (this.swiffle_sw_initEvt.swiffle_card.classList.contains("swipable")) {
                const deltaX = this.swiffle_sw_initEvt.currentX - vx;
                const thresholdLeft = 60;
                const thresholdRight = 40;
                if (deltaX > thresholdLeft) {
                    this.swiffle_onSwipeSuccess("forward");
                } else if (deltaX < -thresholdRight) {
                    this.swiffle_onSwipeSuccess("backward");
                } else {
                    this.swiffle_sw_initEvt.swiffle_card.style.marginLeft = "0";
                    this.swiffle_sw_initEvt.swiffle_card.style.marginTop = "0";
                    this.swiffle_onSwipeCancel();
                }
            }
        }
        this.swiffle_sw_initEvt = {};
    };
}

if (!customElements.get("swiffle-grid")) {
    customElements.define("swiffle-grid", MyComponent);
}

window.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".swiffle-blockBody").forEach(container => {
        const datak = container.getAttribute("data-datak");
        if (!datak) return;
        if (!container.querySelector("swiffle-grid")) {
            container.innerHTML = `<swiffle-grid datak="${datak}"></swiffle-grid>`;
        }
    });
});
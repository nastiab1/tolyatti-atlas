/* Landing page: wheel-to-horizontal scrolling and postcard lightbox. */
'use strict';

const worksScroll = document.querySelector('.works-scroll');
if (worksScroll) {
    worksScroll.addEventListener('wheel', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey ||
            Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
        const max = worksScroll.scrollWidth - worksScroll.clientWidth;
        if (max <= 1) return;
        const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? worksScroll.clientWidth : 1;
        const delta = event.deltaY * scale;
        const current = worksScroll.scrollLeft;
        // At either end, allow the page to scroll normally again.
        if ((delta < 0 && current <= 1) || (delta > 0 && current >= max - 1)) return;
        event.preventDefault();
        worksScroll.scrollLeft = Math.max(0, Math.min(max, current + delta));
    }, { passive: false });
}

// Keep unloaded or missing assets from displaying broken image icons.
for (const image of document.querySelectorAll('.work-image img')) {
    const frame = image.closest('.work-image');
    const update = () => {
        const loaded = image.naturalWidth > 0;
        image.hidden = !loaded;
        frame.classList.toggle('is-loaded', loaded);
        if (frame instanceof HTMLButtonElement) frame.disabled = !loaded;
    };
    image.addEventListener('load', update);
    image.addEventListener('error', update);
    if (image.complete) update();
    else if (frame instanceof HTMLButtonElement) frame.disabled = true;
}

const preview = document.querySelector('#postcard-lightbox');
const previewImage = preview?.querySelector('.preview-image');
let previewTrigger = null;
if (preview && previewImage) {
    for (const trigger of document.querySelectorAll('[data-preview]')) {
        trigger.addEventListener('click', () => {
            const image = trigger.querySelector('img');
            if (!image || !image.naturalWidth || preview.open) return;
            previewTrigger = trigger;
            previewImage.src = trigger.dataset.fullSrc || image.currentSrc || image.src;
            previewImage.alt = image.alt;
            preview.showModal();
            document.body.classList.add('preview-open');
        });
    }
    // If a full-size request fails, retain the available thumbnail.
    previewImage.addEventListener('error', () => {
        if (!preview.open) return;
        const thumbnail = previewTrigger?.querySelector('img');
        const src = thumbnail?.currentSrc || thumbnail?.src;
        if (src && previewImage.src !== src) previewImage.src = src;
    });
    // Clicking the image, background or close button dismisses the preview.
    preview.addEventListener('click', () => preview.close());
    preview.addEventListener('close', () => {
        document.body.classList.remove('preview-open');
        previewImage.removeAttribute('src');
        previewImage.alt = '';
        previewTrigger?.focus({ preventScroll: true });
        previewTrigger = null;
    });
}

// Keep both languages on this page and share the choice with the atlas.
const languageControls = document.querySelector('.landing-languages');
if (languageControls) {
    const languageKey = 'atlas-language';
    const languageButtons = languageControls.querySelectorAll('[data-landing-language]');
    const translations = ['text', 'alt', 'aria-label', 'title'].flatMap(attribute => {
        const key = attribute === 'text' ? 'data-ru' : `data-ru-${attribute}`;
        return Array.from(document.querySelectorAll(`[${key}]`), element => ({
            element,
            attribute,
            en: attribute === 'text' ? element.textContent : element.getAttribute(attribute),
            ru: element.getAttribute(key)
        }));
    });
    let currentLanguage = 'en';

    function showLanguage(language) {
        if (language === currentLanguage) return;
        currentLanguage = language;
        document.documentElement.lang = language;
        for (const { element, attribute, en, ru } of translations) {
            const value = language === 'ru' ? ru : en;
            if (attribute === 'text') element.textContent = value;
            else element.setAttribute(attribute, value);
        }
        for (const button of languageButtons) {
            button.setAttribute('aria-pressed', String(button.dataset.landingLanguage === language));
        }
    }

    function syncLanguage() {
        try {
            showLanguage(localStorage.getItem(languageKey) === 'ru' ? 'ru' : 'en');
        } catch { /* The English page is usable without storage. */ }
    }

    for (const button of languageButtons) {
        button.addEventListener('click', () => {
            const language = button.dataset.landingLanguage;
            showLanguage(language);
            try { localStorage.setItem(languageKey, language); } catch { /* Current page still switches. */ }
        });
    }
    syncLanguage();
    window.addEventListener('pageshow', syncLanguage);
    window.addEventListener('storage', event => {
        if (event.key === languageKey || event.key === null) syncLanguage();
    });
    languageControls.hidden = false;
}

const toTop = document.querySelector('.landing-to-top');
const hero = document.querySelector('#main');
if (toTop && hero) {
    const updateToTop = () => { toTop.hidden = window.scrollY < 240; };
    window.addEventListener('scroll', updateToTop, { passive: true });
    window.addEventListener('pageshow', updateToTop);
    toTop.addEventListener('click', () => {
        hero.focus({ preventScroll: true });
        window.scrollTo({ top: 0 });
    });
    updateToTop();
}

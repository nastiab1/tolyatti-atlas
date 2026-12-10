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
            previewImage.src = image.currentSrc || image.src;
            previewImage.alt = image.alt;
            preview.showModal();
            document.body.classList.add('preview-open');
        });
    }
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

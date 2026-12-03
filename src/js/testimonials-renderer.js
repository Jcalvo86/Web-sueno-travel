/**
 * Shared dynamic testimonials fetcher and carousel renderer
 * for Home (index.html), Trip (viaje.html) and Destination (destino.html).
 */

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export async function fetchPublishedTestimonials() {
    let checks = 0;
    while (!window.DataSource && checks < 20) {
        await new Promise(r => setTimeout(r, 100));
        checks++;
    }
    if (!window.DataSource) return [];
    try {
        const items = await window.DataSource.getItems('cms_testimonials');
        if (!Array.isArray(items)) return [];
        return items
            .filter(item => !item.is_draft && !item.isDraft)
            .sort((a, b) => (Number(a.sort_order ?? a.sortOrder) || 0) - (Number(b.sort_order ?? b.sortOrder) || 0));
    } catch (e) {
        console.warn('Error loading cms_testimonials:', e);
        return [];
    }
}

export function renderTestimonialsCarousel(containerEl, testimonials, options = {}) {
    if (!containerEl || !Array.isArray(testimonials) || testimonials.length === 0) return;

    const lang = window.i18n?.getCurrentLang?.() || 'es';
    const prevLabel = window.i18n?.t('testimonios.prev', 'home') || (lang === 'en' ? 'Previous testimonial' : 'Testimonio anterior');
    const nextLabel = window.i18n?.t('testimonios.next', 'home') || (lang === 'en' ? 'Next testimonial' : 'Testimonio siguiente');
    const dotsAria = window.i18n?.t('testimonios.testimonialDots', 'home') || (lang === 'en' ? 'Testimonials' : 'Testimonios');
    const viewDotLabel = window.i18n?.t('testimonios.viewDot', 'home') || (lang === 'en' ? 'View testimonial' : 'Ver testimonio');

    const slidesHtml = testimonials.map((item, idx) => {
        const title = lang === 'en' ? (item.title_en || item.title) : item.title;
        const location = lang === 'en' ? (item.location_en || item.location) : item.location;
        const text = lang === 'en' ? (item.text_en || item.text) : item.text;
        const photos = Array.isArray(item.photos) ? item.photos.filter(p => p && p.url).slice(0, 3) : [];
        const gridCols = photos.length === 1 ? 'grid-cols-1 max-w-xs mx-auto' : photos.length === 2 ? 'grid-cols-2 max-w-xl mx-auto' : 'grid-cols-3';

        const photosHtml = photos.length > 0
            ? `<div class="grid ${gridCols} gap-2 md:gap-4 mb-8">
                ${photos.map(p => `
                    <div class="aspect-[3/4] rounded-2xl overflow-hidden">
                        <img class="testimonial-photo w-full h-full object-cover" src="${escapeHtml(p.url)}" alt="${escapeHtml(p.alt || title)}" loading="lazy">
                    </div>`).join('')}
               </div>`
            : '';

        return `
            <article class="testimonial-slide ${idx === 0 ? 'is-active' : ''}" data-index="${idx}">
                <div class="bg-white rounded-[32px] shadow-xl border border-[#CBC2B9]/30 p-6 md:p-10">
                    ${photosHtml}
                    <div class="text-center max-w-3xl mx-auto space-y-3">
                        <h3 class="font-display-lg text-2xl md:text-3xl text-[#7F5621]">${escapeHtml(title)}</h3>
                        <p class="text-sm font-bold tracking-[0.16em] uppercase text-[#32291F]/60">${escapeHtml(location)}</p>
                        <p class="text-[#32291F]/80 text-base md:text-lg leading-relaxed pt-2">${escapeHtml(text)}</p>
                    </div>
                </div>
            </article>`;
    }).join('');

    const navHtml = testimonials.length > 1
        ? `<div class="flex items-center justify-center gap-4 mt-10">
                <button type="button" data-role="prev"
                    class="testimonial-nav w-11 h-11 rounded-full border border-[#17150F] bg-white text-[#17150F] hover:bg-[#17150F] hover:text-white transition-colors duration-200 inline-flex items-center justify-center"
                    aria-label="${escapeHtml(prevLabel)}">
                    <span class="material-symbols-outlined text-xl">chevron_left</span>
                </button>
                <div data-role="dots" class="flex items-center gap-2" role="tablist" aria-label="${escapeHtml(dotsAria)}">
                    ${testimonials.map((_, i) => `
                        <button type="button" data-dot="${i}" class="min-h-[44px] min-w-[44px] inline-flex items-center justify-center" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" aria-label="${escapeHtml(viewDotLabel)} ${i + 1}">
                            <span class="testimonial-dot-mark h-2 rounded-full transition-all duration-200 block ${i === 0 ? 'bg-[#7F5621] w-8' : 'bg-[#CBC2B9] w-2'}"></span>
                        </button>`).join('')}
                </div>
                <button type="button" data-role="next"
                    class="testimonial-nav w-11 h-11 rounded-full border border-[#17150F] bg-[#17150F] text-white hover:bg-[#252219] transition-colors duration-200 inline-flex items-center justify-center"
                    aria-label="${escapeHtml(nextLabel)}">
                    <span class="material-symbols-outlined text-xl">chevron_right</span>
                </button>
           </div>`
        : '';

    const wrapperClass = options.compact ? 'relative max-w-4xl mx-auto' : 'relative max-w-5xl mx-auto';
    containerEl.innerHTML = `<div class="${wrapperClass}"><div data-role="track">${slidesHtml}</div>${navHtml}</div>`;

    if (testimonials.length <= 1) return;

    let currentIdx = 0;
    const slides = containerEl.querySelectorAll('.testimonial-slide');
    const dotButtons = containerEl.querySelectorAll('[data-dot]');

    const showSlide = (idx) => {
        currentIdx = (idx + slides.length) % slides.length;
        slides.forEach((s, i) => s.classList.toggle('is-active', i === currentIdx));
        dotButtons.forEach((btn, i) => {
            const active = i === currentIdx;
            btn.setAttribute('aria-selected', active ? 'true' : 'false');
            const mark = btn.querySelector('.testimonial-dot-mark');
            if (mark) {
                mark.classList.toggle('bg-[#7F5621]', active);
                mark.classList.toggle('w-8', active);
                mark.classList.toggle('bg-[#CBC2B9]', !active);
                mark.classList.toggle('w-2', !active);
            }
        });
    };

    containerEl.querySelector('[data-role="prev"]')?.addEventListener('click', () => showSlide(currentIdx - 1));
    containerEl.querySelector('[data-role="next"]')?.addEventListener('click', () => showSlide(currentIdx + 1));
    dotButtons.forEach((btn, i) => btn.addEventListener('click', () => showSlide(i)));
}

import SEOManager from './seo-manager.js';
import { fetchPublishedTestimonials } from './testimonials-renderer.js';

const escapeHtml = (str = '') =>
    String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const formatArticleContent = (raw = '') => {
    if (!raw) return '';
    if (/<[a-z][\s\S]*>/i.test(raw)) return raw;
    return raw
        .split(/\n{2,}/)
        .map(block => `<p>${escapeHtml(block.trim()).replace(/\n/g, '<br>')}</p>`)
        .join('');
};

const getInitials = (name = '') => {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'ST';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const toSlug = (text = '') => {
    if (window.generateSlug) return window.generateSlug(text);
    return String(text)
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
};

export const loadArticleData = async () => {
    const params = new URLSearchParams(window.location.search);
    const articleId = params.get('id');

    const showError = (msg) => {
        const loader = document.getElementById('loading-state');
        if (loader) {
            loader.innerHTML = `
                <span class="material-symbols-outlined text-secondary text-5xl">error</span>
                <p class="text-on-surface font-semibold text-lg mt-2">${msg}</p>
                <a href="conocenos.html" class="mt-4 inline-block bg-primary text-white font-bold px-6 py-2.5 rounded-lg hover:bg-primary/90 transition-colors">Volver a Conócenos</a>
            `;
        }
    };

    if (!articleId) {
        showError('No se especificó un identificador de artículo.');
        return;
    }

    try {
        let checks = 0;
        while (!window.DataSource && checks < 15) {
            await new Promise(r => setTimeout(r, 100));
            checks++;
        }

        let articles = [];
        if (window.DataSource) {
            try {
                articles = await window.DataSource.getItems('cms_posts') || [];
            } catch (e) {
                console.warn('No se pudo consultar DataSource cms_posts, evaluando fallback:', e);
            }
        }

        // Si no hay artículos en BD o no se encuentra, usar SEED_ARTICLES
        const seedArticles = window.Glosaurio?.SEED_ARTICLES || [];
        if (!articles.length) {
            articles = seedArticles;
        }

        let article = articles.find(a => a.id === articleId || a.slug === articleId);
        if (!article && seedArticles.length) {
            article = seedArticles.find(a => a.id === articleId || a.slug === articleId);
        }

        if (!article) {
            showError('El artículo solicitado no existe o no se encuentra disponible.');
            return;
        }

        // Render UI
        document.title = `${article.title} | Sueño Travel`;
        document.getElementById('article-title').textContent = article.title;
        document.getElementById('article-tag').textContent = article.tag || article.category || 'Blog';
        document.getElementById('article-excerpt').textContent = article.excerpt || article.summary || '';
        document.getElementById('article-author').textContent = article.author || 'Equipo Sueño Travel';
        document.getElementById('article-author-role').textContent = article.authorRole || '';
        
        const avatarEl = document.getElementById('article-author-avatar');
        if (article.authorAvatar) {
            avatarEl.src = article.authorAvatar;
            avatarEl.alt = article.author || 'Autor';
        } else {
            avatarEl.style.display = 'none';
        }

        const headerImgEl = document.getElementById('article-header-image');
        const coverImageUrl = article.headerImage || article.coverImage || article.cover_image;
        const focusX = Math.max(0, Math.min(100, Number.isFinite(Number(article.cover_focus_x ?? article.coverFocusX)) ? Number(article.cover_focus_x ?? article.coverFocusX) : 50));
        const focusY = Math.max(0, Math.min(100, Number.isFinite(Number(article.cover_focus_y ?? article.coverFocusY)) ? Number(article.cover_focus_y ?? article.coverFocusY) : 50));
        if (coverImageUrl) {
            headerImgEl.src = coverImageUrl;
            headerImgEl.alt = article.title;
            headerImgEl.style.objectPosition = `${focusX}% ${focusY}%`;
        } else {
            headerImgEl.parentElement.style.display = 'none';
        }

        document.getElementById('article-content').innerHTML = formatArticleContent(article.content || '');

        // Metadatos de viaje realizado (fecha + enlace al itinerario)
        const tripDateLabel = article.trip_date_label || article.tripDateLabel || '';
        const relatedTravelId = article.related_travel_id || article.relatedTravelId || '';
        const tripMetaEl = document.getElementById('article-trip-meta');
        if (tripMetaEl && (tripDateLabel || relatedTravelId)) {
            const metaParts = [];
            if (tripDateLabel) {
                metaParts.push(`
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/10 text-secondary text-xs font-bold">
                        <span class="material-symbols-outlined text-sm">event_available</span>
                        <span>${escapeHtml(tripDateLabel)}</span>
                    </span>
                `);
            }
            if (relatedTravelId && window.DataSource) {
                try {
                    const travels = await window.DataSource.getItems('travel') || [];
                    const relTravel = travels.find(t => t.id === relatedTravelId);
                    if (relTravel) {
                        const slug = toSlug(relTravel.title || relTravel.name || '');
                        const linkLabel = window.i18n?.t('verItinerarioRelacionado', 'blog') || 'Ver itinerario de este viaje';
                        metaParts.push(`
                            <a href="viaje.html?nombre=${encodeURIComponent(slug)}" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary text-white text-xs font-bold hover:bg-secondary transition-colors">
                                <span class="material-symbols-outlined text-sm">flight_takeoff</span>
                                <span data-i18n="verItinerarioRelacionado">${escapeHtml(linkLabel)}</span>
                            </a>
                        `);
                    }
                } catch (err) {
                    console.warn('No se pudo cargar el viaje relacionado:', err);
                }
            }
            if (metaParts.length > 0) {
                tripMetaEl.innerHTML = metaParts.join('');
                tripMetaEl.classList.remove('hidden');
                tripMetaEl.classList.add('flex');
            }
        }

        // Comentarios de los pasajeros + Recomendaciones vinculadas a esta Bitácora
        const rawComments = Array.isArray(article.passenger_comments)
            ? article.passenger_comments
            : (Array.isArray(article.passengerComments) ? article.passengerComments : []);
        const validComments = rawComments
            .filter(c => c && ((c.author || '').trim() || (c.text || '').trim()))
            .map(c => ({
                author: c.author || 'Viajero Sueño Travel',
                origin: c.origin || '',
                text: c.text || '',
                photoUrl: '',
                photoAlt: ''
            }));

        let linkedTestimonials = [];
        try {
            const allTestimonials = await fetchPublishedTestimonials();
            const isEn = window.i18n?.getCurrentLang?.() === 'en';
            const articleKeys = new Set([article.id, article.slug].filter(Boolean));
            linkedTestimonials = (allTestimonials || [])
                .filter(t => {
                    const ids = Array.isArray(t.blog_post_ids)
                        ? t.blog_post_ids
                        : (Array.isArray(t.blogPostIds) ? t.blogPostIds : []);
                    return ids.some(id => articleKeys.has(id));
                })
                .map(t => {
                    const firstPhoto = Array.isArray(t.photos)
                        ? t.photos.find(p => p && (p.url || '').trim())
                        : null;
                    const author = (isEn && t.title_en ? t.title_en : t.title) || 'Viajero Sueño Travel';
                    return {
                        author,
                        origin: (isEn && t.location_en ? t.location_en : t.location) || '',
                        text: (isEn && t.text_en ? t.text_en : t.text) || '',
                        photoUrl: firstPhoto ? firstPhoto.url.trim() : '',
                        photoAlt: (firstPhoto && (firstPhoto.alt || '').trim()) || author
                    };
                })
                .filter(c => (c.author || '').trim() || (c.text || '').trim());
        } catch (err) {
            console.warn('No se pudieron cargar recomendaciones vinculadas a la bitácora:', err);
        }

        const combinedComments = [...validComments, ...linkedTestimonials];
        const commentsSection = document.getElementById('passenger-comments-section');
        const commentsGrid = document.getElementById('passenger-comments-grid');
        if (commentsSection && commentsGrid && combinedComments.length > 0) {
            commentsGrid.innerHTML = combinedComments.map(c => {
                const author = escapeHtml(c.author || 'Viajero Sueño Travel');
                const origin = escapeHtml(c.origin || '');
                const text = escapeHtml(c.text || '').replace(/\n/g, '<br>');
                const initials = escapeHtml(getInitials(c.author || 'ST'));
                const photoHtml = c.photoUrl
                    ? `
                        <div class="aspect-[16/10] w-full overflow-hidden bg-surface-container-low">
                            <img src="${escapeHtml(c.photoUrl)}" alt="${escapeHtml(c.photoAlt || author)}" class="w-full h-full object-cover" loading="lazy">
                        </div>
                    `
                    : '';
                return `
                    <blockquote class="bg-surface border border-outline-variant/40 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between relative">
                        ${photoHtml}
                        <div class="p-6 md:p-8 flex flex-col justify-between gap-5 flex-1">
                            <span class="material-symbols-outlined text-3xl text-secondary/30 select-none">format_quote</span>
                            <p class="text-on-surface-variant text-sm md:text-base leading-relaxed italic">"${text}"</p>
                            <footer class="flex items-center gap-3 pt-4 border-t border-outline-variant/20">
                                <div class="w-10 h-10 rounded-full bg-secondary/15 text-secondary font-bold text-xs flex items-center justify-center shrink-0 border border-secondary/20">
                                    ${initials}
                                </div>
                                <div>
                                    <p class="font-bold text-primary text-sm">${author}</p>
                                    ${origin ? `<p class="text-xs text-on-surface-variant/80">${origin}</p>` : ''}
                                </div>
                            </footer>
                        </div>
                    </blockquote>
                `;
            }).join('');
            commentsSection.classList.remove('hidden');
        }

        // Dynamic SEO & AEO (Open Graph, Meta Tags & Schema.org JSON-LD)
        const canonicalUrl = `https://suenotravel.cl/articulo.html?id=${encodeURIComponent(article.id || article.slug)}`;
        const ogImage = coverImageUrl ? (coverImageUrl.startsWith('http') ? coverImageUrl : `https://suenotravel.cl/${coverImageUrl}`) : 'https://suenotravel.cl/Imagenes/Sueno-travel-1.webp';
        
        SEOManager.updateMetaTags({
            title: `${article.title} | Sueño Travel`,
            description: article.excerpt || article.summary || '',
            image: ogImage,
            url: canonicalUrl
        });

        SEOManager.injectJSONLD({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "headline": article.title,
            "description": article.excerpt || article.summary || '',
            "image": ogImage,
            "author": {
                "@type": "Person",
                "name": article.author || "Jessica Lagos"
            },
            "publisher": {
                "@type": "Organization",
                "name": "Sueño Travel",
                "logo": {
                    "@type": "ImageObject",
                    "url": "https://suenotravel.cl/Imagenes/logo_suenoTravel%20Chile.svg"
                }
            },
            "mainEntityOfPage": canonicalUrl,
            "datePublished": article.createdAt || "2025-01-01"
        });

        // Render Related Articles
        const allAvailable = articles.length >= seedArticles.length ? articles : [...articles, ...seedArticles];
        const uniqueArticles = Array.from(new Map(allAvailable.map(item => [item.id || item.slug, item])).values());
        const related = uniqueArticles.filter(a => (a.id !== article.id && a.slug !== article.id)).slice(0, 2);

        const relatedSection = document.getElementById('related-articles-section');
        const relatedGrid = document.getElementById('related-articles-grid');
        if (relatedSection && relatedGrid && related.length > 0) {
            relatedGrid.innerHTML = related.map(rel => {
                const relFocusX = Math.max(0, Math.min(100, Number.isFinite(Number(rel.cover_focus_x ?? rel.coverFocusX)) ? Number(rel.cover_focus_x ?? rel.coverFocusX) : 50));
                const relFocusY = Math.max(0, Math.min(100, Number.isFinite(Number(rel.cover_focus_y ?? rel.coverFocusY)) ? Number(rel.cover_focus_y ?? rel.coverFocusY) : 50));
                return `
                <a href="articulo.html?id=${encodeURIComponent(rel.id || rel.slug)}" class="group bg-surface rounded-2xl overflow-hidden border border-outline-variant/30 hover:border-secondary transition-all flex flex-col">
                    <div class="aspect-[16/10] overflow-hidden">
                        <img src="${rel.headerImage || rel.coverImage || rel.cover_image || 'Imagenes/Sueno-travel-1.webp'}" alt="${rel.title}" style="object-position: ${relFocusX}% ${relFocusY}%;" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                    </div>
                    <div class="p-6 flex flex-col flex-grow">
                        <span class="text-xs font-bold uppercase tracking-wider text-secondary mb-2">${rel.tag || rel.category || 'Bitácora'}</span>
                        <h4 class="text-lg font-bold text-primary group-hover:text-secondary transition-colors line-clamp-2 mb-2 font-display-lg">${rel.title}</h4>
                        <p class="text-on-surface-variant text-sm line-clamp-2 mb-4">${rel.excerpt || rel.summary || ''}</p>
                        <span class="mt-auto inline-flex items-center gap-1 text-sm font-bold text-secondary">
                            Leer historia <span class="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">arrow_forward</span>
                        </span>
                    </div>
                </a>
            `;
            }).join('');
            relatedSection.classList.remove('hidden');
        }

        // Transition states
        document.getElementById('loading-state').classList.add('hidden');
        document.getElementById('content-state').classList.remove('hidden');

        if (window.i18n && typeof window.i18n.applyTranslations === 'function') {
            window.i18n.applyTranslations('blog');
        }

    } catch (e) {
        console.error(e);
        showError('Ocurrió un error al cargar el artículo.');
    }
};

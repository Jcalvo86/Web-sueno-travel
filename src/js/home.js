// home.js - Extracted logic for home page interactions
import { fetchPublishedTestimonials, renderTestimonialsCarousel } from './testimonials-renderer.js';

// ==========================================
// GLOBALS & CONSTANTS
// ==========================================
const FALLBACK_IMAGES = {
    egipto: 'Imagenes/egipto5.webp',
    jordania: 'Imagenes/jordania-alex-vasey.webp',
    grecia: 'Imagenes/athens-the-parthenon-on-the-acropolis-2026-03-25-22-47-31-utc.webp',
    turquia: 'Imagenes/blue-mosque-in-istanbul-2026-03-17-19-36-03-utc.webp',
    turquía: 'Imagenes/blue-mosque-in-istanbul-2026-03-17-19-36-03-utc.webp'
};

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?q=80&w=1920';

const VISITAR_DATA = {
    egipto: {
        images: [
            'Imagenes/egipto5.webp',
            'Imagenes/egipto6.webp',
            'Imagenes/egipto7.webp',
            'Imagenes/egipto8.webp'
        ],
        locations: [
            {
                title: 'Pirámides de Giza',
                title_en: 'Pyramids of Giza',
                desc: 'Contempla la última de las Siete Maravillas del Mundo Antiguo que aún permanece en pie.',
                desc_en: 'Behold the last of the Seven Wonders of the Ancient World still standing.',
                icon: 'history_edu'
            },
            {
                title: 'Templos de Luxor y Karnak',
                title_en: 'Temples of Luxor and Karnak',
                desc: 'Camina por las avenidas de esfinges y contempla las colosales columnas talladas en piedra.',
                desc_en: 'Walk down the avenues of sphinxes and gaze at the colossal stone-carved columns.',
                icon: 'account_balance'
            },
            {
                title: 'El Nilo en Dahabiya',
                title_en: 'The Nile in a Dahabiya',
                desc: 'Navega en una embarcación tradicional de vela para una experiencia íntima e histórica.',
                desc_en: 'Sail on a traditional sailboat for an intimate and historical experience.',
                icon: 'sailing'
            }
        ]
    },
    jordania: {
        images: [
            'Imagenes/jordania-alex-vasey.webp',
            'Imagenes/jordania-emile-guillemot.webp',
            'Imagenes/jordania-hisham-zayadneh.webp',
            'Imagenes/jordania-juli-kosolapova.webp'
        ],
        locations: [
            {
                title: 'Petra: La Ciudad Rosa',
                title_en: 'Petra: The Rose City',
                desc: 'Caminata por el Siq para descubrir una ciudad esculpida directamente en los acantilados.',
                desc_en: 'Hike through the Siq to discover a city carved directly into the cliffs.',
                icon: 'landscape'
            },
            {
                title: 'Desierto de Wadi Rum',
                title_en: 'Wadi Rum Desert',
                desc: 'Explora dunas rojizas en 4x4 y descansa en un campamento de lujo bajo el cielo estrellado.',
                desc_en: 'Explore red dunes in a 4x4 and rest in a luxury camp under the starry sky.',
                icon: 'wb_sunny'
            },
            {
                title: 'El Mar Muerto',
                title_en: 'The Dead Sea',
                desc: 'Flota sin esfuerzo en las aguas más saladas y terapéuticas del planeta.',
                desc_en: 'Float effortlessly in the saltiest and most therapeutic waters on the planet.',
                icon: 'waves'
            }
        ]
    },
    grecia: {
        images: [
            'Imagenes/athens-the-parthenon-on-the-acropolis-2026-03-25-22-47-31-utc.webp',
            'Imagenes/santorini-greece-2026-03-24-14-11-27-utc.webp',
            'Imagenes/grecia-constantinos-kollias.webp',
            'Imagenes/grecia-johnny-africa.webp'
        ],
        locations: [
            {
                title: 'Acrópolis de Atenas',
                title_en: 'Acropolis of Athens',
                desc: 'El corazón de la civilización occidental bajo el sol radiante del Mediterráneo.',
                desc_en: 'The heart of Western civilization beneath the radiant Mediterranean sun.',
                icon: 'architecture'
            },
            {
                title: 'Santorini al Atardecer',
                title_en: 'Santorini at Sunset',
                desc: 'Disfruta de las icónicas cúpulas azules y vistas infinitas sobre el mar Egeo.',
                desc_en: 'Enjoy the iconic blue domes and endless views over the Aegean Sea.',
                icon: 'wb_twilight'
            },
            {
                title: 'Delos Sagrado',
                title_en: 'Sacred Delos',
                desc: 'Explora la isla mitológica del nacimiento de Apolo, repleta de ruinas y mosaicos.',
                desc_en: 'Explore the mythological island of Apollo\'s birth, full of ruins and mosaics.',
                icon: 'theater_comedy'
            }
        ]
    },
    turquia: {
        images: [
            'Imagenes/blue-mosque-in-istanbul-2026-03-17-19-36-03-utc.webp',
            'Imagenes/balloons-in-love-valley-cappadocia-flights-in-go-2026-03-18-04-25-34-utc.webp',
            'Imagenes/efeso-biblioteca-celso.webp',
            'Imagenes/evening-view-of-hagia-sophia-in-istanbul-2026-03-23-22-59-29-utc.webp'
        ],
        locations: [
            {
                title: 'Magia de Estambul',
                title_en: 'Magic of Istanbul',
                desc: 'Navega entre dos continentes y déjate envolver por los aromas de sus especias.',
                desc_en: 'Sail between two continents and let yourself be enveloped by the aromas of its spices.',
                icon: 'synagogue'
            },
            {
                title: 'Capadocia en Globo',
                title_en: 'Cappadocia by Balloon',
                desc: 'Vuela al amanecer sobre las chimeneas de hadas y valles lunares.',
                desc_en: 'Fly at dawn over the fairy chimneys and lunar valleys.',
                icon: 'flight_takeoff'
            },
            {
                title: 'Éfeso Antiguo',
                title_en: 'Ancient Ephesus',
                desc: 'Camina por la Vía del Puerto y maravíllate ante la magnífica Biblioteca de Celso.',
                desc_en: 'Walk down the Harbour Street and marvel at the magnificent Library of Celsus.',
                icon: 'temple_hindu'
            }
        ]
    }
};

const HERO_SLIDES = [
    {
        country: 'jordania',
        location: 'Petra, Jordania',
        location_en: 'Petra, Jordan',
        subtitle: 'Recorre los cañones rosados de Petra y duerme bajo las estrellas de Wadi Rum en una experiencia pensada a tu ritmo.',
        subtitle_en: 'Explore the rose-red canyons of Petra and sleep beneath the stars of Wadi Rum on a journey crafted at your pace.',
        mobileSrc: 'Imagenes/Hero_jordania_mobile.webp',
        layers: [
            { src: 'Imagenes/Hero_jordania_capa3.webp', depth: 0.38 },
            { src: 'Imagenes/Hero_jordania_capa2.webp', depth: 0.24 },
            { src: 'Imagenes/Hero_jordania_capa1.webp', depth: 0.10 },
            { src: 'Imagenes/Hero_jordania_capa0.webp', depth: -0.20, scale: 1.12, offsetY: 60, front: true }
        ]
    },
    {
        country: 'turquia',
        location: 'Estambul, Turquía',
        location_en: 'Istanbul, Turkey',
        subtitle: 'Entre cúpulas otomanas en Estambul y amaneceres sobre Capadocia, vive el encuentro único entre Oriente y el Mediterráneo.',
        subtitle_en: 'Between Ottoman domes in Istanbul and sunrises over Cappadocia, experience the unique crossroads of East and Mediterranean.',
        mobileSrc: 'Imagenes/Hero_turquia_mobile.webp',
        layers: [
            { src: 'Imagenes/Hero_Turquia_capa3.webp', depth: 0.38 },
            { src: 'Imagenes/Hero_Turquia_capa2.webp', depth: 0.24 },
            { src: 'Imagenes/Hero_Turquia_capa1.webp', depth: 0.10 },
            { src: 'Imagenes/Hero_Turquia_capa0.webp', depth: -0.20, scale: 1.12, offsetY: 60, front: true }
        ]
    },
    {
        country: 'egipto',
        location: 'Giza, Egipto',
        location_en: 'Giza, Egypt',
        subtitle: 'Camina entre pirámides milenarias, navega el Nilo en calma y descubre el legado de los faraones junto a guías expertos en español.',
        subtitle_en: 'Walk among ancient pyramids, cruise the calm Nile, and uncover the legacy of the pharaohs with expert Spanish-speaking guides.',
        mobileSrc: 'Imagenes/Hero_egipto_mobile.webp',
        layers: [
            { src: 'Imagenes/Hero_Egipto_capa3.webp', depth: 0.38 },
            { src: 'Imagenes/Hero_Egipto_capa2.webp', depth: 0.24 },
            { src: 'Imagenes/Hero_Egipto_capa1.webp', depth: 0.10 },
            { src: 'Imagenes/Hero_Egipto_capa0.webp', depth: -0.20, scale: 1.12, offsetY: 60, front: true }
        ]
    },
    {
        country: 'marruecos',
        location: 'Marrakech, Marruecos',
        location_en: 'Marrakech, Morocco',
        subtitle: 'Piérdete en medinas históricas, cruza las dunas del Sáhara y descubre la magia de Marrakech, Fez y el desierto a tu ritmo.',
        subtitle_en: 'Get lost in historic medinas, cross the dunes of the Sahara, and discover the magic of Marrakech, Fez, and the desert at your pace.',
        mobileSrc: 'Imagenes/Hero_marruecos_mobile.webp',
        layers: [
            { src: 'Imagenes/Hero_Marruecos_capa3.webp', depth: 0.38 },
            { src: 'Imagenes/Hero_Marruecos_capa2.webp', depth: 0.24 },
            { src: 'Imagenes/Hero_Marruecos_capa1.webp', depth: 0.10 },
            { src: 'Imagenes/Hero_Marruecos_capa0.webp', depth: -0.20, scale: 1.12, offsetY: 60, front: true }
        ]
    }
    /*
    {
        country: 'egipto',
        subtitle: 'Camina entre pirámides milenarias, navega el Nilo en calma y descubre el legado de los faraones junto a guías expertos en español.',
        subtitle_en: 'Walk among ancient pyramids, cruise the calm Nile, and uncover the legacy of the pharaohs with expert Spanish-speaking guides.',
        layers: [
            { src: 'Imagenes/ancient-carvings-and-pillars-against-a-blue-sky-2026-03-18-17-45-57-utc.webp', depth: 0.25 }
        ]
    },
    {
        country: 'turquia',
        subtitle: 'Entre cúpulas otomanas en Estambul y amaneceres sobre Capadocia, vive el encuentro único entre Oriente y el Mediterráneo.',
        subtitle_en: 'Between Ottoman domes in Istanbul and sunrises over Cappadocia, experience the unique crossroads of East and Mediterranean.',
        layers: [
            { src: 'Imagenes/blue-mosque-in-istanbul-2026-03-17-19-36-03-utc.webp', depth: 0.25 }
        ]
    },
    {
        country: 'egipto-nilo',
        subtitle: 'Despierta frente al río eterno en Luxor y Asuán, con traslados privados y cada detalle cuidado antes, durante y después de tu viaje.',
        subtitle_en: 'Wake up facing the eternal river in Luxor and Aswan, with private transfers and every detail cared for before, during, and after your trip.',
        layers: [
            { src: 'Imagenes/boats-and-buildings-along-a-riverbank-in-egypt-2026-03-20-01-00-43-utc.webp', depth: 0.25 }
        ]
    }
    */
];

// ==========================================
// NAVBAR LOGIC
// ==========================================
export function initScrollBehavior() {
    // Delegado a global-header.js
}

// ==========================================
// PARALLAX & VISITAR LOGIC
// ==========================================
let activeBgIndex = 1;
let currentCountry = 'egipto';
let currentPhotoIdx = 0;
let bgCycleInterval = null;

function transitionBackground(newImgUrl) {
    const slide1 = document.getElementById('visitar-bg-1');
    const slide2 = document.getElementById('visitar-bg-2');
    if (!slide1 || !slide2) return;

    if (activeBgIndex === 1) {
        const bg2 = slide2.querySelector('.visitar-slide-bg');
        if (bg2) bg2.style.backgroundImage = `url('${newImgUrl}')`;
        slide2.classList.add('slide-active');
        slide1.classList.remove('slide-active');
        activeBgIndex = 2;
    } else {
        const bg1 = slide1.querySelector('.visitar-slide-bg');
        if (bg1) bg1.style.backgroundImage = `url('${newImgUrl}')`;
        slide1.classList.add('slide-active');
        slide2.classList.remove('slide-active');
        activeBgIndex = 1;
    }
}

function startBgCycle(country) {
    if (bgCycleInterval) clearInterval(bgCycleInterval);
    currentCountry = country;
    currentPhotoIdx = 0;

    const data = VISITAR_DATA[country];
    if (!data || !data.images || data.images.length === 0) return;

    transitionBackground(data.images[0]);

    bgCycleInterval = setInterval(() => {
        currentPhotoIdx = (currentPhotoIdx + 1) % data.images.length;
        transitionBackground(data.images[currentPhotoIdx]);
    }, 6000);
}

export function selectVisitarCountry(country) {
    document.querySelectorAll('.visitar-dest-card').forEach(card => {
        if (card.getAttribute('data-visitar') === country) {
            card.classList.add('active');
        } else {
            card.classList.remove('active');
        }
    });

    const data = VISITAR_DATA[country];
    if (!data) return;

    startBgCycle(country);

    const listContainer = document.getElementById('visitar-list-container');
    if (listContainer) {
        const lang = window.i18n && window.i18n.getCurrentLang ? window.i18n.getCurrentLang() : 'es';
        
        listContainer.innerHTML = data.locations.map(loc => {
            const displayTitle = lang === 'en' ? (loc.title_en || loc.title) : loc.title;
            const displayDesc = lang === 'en' ? (loc.desc_en || loc.desc) : loc.desc;
            
            return `
        <div class="flex gap-6 items-start transition-all duration-300">
            <div class="bg-secondary text-on-primary w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                <span class="material-symbols-outlined">${loc.icon}</span>
            </div>
            <div>
                <h4 class="text-xl font-bold text-secondary-fixed">${displayTitle}</h4>
                <p class="text-sm opacity-80 mt-1">${displayDesc}</p>
            </div>
        </div>`;
        }).join('');
    }
}
window.selectVisitarCountry = selectVisitarCountry;

export function initQueVisitarParallax() {
    const section = document.getElementById('que-visitar');
    const bgContainer = document.getElementById('visitar-parallax-bg');
    if (!section || !bgContainer) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const rect = section.getBoundingClientRect();
                const windowHeight = window.innerHeight;

                if (rect.top < windowHeight && rect.bottom > 0) {
                    const scrolledDistance = windowHeight - rect.top;
                    const totalDistance = windowHeight + rect.height;
                    const scrollPercent = scrolledDistance / totalDistance;

                    const maxTranslateY = 20; 
                    const translateY = (scrollPercent - 0.5) * maxTranslateY * 2;
                    bgContainer.style.transform = `translate3d(0, ${translateY}%, 0)`;
                }
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
}

// ==========================================
// TESTIMONIALS
// ==========================================
let testimonialIndex = 0;
const showTestimonial = (index) => {
    const slides = document.querySelectorAll('.testimonial-slide');
    if (!slides.length) return;
    testimonialIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === testimonialIndex);
    });
    document.querySelectorAll('.testimonial-dot-mark').forEach((mark, i) => {
        const active = i === testimonialIndex;
        mark.classList.toggle('bg-[#7F5621]', active);
        mark.classList.toggle('w-8', active);
        mark.classList.toggle('bg-[#CBC2B9]', !active);
        mark.classList.toggle('w-2', !active);
        mark.parentElement.setAttribute('aria-selected', active ? 'true' : 'false');
    });
};

export function initTestimonials() {
    const slides = document.querySelectorAll('.testimonial-slide');
    const dots = document.getElementById('testimonial-dots');
    const prev = document.getElementById('testimonial-prev');
    const next = document.getElementById('testimonial-next');
    if (!dots || !slides.length) return;
    dots.innerHTML = '';
    const viewDotLabel = window.i18n?.t('testimonios.viewDot', 'home') || 'Ver testimonio';
    slides.forEach((_, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'min-h-[44px] min-w-[44px] inline-flex items-center justify-center';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-label', `${viewDotLabel} ${i + 1}`);
        btn.innerHTML = '<span class="testimonial-dot-mark h-2 w-2 rounded-full bg-[#CBC2B9] transition-all duration-200 block"></span>';
        btn.addEventListener('click', () => showTestimonial(i));
        dots.appendChild(btn);
    });
    if (prev) prev.addEventListener('click', () => showTestimonial(testimonialIndex - 1));
    if (next) next.addEventListener('click', () => showTestimonial(testimonialIndex + 1));
    showTestimonial(0);
}


// ==========================================
// FORM HELPERS
// ==========================================
export function selectFormCountry(countryName) {
    const checkboxes = document.querySelectorAll('#contactFormMain input[name="destino"]');
    checkboxes.forEach(cb => {
        if (cb.value.toLowerCase() === countryName.toLowerCase()) {
            cb.checked = true;
        }
    });

    const heroMessage = document.getElementById('heroMessage');
    if (heroMessage) {
        heroMessage.value = `Me gustaría cotizar un viaje personalizado a ${countryName}. `;
        heroMessage.focus();
    }
}
window.selectFormCountry = selectFormCountry;

export function selectDestinationCheckbox(countryName) {
    const checkboxes = document.querySelectorAll('#contactFormMain input[name="destino"]');
    checkboxes.forEach(cb => {
        if (cb.value.toLowerCase() === countryName.toLowerCase()) {
            cb.checked = true;
        } else {
            cb.checked = false;
        }
    });

    const mainMsg = document.querySelector('#contactFormMain textarea');
    if (mainMsg) {
        mainMsg.value = `Hola, me interesa recibir más información e itinerario detallado sobre el viaje a ${countryName}. `;
        setTimeout(() => mainMsg.focus(), 100);
    }
}
window.selectDestinationCheckbox = selectDestinationCheckbox;

export function setupFormInteractions() {
    const setupFormInteraction = (formId) => {
        const form = document.getElementById(formId);
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Extract values
            const nameInput = e.target.querySelector('input[type="text"]');
            const emailInput = e.target.querySelector('input[type="email"]');
            const msgInput = e.target.querySelector('textarea');
            const checkboxes = e.target.querySelectorAll('input[name="destino"]:checked');

            const name = nameInput ? nameInput.value : '';
            const email = emailInput ? emailInput.value : '';
            const message = msgInput ? msgInput.value : '';
            const destinations = Array.from(checkboxes).map(cb => cb.value);

            const btn = e.target.querySelector('button[type="submit"]') || e.target.querySelector('button');
            const originalContent = btn.innerHTML;
            btn.innerHTML = '<span class="material-symbols-outlined animate-spin">progress_activity</span> Enviando...';
            btn.classList.add('opacity-70');
            btn.disabled = true;

            try {
                const response = await fetch('/api/send', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, message, destinations })
                });

                if (!response.ok) throw new Error('Error al enviar la solicitud.');

                if (window.SuenoAnalytics) {
                    window.SuenoAnalytics.trackEvent('generate_lead', {
                        form_id: formId,
                        trip_type: 'general',
                        destinations: destinations.length > 0 ? destinations.join(', ') : 'No especificado',
                        page_path: window.location.pathname
                    });
                }

                btn.innerHTML = '<span class="material-symbols-outlined">check_circle</span> ¡Recibido!';
                btn.classList.remove('bg-primary');
                btn.classList.add('bg-green-600');

                setTimeout(() => {
                    btn.innerHTML = originalContent;
                    btn.classList.add('bg-primary');
                    btn.classList.remove('bg-green-600', 'opacity-70');
                    btn.disabled = false;
                    e.target.reset();
                }, 3000);

            } catch (err) {
                alert('Ocurrió un error al enviar tu consulta. Por favor, intenta de nuevo o escríbenos directamente.');
                btn.innerHTML = originalContent;
                btn.classList.remove('opacity-70');
                btn.disabled = false;
            }
        });
    };

    setupFormInteraction('heroInquiryForm');
    setupFormInteraction('contactFormMain');
}


// ==========================================
// DYNAMIC CMS TRIPS
// ==========================================
export async function fetchActiveTrips() {
    let checks = 0;
    while (!window.DataSource && checks < 20) {
        await new Promise(r => setTimeout(r, 100));
        checks++;
    }
    if (!window.DataSource) return [];

    let trips = [];
    const lang = window.i18n && typeof window.i18n.getCurrentLang === 'function' ? window.i18n.getCurrentLang() : 'es';

    try {
        const travelItems = await window.DataSource.getItems('travel');
        let departures = [];
        try {
            departures = await window.DataSource.getItems('departure') || [];
        } catch (e) {}

        if (travelItems && travelItems.length > 0) {
            console.log("Raw travelItems from DB:", travelItems);
            trips = travelItems.map(item => {
                const destSum = item.destinationsSummary || item.destinations_summary;
                const isDraft = item.is_published !== undefined ? !item.is_published : (item.isPublished !== undefined ? !item.isPublished : (item.isDraft || false));
                
                const tripDepartures = departures.filter(d => (d.travelId === item.id || d.travel_id === item.id) && (d.status !== 'cancelled'));
                tripDepartures.sort((a, b) => new Date(a.departureDate || a.departure_date) - new Date(b.departureDate || b.departure_date));
                const now = new Date();
                const nextDep = tripDepartures.find(d => new Date(d.departureDate || d.departure_date) >= now) || tripDepartures[0];
                const departureDate = nextDep ? (nextDep.departureDate || nextDep.departure_date) : '';

                let dateStr = '';
                if (departureDate) {
                    try {
                        const d = new Date(departureDate + 'T00:00:00');
                        dateStr = d.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-ES', { month: 'long', year: 'numeric' });
                        dateStr = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
                    } catch(e) { dateStr = departureDate; }
                }

                const rawLoc = lang === 'en' && (item.destinationsSummary_en || item.destinationsSummaryEn || item.destinations_summary_en || item.destination_en || item.destinationEn)
                    ? (item.destinationsSummary_en || item.destinationsSummaryEn || item.destinations_summary_en || item.destination_en || item.destinationEn)
                    : destSum;
                const locStr = Array.isArray(rawLoc) ? rawLoc.join(', ') : (rawLoc != null ? String(rawLoc) : '');

                return {
                    id: item.id,
                    title: lang === 'en' ? (item.title_en || item.titleEn || item.name_en || item.nameEn || item.title || item.name) : (item.title || item.name),
                    desc: lang === 'en' ? (item.description_en || item.descriptionEn || item.description || (destSum ? (Array.isArray(destSum) ? destSum.join(', ') : destSum) : '')) : (item.description || (destSum ? (Array.isArray(destSum) ? destSum.join(', ') : destSum) : '')),
                    imgUrl: item.headerImageUrl || item.header_image_url || item.imageUrl || item.image_url || (item.itinerary && item.itinerary[0]?.imageUrl) || '',
                    coverFocusX: Math.max(0, Math.min(100, Number.isFinite(Number(item.cover_focus_x ?? item.coverFocusX)) ? Number(item.cover_focus_x ?? item.coverFocusX) : 50)),
                    coverFocusY: Math.max(0, Math.min(100, Number.isFinite(Number(item.cover_focus_y ?? item.coverFocusY)) ? Number(item.cover_focus_y ?? item.coverFocusY) : 50)),
                    isDraft: isDraft,
                    flavorText: lang === 'en' ? (item.flavorText_en || item.flavorTextEn || item.flavor_text_en || item.flavorText || item.flavor_text || item.agency || '') : (item.flavorText || item.flavor_text || item.agency || ''),
                    days: Math.max(
                        Number(item.duration_days) || 0,
                        Number(item.durationDays) || 0,
                        Array.isArray(item.itinerary) ? item.itinerary.length : 0
                    ) || '',
                    nights: Math.max(
                        Number(item.duration_nights) || 0,
                        Number(item.durationNights) || 0,
                        (Array.isArray(item.itinerary) && item.itinerary.length > 1) ? item.itinerary.length - 1 : 0
                    ) || '',
                    locations: locStr.replace(/\s*\([^)]*\)/g, ''),
                    date: dateStr
                };
            });
        }
    } catch (e) {
        console.warn('Error reading from travel collection, trying cms_products:', e);
    }

    if (trips.length === 0) {
        try {
            const products = await window.DataSource.getItems('cms_products');
            trips = products.map(item => ({
                id: item.id,
                title: lang === 'en' ? (item.name_en || item.nameEn || item.title_en || item.titleEn || item.name || item.title) : (item.name || item.title),
                desc: lang === 'en' ? (item.overview_en || item.overviewEn || item.subtitle_en || item.subtitleEn || item.overview || item.subtitle || '') : (item.overview || item.subtitle || ''),
                imgUrl: item.headerImageUrl || item.header_image_url || item.imageUrl || '',
                coverFocusX: Math.max(0, Math.min(100, Number.isFinite(Number(item.cover_focus_x ?? item.coverFocusX)) ? Number(item.cover_focus_x ?? item.coverFocusX) : 50)),
                coverFocusY: Math.max(0, Math.min(100, Number.isFinite(Number(item.cover_focus_y ?? item.coverFocusY)) ? Number(item.cover_focus_y ?? item.coverFocusY) : 50)),
                isDraft: item.isDraft || item.status === 'hidden',
                flavorText: lang === 'en' ? (item.flavorText_en || item.flavorTextEn || item.flavor_text_en || item.flavorText || item.flavor_text || item.agency || '') : (item.flavorText || item.flavor_text || item.agency || ''),
                days: '', nights: '', locations: '', date: ''
            }));
        } catch (e) {}
    }

    return trips.filter(t => !t.isDraft);
}

export function getBentoSpans(total) {
    if (total <= 1) return ['md:col-span-12'];
    if (total === 2) return ['md:col-span-6', 'md:col-span-6'];
    if (total === 3) return ['md:col-span-4', 'md:col-span-4', 'md:col-span-4'];

    const spans = [];
    const hasOddTrailingTrio = total % 2 === 1;
    const pairCount = hasOddTrailingTrio ? total - 3 : total;

    for (let i = 0; i < pairCount; i++) {
        const pairIdx = Math.floor(i / 2);
        const isFirstInPair = i % 2 === 0;
        const flip = pairIdx % 2 === 1;
        if (!flip) {
            spans.push(isFirstInPair ? 'md:col-span-7' : 'md:col-span-5');
        } else {
            spans.push(isFirstInPair ? 'md:col-span-5' : 'md:col-span-7');
        }
    }

    if (hasOddTrailingTrio) {
        spans.push('md:col-span-4', 'md:col-span-4', 'md:col-span-4');
    }

    return spans;
}

export function renderTripCards(trips) {
    const grid = document.getElementById('destinations-grid');
    const template = document.getElementById('trip-card-template');
    
    if (!grid || !template) return;

    grid.innerHTML = '';
    const spans = getBentoSpans(trips.length);

    trips.forEach((trip, idx) => {
        const spanClass = spans[idx] || 'md:col-span-6';
        const isWide = (spanClass === 'md:col-span-7' || spanClass === 'md:col-span-12');
        const lowerTitle = trip.title.toLowerCase();

        let bgImg = trip.imgUrl;
        if (!bgImg) {
            for (const key in FALLBACK_IMAGES) {
                if (lowerTitle.includes(key)) {
                    bgImg = FALLBACK_IMAGES[key];
                    break;
                }
            }
        }
        if (!bgImg) bgImg = DEFAULT_IMAGE;

        let tag = trip.flavorText;
        if (!tag && trip.desc) tag = 'Experiencia';

        let hoverInfo = [];
        if (trip.date) {
            const nextTripStr = window.i18n && typeof window.i18n.t === 'function' ? window.i18n.t('nextTrip', 'home') || 'Próximo viaje en grupo:' : 'Próximo viaje en grupo:';
            hoverInfo.push(`<span class="font-semibold block mb-1">📅 ${nextTripStr} ${trip.date}</span>`);
        }
        if (trip.days) {
            const diasStr = window.i18n && typeof window.i18n.t === 'function' ? window.i18n.t('days', 'home') || 'Días' : 'Días';
            const nochesStr = window.i18n && typeof window.i18n.t === 'function' ? window.i18n.t('nights', 'home') || 'Noches' : 'Noches';
            let duration = `${trip.days} ${diasStr}`;
            if (trip.nights) duration += ` / ${trip.nights} ${nochesStr}`;
            hoverInfo.push(`⏱️ ${duration}`);
        }
        if (trip.locations) hoverInfo.push(`📍 ${trip.locations}`);
        const hoverHTML = hoverInfo.length > 0 
            ? hoverInfo.join('<br/>') 
            : `<p class="max-w-md opacity-80 text-sm overflow-hidden">${trip.desc}</p>`;

        const node = template.content.cloneNode(true);
        
        const cardDiv = node.querySelector('.trip-card-container');
        if (cardDiv) {
            cardDiv.className = `${spanClass} h-[380px] md:h-[420px] group relative overflow-hidden rounded-3xl ambient-glow trip-card-container`;
        }
        
        const bgDiv = node.querySelector('.trip-card-bg');
        if (bgDiv) {
            bgDiv.style.backgroundImage = `url("${bgImg}")`;
            bgDiv.style.backgroundPosition = `${trip.coverFocusX ?? 50}% ${trip.coverFocusY ?? 50}%`;
        }

        const titleSpan = node.querySelector('.trip-chip-title');
        if (titleSpan) titleSpan.textContent = trip.title;

        const flavorH3 = node.querySelector('.trip-flavor-title');
        if (flavorH3) {
            flavorH3.className = `${isWide ? 'text-3xl' : 'text-2xl'} font-bold mb-2 trip-flavor-title`;
            flavorH3.textContent = tag || trip.title;
        }

        const hoverContainer = node.querySelector('.trip-hover-info');
        if (hoverContainer) hoverContainer.innerHTML = hoverHTML;

        const linkBtn = node.querySelector('.trip-link-btn');
        if (linkBtn) {
            const verItinStr = window.i18n && typeof window.i18n.t === 'function' ? window.i18n.t('verItinerario', 'home') || 'Ver Itinerario' : 'Ver Itinerario';
            linkBtn.href = `viaje.html?nombre=${window.generateSlug(trip.title)}`;
            linkBtn.textContent = verItinStr;
            linkBtn.className = `bg-primary text-on-primary ${isWide ? 'px-6' : 'px-4'} py-2.5 rounded-lg hover:bg-primary-fixed-dim transition-all font-label-md trip-link-btn ${isWide ? '' : 'text-sm'}`;
        }
        
        const textContainer = node.querySelector('.trip-text-container');
        if (textContainer) {
            textContainer.className = `trip-text-container text-on-primary ${isWide ? '' : 'mb-4'}`;
        }
        
        const bottomContainer = node.querySelector('.trip-bottom-container');
        if (bottomContainer) {
            bottomContainer.className = `trip-bottom-container absolute bottom-0 left-0 p-8 ${isWide ? 'w-full flex justify-between items-end gap-4' : ''}`;
        }

        grid.appendChild(node);
    });
}


// ==========================================
// HERO SLIDER LOGIC (Multi-layer parallax + dynamic subtitle)
// ==========================================
function getHeroSubtitle(slide) {
    const lang = (window.i18n && window.i18n.currentLang) || document.documentElement.lang || 'es';
    return lang === 'en' && slide.subtitle_en ? slide.subtitle_en : slide.subtitle;
}

function getHeroLocation(slide) {
    const lang = (window.i18n && window.i18n.currentLang) || document.documentElement.lang || 'es';
    return lang === 'en' && slide.location_en ? slide.location_en : (slide.location || '');
}

export function initHeroSlider() {
    const container = document.getElementById('hero-slider-container');
    if (!container) return;

    const subtitleEl = document.getElementById('hero-subtitle');
    const locationWrapEl = document.getElementById('hero-location');
    const locationTextEl = document.getElementById('hero-location-text');

    const isMobile = window.matchMedia('(max-width: 767px)').matches;

    container.innerHTML = HERO_SLIDES.map((slide, idx) => {
        if (isMobile && slide.mobileSrc) {
            return `
            <div class="hero-slide" data-index="${idx}" data-country="${slide.country || ''}" style="${idx === 0 ? 'opacity: 0; transition: opacity 0.6s ease-out;' : ''}">
                <div class="hero-slide-bg hero-parallax-layer"
                     data-depth="0.25"
                     data-scale="1.06"
                     style="background-image: url('${slide.mobileSrc}'); z-index: 1; transform: scale(1.06);"></div>
                <div class="hero-slide-overlay pointer-events-none" style="z-index: 5; background: linear-gradient(to bottom, rgba(9,21,36,0.45) 0%, rgba(9,21,36,0.62) 55%, rgba(9,21,36,0.5) 100%);"></div>
            </div>
            `;
        }

        const layers = slide.layers || [{ src: slide.bg, depth: 0.25 }];
        const backLayersHtml = layers
            .filter(l => !l.front)
            .map((layer, lIdx) => `
                <div class="hero-slide-bg hero-parallax-layer"
                     data-depth="${layer.depth ?? (0.12 + lIdx * 0.1)}"
                     data-scale="${layer.scale ?? 1.02}"
                     style="background-image: url('${layer.src}'); z-index: ${lIdx + 1}; transform: scale(${layer.scale ?? 1.02});"></div>
            `).join('');

        const frontLayersHtml = layers
            .filter(l => l.front)
            .map((layer, fIdx) => `
                <div class="hero-slide-bg hero-parallax-layer"
                     data-depth="${layer.depth ?? -0.20}"
                     data-scale="${layer.scale ?? 1.12}"
                     data-offset-y="${layer.offsetY ?? 0}"
                     style="background-image: url('${layer.src}'); z-index: ${6 + fIdx}; transform: translate3d(0, ${layer.offsetY ?? 0}px, 0) scale(${layer.scale ?? 1.12});"></div>
            `).join('');

        return `
        <div class="hero-slide" data-index="${idx}" data-country="${slide.country || ''}" style="${idx === 0 ? 'opacity: 0; transition: opacity 0.6s ease-out;' : ''}">
            ${backLayersHtml}
            <div class="hero-slide-overlay pointer-events-none" style="z-index: 5; background: linear-gradient(to right, rgba(9,21,36,0.82) 0%, rgba(9,21,36,0.48) 45%, rgba(9,21,36,0) 100%);"></div>
            ${frontLayersHtml}
        </div>
        `;
    }).join('');

    if (subtitleEl && HERO_SLIDES[0]) {
        subtitleEl.textContent = getHeroSubtitle(HERO_SLIDES[0]);
    }
    if (locationTextEl && HERO_SLIDES[0]) {
        locationTextEl.textContent = getHeroLocation(HERO_SLIDES[0]);
    }

    let currentIdx = 0;
    const slidesElements = container.querySelectorAll('.hero-slide');

    // Precarga y decodifica todas las capas del primer slide para asegurar que estén listas para pintarse
    const preloadSlide = (slide) => {
        const srcs = isMobile && slide.mobileSrc
            ? [slide.mobileSrc]
            : (slide.layers || [{ src: slide.bg }]).map(l => l.src).filter(Boolean);
        return Promise.all(srcs.map(src => {
            const img = new Image();
            img.src = src;
            if (typeof img.decode === 'function') {
                return img.decode().catch(() => {});
            }
            return new Promise((resolve) => {
                if (img.complete) return resolve();
                img.onload = resolve;
                img.onerror = resolve;
            });
        }));
    };

    const curtainStart = performance.now();
    const MIN_CURTAIN_MS = 1000;

    const hideCurtain = () => {
        const curtain = document.getElementById('page-curtain');
        if (!curtain || curtain.dataset.hidden) return;
        curtain.dataset.hidden = '1';
        const elapsed = performance.now() - curtainStart;
        const remaining = Math.max(0, MIN_CURTAIN_MS - elapsed);
        setTimeout(() => {
            curtain.style.opacity = '0';
            curtain.style.transform = 'translateY(-100%)';
            curtain.style.pointerEvents = 'none';
            setTimeout(() => curtain.remove(), 750);
        }, remaining);
    };

    const slideReadyPromises = HERO_SLIDES.map(() => Promise.resolve());

    const firstSlideEl = slidesElements[0];
    if (firstSlideEl && HERO_SLIDES[0]) {
        slideReadyPromises[0] = preloadSlide(HERO_SLIDES[0]);
        const safetyTimer = setTimeout(hideCurtain, 10000);
        slideReadyPromises[0].then(() => {
            clearTimeout(safetyTimer);
            firstSlideEl.classList.add('slide-active');
            requestAnimationFrame(() => {
                firstSlideEl.style.opacity = '1';
                hideCurtain();
            });
            // Precarga y decodifica los demás slides en segundo plano para que nunca salgan cortados
            HERO_SLIDES.slice(1).forEach((slide, i) => {
                slideReadyPromises[i + 1] = preloadSlide(slide);
            });
        });
    } else {
        hideCurtain();
    }

    const updateSubtitle = (slide) => {
        if (!slide) return;
        if (subtitleEl) {
            subtitleEl.style.opacity = '0';
            subtitleEl.style.transform = 'translateY(8px)';
        }
        if (locationWrapEl) {
            locationWrapEl.style.opacity = '0';
        }
        setTimeout(() => {
            if (subtitleEl) {
                subtitleEl.textContent = getHeroSubtitle(slide);
                subtitleEl.style.opacity = '0.9';
                subtitleEl.style.transform = 'translateY(0)';
            }
            if (locationTextEl) {
                locationTextEl.textContent = getHeroLocation(slide);
            }
            if (locationWrapEl) {
                locationWrapEl.style.opacity = '1';
            }
        }, 350);
    };

    const SLIDE_DURATION = 7000;
    const progressBar = document.getElementById('hero-progress-bar');

    const restartProgressBar = () => {
        if (!progressBar) return;
        progressBar.style.transition = 'none';
        progressBar.style.width = '0%';
        // Force reflow so the browser restarts the transition from 0%
        void progressBar.offsetWidth;
        progressBar.style.transition = `width ${SLIDE_DURATION}ms linear`;
        progressBar.style.width = '100%';
    };

    const changeSlide = async () => {
        if (slidesElements.length === 0) return;
        const currentSlide = slidesElements[currentIdx];
        const nextIdx = (currentIdx + 1) % slidesElements.length;
        const nextSlide = slidesElements[nextIdx];

        // Espera a que todas las capas del siguiente slide estén decodificadas antes de mostrarlo
        if (slideReadyPromises[nextIdx]) {
            await slideReadyPromises[nextIdx];
        }

        currentSlide.classList.remove('slide-active');
        currentSlide.classList.add('slide-leaving');
        nextSlide.classList.add('slide-active');
        updateSubtitle(HERO_SLIDES[nextIdx]);
        restartProgressBar();

        setTimeout(() => {
            currentSlide.classList.remove('slide-leaving');
            currentIdx = nextIdx;
        }, 1200);
    };

    if (slidesElements.length > 1) {
        restartProgressBar();
        setInterval(changeSlide, SLIDE_DURATION);
    }
}

export function initHeroParallax() {
    const container = document.getElementById('hero-slider-container');
    const hero = document.querySelector('.hero-home-section');
    if (!container || !hero) return;

    const isMobile = window.matchMedia('(max-width: 767px)').matches;

    if (isMobile) {
        // Parallax simple por scroll para la imagen única de móvil
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const scrolled = window.pageYOffset || document.documentElement.scrollTop;
                    if (scrolled < window.innerHeight) {
                        container.querySelectorAll('.hero-parallax-layer').forEach((layer) => {
                            const depth = parseFloat(layer.dataset.depth || '0.25');
                            const scale = parseFloat(layer.dataset.scale || '1.06');
                            layer.style.transform = `translate3d(0, ${scrolled * depth}px, 0) scale(${scale})`;
                        });
                    }
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
        return;
    }

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    hero.addEventListener('mousemove', (e) => {
        const rect = hero.getBoundingClientRect();
        // Normalized -1..1 from center of hero
        targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }, { passive: true });

    hero.addEventListener('mouseleave', () => {
        targetX = 0;
        targetY = 0;
    }, { passive: true });

    const animate = () => {
        // Smooth interpolation (lerp)
        currentX += (targetX - currentX) * 0.10;
        currentY += (targetY - currentY) * 0.10;

        const layers = container.querySelectorAll('.hero-parallax-layer');
        layers.forEach((layer) => {
            const depth = parseFloat(layer.dataset.depth || '0.25');
            const scale = parseFloat(layer.dataset.scale || '1.02');
            const offsetY = parseFloat(layer.dataset.offsetY || '0');
            const moveY = offsetY + (-currentY * depth * 45);
            layer.style.transform = `translate3d(0, ${moveY}px, 0) scale(${scale})`;
        });

        requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
}

// ==========================================
// BOOTSTRAP
// ==========================================
const initHome = async () => {
    initScrollBehavior();
    selectVisitarCountry('egipto');
    initQueVisitarParallax();
    initTestimonials();
    setupFormInteractions();
    initHeroSlider();
    initHeroParallax();

    // Load dynamic testimonials for Home (fallback to static HTML if none)
    fetchPublishedTestimonials().then(allTestimonials => {
        const homeTestimonials = allTestimonials.filter(t => t.show_on_home ?? t.showOnHome);
        const container = document.querySelector('#testimonios .relative.max-w-5xl.mx-auto');
        if (container && homeTestimonials.length > 0) {
            renderTestimonialsCarousel(container, homeTestimonials);
        }
    });

    const trips = await fetchActiveTrips();
    if(trips && trips.length > 0) {
        renderTripCards(trips);
    } else {
        const grid = document.getElementById('destinations-grid');
        if (grid) {
            grid.innerHTML = '<div class="col-span-full text-center py-10 text-on-surface-variant">Pronto publicaremos nuevos viajes. ¡Mantente atento!</div>';
            grid.className = 'grid grid-cols-1 gap-6 h-auto';
        }
    }
};

if (document.getElementById('destinations-grid')) {
    initHome();
} else {
    window.addEventListener('componentsLoaded', initHome);
}

window.addEventListener('languageChanged', async () => {
    // Re-render trip cards
    const trips = await fetchActiveTrips();
    if(trips && trips.length > 0) {
        renderTripCards(trips);
    }
    // Re-render What to visit section in the new language
    selectVisitarCountry(currentCountry);
    // Update testimonial dot aria-labels or re-render dynamic testimonials
    const allTestimonials = await fetchPublishedTestimonials();
    const homeTestimonials = allTestimonials.filter(t => t.show_on_home ?? t.showOnHome);
    const container = document.querySelector('#testimonios .relative.max-w-5xl.mx-auto');
    if (container && homeTestimonials.length > 0) {
        renderTestimonialsCarousel(container, homeTestimonials);
    } else {
        const viewDotLabel = window.i18n?.t('testimonios.viewDot', 'home') || 'Ver testimonio';
        document.querySelectorAll('#testimonial-dots button').forEach((btn, i) => {
            btn.setAttribute('aria-label', `${viewDotLabel} ${i + 1}`);
        });
    }
});

import SEOManager from './seo-manager.js';
import { fetchPublishedTestimonials, renderTestimonialsCarousel } from './testimonials-renderer.js';

    // Smooth reveal on scroll logic
    const setupRevealObserver = () => {
        const observerOptions = { threshold: 0.1 };
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('opacity-100', 'translate-y-0');
                    entry.target.classList.remove('opacity-0', 'translate-y-10');
                }
            });
        }, observerOptions);

        document.querySelectorAll('.itinerary-line > div').forEach(el => {
            el.classList.add('transition-all', 'duration-700', 'opacity-0', 'translate-y-10');
            observer.observe(el);
        });
    };


    // Concurrency Guard to prevent duplicate renders
    let isTripLoading = false;
    let pendingTripReload = false;

    // Load Data
    const loadTripData = async () => {
        if (isTripLoading) {
            pendingTripReload = true;
            return;
        }
        isTripLoading = true;

        const params = new URLSearchParams(window.location.search);
        const tripId = params.get('nombre') || params.get('id');

        if (!tripId) {
            isTripLoading = false;
            showError(window.i18n?.t('error.noTripId', 'trip') || 'No se especificó un identificador de viaje en la URL.');
            return;
        }

        try {
            // Esperar a que window.DataSource esté listo
            let checks = 0;
            while (!window.DataSource && checks < 20) {
                await new Promise(r => setTimeout(r, 100));
                checks++;
            }

            if (!window.DataSource) {
                showError(window.i18n?.t('error.dbConnection', 'trip') || 'Error al conectar con la base de datos de contenidos.');
                return;
            }

            // Obtener el viaje (producto)
            let trip = null;
            let locations = [];
            try {
                locations = await window.DataSource.getItems('location');
            } catch (el) {
                console.warn("Could not load locations", el);
            }
            
            // Try fetching from travel collection first
            try {
                const travels = await window.DataSource.getItems('travel');
                if (travels && travels.length > 0) {
                    const slugify = (text) => text ? text.toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-').replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-').replace(/^-+/, '').replace(/-+$/, '') : '';
                    const found = travels.find(t => 
                        t.id === tripId || 
                        t.sku === tripId || 
                        t.slug === tripId || 
                        slugify(t.title) === tripId || 
                        slugify(t.name) === tripId ||
                        slugify(t.title_en) === tripId ||
                        slugify(t.titleEn) === tripId ||
                        slugify(t.name_en) === tripId ||
                        slugify(t.nameEn) === tripId
                    );
                    if (found) {
                        // Normalize 'travel' module format to the format expected by renderTrip
                        const destSum = found.destinationsSummary || found.destinations_summary;
                        
                        // Gather dynamic region maps
                        const visitedLocationIds = new Set();
                        console.log('DEBUG MAP: 0. Raw itinerary data:', found.itinerary);
                        if (found.itinerary) {
                            found.itinerary.forEach(day => {
                                // Soporte para camelCase y snake_case (legacy)
                                const locId = day.locationId || day.location_id;
                                if (locId && locId !== 'custom') {
                                    visitedLocationIds.add(locId);
                                }
                                
                                // Soporte para nueva estructura de múltiples ubicaciones por día
                                if (day.locations && Array.isArray(day.locations)) {
                                    day.locations.forEach(loc => {
                                        if (loc.id && loc.id !== 'custom') {
                                            visitedLocationIds.add(loc.id);
                                        }
                                    });
                                }
                            });
                        }
                        if (found.servicesIncludedList) {
                            found.servicesIncludedList.forEach(group => {
                                const locId = group.locationId || group.location_id;
                                if (locId && locId !== 'custom') {
                                    visitedLocationIds.add(locId);
                                }
                            });
                        }
                        
                        // Agregar ciudades padre de las atracciones visitadas para que aparezcan en el mapa
                        const explicitLocIds = Array.from(visitedLocationIds);
                        explicitLocIds.forEach(locId => {
                            const locObj = (locations || []).find(l => l.id === locId);
                            if (locObj) {
                                const pCityId = locObj.parentCityId || locObj.parent_city_id;
                                if (pCityId) {
                                    visitedLocationIds.add(pCityId);
                                }
                            }
                        });

                        console.log('DEBUG MAP: 1. visitedLocationIds from itinerary', Array.from(visitedLocationIds));
                        
                        const visitedLocations = (locations || []).filter(l => visitedLocationIds.has(l.id));
                        console.log('DEBUG MAP: 2. visitedLocations found in DB', visitedLocations);

                        const parentRegionIds = new Set();
                        visitedLocations.forEach(loc => {
                            let parentRegId = loc.parentRegionId || loc.parent_region_id;
                            if (!parentRegId && (loc.parentCityId || loc.parent_city_id)) {
                                const pCityId = loc.parentCityId || loc.parent_city_id;
                                const pCity = (locations || []).find(c => c.id === pCityId);
                                if (pCity) {
                                    parentRegId = pCity.parentRegionId || pCity.parent_region_id || pCity.regionId || pCity.region_id;
                                }
                            }
                            
                            if (parentRegId) {
                                parentRegionIds.add(parentRegId);
                            }
                        });
                        console.log('DEBUG MAP: 3. parentRegionIds extracted', Array.from(parentRegionIds));
                        
                        const visitedRegions = (locations || []).filter(l => parentRegionIds.has(l.id) && (l.type === 'region' || l.type === undefined));
                        console.log('DEBUG MAP: 4. visitedRegions matched in DB', visitedRegions);

                        const regionsWithMaps = visitedRegions.filter(reg => reg.mapUrl || reg.map_url);
                        console.log('DEBUG MAP: 5. regionsWithMaps (has mapUrl)', regionsWithMaps);
                        
                        const regionMaps = regionsWithMaps.map(reg => {
                            const pins = visitedLocations.filter(loc => {
                                let locRegionId = loc.regionId || loc.region_id || loc.parentRegionId || loc.parent_region_id;
                                
                                // Si no tiene región directa, intentar sacarla de su ciudad padre
                                if (!locRegionId && (loc.parentCityId || loc.parent_city_id)) {
                                    const pCityId = loc.parentCityId || loc.parent_city_id;
                                    const pCity = (locations || []).find(c => c.id === pCityId);
                                    if (pCity) {
                                        locRegionId = pCity.regionId || pCity.region_id || pCity.parentRegionId || pCity.parent_region_id;
                                    }
                                }
                                
                                if (locRegionId !== reg.id) return false;
                                const posX = loc.mapPosX !== undefined ? loc.mapPosX : loc.map_pos_x;
                                const posY = loc.mapPosY !== undefined ? loc.mapPosY : loc.map_pos_y;
                                return posX !== undefined && posX !== null && posX !== '' &&
                                       posY !== undefined && posY !== null && posY !== '';
                            }).map(loc => {
                                    let posX = loc.mapPosX !== undefined ? loc.mapPosX : loc.map_pos_x;
                                    let posY = loc.mapPosY !== undefined ? loc.mapPosY : loc.map_pos_y;
                                    
                                    // Sanitize commas to dots for valid CSS
                                    if (typeof posX === 'string') posX = parseFloat(posX.replace(',', '.'));
                                    if (typeof posY === 'string') posY = parseFloat(posY.replace(',', '.'));
                                    
                                    return {
                                        id: loc.id,
                                        name: loc.name,
                                        description: loc.description || '',
                                        posX,
                                        posY
                                    };
                                });
                            return {
                                id: reg.id,
                                name: reg.name,
                                mapUrl: reg.mapUrl || reg.map_url,
                                pins
                            };
                        });
                        
                        console.log('DEBUG MAP: 6. Final regionMaps array mapped', regionMaps);

                        const lang = window.i18n && typeof window.i18n.getCurrentLang === 'function' ? window.i18n.getCurrentLang() : 'es';
                        trip = {
                            id: found.id,
                            name: lang === 'en' && found.title_en ? found.title_en : found.title,
                            subtitle: lang === 'en' && found.destination_en ? found.destination_en : (destSum ? (Array.isArray(destSum) ? destSum.join(', ') : destSum).replace(/\s*\([^)]*\)/g, '') : found.title),
                            overview: lang === 'en' ? (found.description_en || found.overview_en || found.description || found.overview || '') : (found.description || found.overview || ''),
                            imageUrl: found.imageUrl || found.image_url || (found.itinerary && found.itinerary[0]?.imageUrl) || 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?q=80&w=1920',
                            headerImageUrl: found.headerImageUrl || found.header_image_url || found.imageUrl || found.image_url || (found.itinerary && found.itinerary[0]?.imageUrl) || 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?q=80&w=1920',
                            coverFocusX: Math.max(0, Math.min(100, Number.isFinite(Number(found.cover_focus_x ?? found.coverFocusX)) ? Number(found.cover_focus_x ?? found.coverFocusX) : 50)),
                            coverFocusY: Math.max(0, Math.min(100, Number.isFinite(Number(found.cover_focus_y ?? found.coverFocusY)) ? Number(found.cover_focus_y ?? found.coverFocusY) : 50)),
                            bestSeason: found.guideBestSeason || found.guide_best_season || '',
                            currency: found.currency || '',
                            visa: found.visa || '',
                            mapUrl: found.mapUrl || found.map_url || '',
                            galleryItems: (() => {
                                const itemsMap = new Map();
                                const clampFocus = (val) => {
                                    const num = Number(val);
                                    return Number.isFinite(num) ? Math.max(0, Math.min(100, num)) : 50;
                                };
                                const addItem = (url, name = '', focusX = 50, focusY = 50) => {
                                    if (!url || typeof url !== 'string') return;
                                    const cleanUrl = url.trim();
                                    if (!cleanUrl || itemsMap.has(cleanUrl)) return;
                                    itemsMap.set(cleanUrl, { url: cleanUrl, name, focusX, focusY });
                                };
                                const addLocationPhotos = (locMatch, fallbackName = '') => {
                                    if (!locMatch) return;
                                    const locName = locMatch.name || locMatch.title || fallbackName;
                                    const fx = clampFocus(locMatch.cover_focus_x ?? locMatch.coverFocusX);
                                    const fy = clampFocus(locMatch.cover_focus_y ?? locMatch.coverFocusY);
                                    const singleImg = locMatch.imageUrl || locMatch.image_url;
                                    if (singleImg) addItem(singleImg, locName, fx, fy);

                                    const multiImgs = locMatch.imageUrls || locMatch.image_urls;
                                    if (Array.isArray(multiImgs)) {
                                        multiImgs.forEach(u => addItem(typeof u === 'object' ? (u.url || u) : u, locName, 50, 50));
                                    }

                                    const galleryImgs = locMatch.gallery || locMatch.galleryUrls || locMatch.gallery_urls;
                                    if (Array.isArray(galleryImgs)) {
                                        galleryImgs.forEach(g => addItem(typeof g === 'object' ? (g.url || g) : g, locName, 50, 50));
                                    } else if (typeof galleryImgs === 'string') {
                                        galleryImgs.split('\n').forEach(u => addItem(u, locName, 50, 50));
                                    }
                                };

                                if (Array.isArray(found.itinerary)) {
                                    found.itinerary.forEach(day => {
                                        const dayName = day.customLocationName || day.dayTitle || '';
                                        if (day.imageUrl) addItem(day.imageUrl, dayName, 50, 50);

                                        const dayLocs = Array.isArray(day.locations) ? [...day.locations] : [];
                                        const fallbackLocId = day.locationId || day.location_id;
                                        if (dayLocs.length === 0) {
                                            if (fallbackLocId && fallbackLocId !== 'custom') {
                                                dayLocs.push({ id: fallbackLocId });
                                            } else if (day.customLocationName) {
                                                const n = day.customLocationName.trim().toLowerCase();
                                                const match = (locations || []).find(l => {
                                                    const ln = (l.name || l.title || '').trim().toLowerCase();
                                                    return ln && (ln === n || ln.includes(n) || n.includes(ln));
                                                });
                                                if (match && match.id) dayLocs.push({ id: match.id });
                                            }
                                        }

                                        dayLocs.forEach(dl => {
                                            if (dl?.id && dl.id !== 'custom') {
                                                const locMatch = (locations || []).find(l => l.id === dl.id);
                                                addLocationPhotos(locMatch, dayName);
                                            }
                                        });
                                    });
                                }

                                visitedLocations.forEach(loc => addLocationPhotos(loc));

                                if (itemsMap.size === 0 && found.galleryUrls) {
                                    const arr = Array.isArray(found.galleryUrls) ? found.galleryUrls : found.galleryUrls.split('\n');
                                    arr.forEach(u => addItem(u));
                                }

                                return Array.from(itemsMap.values());
                            })(),
                            galleryUrls: (() => {
                                let urls = [];
                                if (found.itinerary) {
                                    found.itinerary.forEach(day => {
                                        if (day.imageUrl) urls.push(day.imageUrl);
                                    });
                                }
                                visitedLocations.forEach(loc => {
                                    if (loc.imageUrl || loc.image_url) urls.push(loc.imageUrl || loc.image_url);
                                    if (loc.imageUrls || loc.image_urls) {
                                        const arr = loc.imageUrls || loc.image_urls;
                                        if (Array.isArray(arr)) urls.push(...arr);
                                    }
                                    if (loc.galleryUrls || loc.gallery_urls) {
                                        const arr = loc.galleryUrls || loc.gallery_urls;
                                        if (Array.isArray(arr)) urls.push(...arr.map(u => u.url || u));
                                        else if (typeof arr === 'string') urls.push(...arr.split('\n').map(s => s.trim()).filter(Boolean));
                                    }
                                });
                                if (urls.length === 0 && found.galleryUrls) {
                                    const arr = Array.isArray(found.galleryUrls) ? found.galleryUrls : found.galleryUrls.split('\n');
                                    urls.push(...arr.map(s => typeof s === 'string' ? s.trim() : s).filter(Boolean));
                                }
                                return Array.from(new Set(urls.filter(Boolean)));
                            })(),
                            regionMaps: regionMaps,
                            // Additional attributes
                            durationDays: Math.max(
                                Number(found.duration_days) || 0,
                                Number(found.durationDays) || 0,
                                Array.isArray(found.itinerary) ? found.itinerary.length : 0
                            ) || found.duration || 10,
                            durationNights: Math.max(
                                Number(found.duration_nights) || 0,
                                Number(found.durationNights) || 0,
                                (Array.isArray(found.itinerary) && found.itinerary.length > 1) ? found.itinerary.length - 1 : 0
                            ) || 9,
                            hotelTaxUSD: found.hotelTaxUSD !== undefined ? found.hotelTaxUSD : (found.pricing_and_notes?.hotelTaxUSD || 0),
                            visaCostUSD: found.visaCostUSD !== undefined ? found.visaCostUSD : (found.pricing_and_notes?.visaCostUSD || 0),
                            disclaimer: found.disclaimer || found.pricing_and_notes?.disclaimer || '',
                            pricingOptions: Array.isArray(found.pricing_options) ? found.pricing_options : (Array.isArray(found.pricingOptions) ? found.pricingOptions : []),
                            servicesIncludedList: (found.servicesIncludedList || found.services_included_list || (found.services_included ? [
                                ...(found.services_included.egypt || []),
                                ...(found.services_included.turkey || [])
                            ] : [])).map(group => {
                                if (lang === 'en') {
                                    return {
                                        ...group,
                                        customLocationName: group.customLocationName_en || group.customLocationNameEn || group.customLocationName,
                                        items: group.items_en || group.itemsEn || group.items
                                    };
                                }
                                return group;
                            }),
                            servicesExcludedList: lang === 'en' ? (found.servicesExcludedList_en || found.servicesExcludedListEn || found.servicesExcludedList || found.services_excluded_list || found.services_excluded || []) : (found.servicesExcludedList || found.services_excluded_list || found.services_excluded || []),
                            hotelsPlanned: found.hotelsPlanned || found.hotels_planned || [],
                            // Convert itinerary array to JSON string format expected by renderTrip
                            itineraryJson: found.itinerary ? JSON.stringify(found.itinerary.map(day => {
                                const dayImages = [];
                                if (day.imageUrl) dayImages.push({url: day.imageUrl, name: day.customLocationName || day.dayTitle || 'Visita'});
                                
                                const dayLocs = day.locations || [];
                                const fallbackLocId = day.locationId || day.location_id;
                                if (dayLocs.length === 0) {
                                    if (fallbackLocId && fallbackLocId !== 'custom') {
                                        dayLocs.push({id: fallbackLocId});
                                    } else if (day.customLocationName) {
                                        const n = day.customLocationName.trim().toLowerCase();
                                        const match = (locations || []).find(l => {
                                            const ln = (l.name || l.title || '').trim().toLowerCase();
                                            return ln && (ln === n || ln.includes(n) || n.includes(ln));
                                        });
                                        if (match && match.id) {
                                            dayLocs.push({id: match.id});
                                        }
                                    }
                                }
                                
                                dayLocs.forEach(dl => {
                                    if (dl.id && dl.id !== 'custom') {
                                        const locMatch = (locations || []).find(l => l.id === dl.id);
                                        if (locMatch) {
                                            const locName = locMatch.name || locMatch.title || day.customLocationName || 'Visita';
                                            const singleImg = locMatch.imageUrl || locMatch.image_url;
                                            if (singleImg) dayImages.push({url: singleImg, name: locName});
                                            
                                            const multiImgs = locMatch.imageUrls || locMatch.image_urls;
                                            if (multiImgs && Array.isArray(multiImgs)) {
                                                dayImages.push(...multiImgs.map(u => ({url: u, name: locName})));
                                            }
                                            
                                            const galleryImgs = locMatch.gallery || locMatch.galleryUrls || locMatch.gallery_urls;
                                            if (galleryImgs && Array.isArray(galleryImgs)) {
                                                dayImages.push(...galleryImgs.map(g => {
                                                    const url = typeof g === 'object' ? (g.url || g) : g;
                                                    return {url, name: locName};
                                                }));
                                            } else if (typeof galleryImgs === 'string') {
                                                // If gallery is a string (e.g. newline separated URLs)
                                                dayImages.push(...galleryImgs.split('\\n').map(s => s.trim()).filter(Boolean).map(u => ({url: u, name: locName})));
                                            }
                                        }
                                    }
                                });

                                // Deduplicate images by URL
                                const uniqueMap = new Map();
                                dayImages.forEach(img => {
                                    if (img.url && !uniqueMap.has(img.url)) {
                                        uniqueMap.set(img.url, img);
                                    }
                                });
                                const uniqueImages = Array.from(uniqueMap.values());

                                // Build fallback title from locations if dayTitle is missing
                                let displayTitle = day.dayTitle;
                                if (!displayTitle) {
                                    if (dayLocs && dayLocs.length > 0) {
                                        displayTitle = Array.from(new Set(dayLocs.map(l => (l.id && l.id !== 'custom' ? locations.find(loc => loc.id === l.id)?.name : null) || l.name || '').filter(Boolean))).join(', ');
                                    }
                                    if (!displayTitle) {
                                        displayTitle = day.customLocationName || window.i18n?.t('itinerary.visitDefault', 'trip') || 'Visita';
                                    }
                                }

                                return {
                                    day: window.i18n?.t('itinerary.dayPrefix', 'trip') ? `${window.i18n.t('itinerary.dayPrefix', 'trip')} ${String(day.dayNumber).padStart(2, '0')}` : `Día ${String(day.dayNumber).padStart(2, '0')}`,
                                    title: lang === 'en' ? (day.dayTitle_en || day.dayTitleEn || displayTitle) : displayTitle,
                                    desc: (day.activities && day.activities.length > 0) 
                                        ? day.activities.map(act => lang === 'en' ? (act.description_en || act.descriptionEn || act.description) : act.description).join('\n')
                                        : (lang === 'en' ? (day.desc_en || day.descEn || day.desc || day.description_en || day.descriptionEn || day.description) : (day.desc || day.description)) || '',
                                    meals: lang === 'en' ? (day.accommodationType_en || day.accommodationTypeEn || day.accommodationType || '') : (day.accommodationType || ''),
                                    info: '',
                                    imageUrl: uniqueImages.length > 0 ? uniqueImages[0] : '',
                                    imageUrls: uniqueImages,
                                    activities: day.activities || []
                                };
                            })) : '[]'
                        };
                    }
                }
            } catch (e) {
                console.warn("Could not load from 'travel' collection, trying 'cms_products'...", e);
            }

            // Fallback to cms_products if not found in travel
            if (!trip) {
                const products = await window.DataSource.getItems('cms_products');
                const slugify = (text) => text ? text.toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-').replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-').replace(/^-+/, '').replace(/-+$/, '') : '';
                const found = products.find(p => 
                    p.id === tripId || 
                    p.sku === tripId || 
                    p.slug === tripId || 
                    slugify(p.name) === tripId || 
                    slugify(p.title) === tripId ||
                    slugify(p.name_en) === tripId ||
                    slugify(p.nameEn) === tripId ||
                    slugify(p.title_en) === tripId ||
                    slugify(p.titleEn) === tripId
                );
                if (found) {
                    const lang = window.i18n && typeof window.i18n.getCurrentLang === 'function' ? window.i18n.getCurrentLang() : 'es';
                    trip = {
                        id: found.id,
                        name: lang === 'en' && found.name_en ? found.name_en : found.name,
                        subtitle: lang === 'en' && found.subtitle_en ? found.subtitle_en : (found.subtitle || ''),
                        overview: lang === 'en' && found.overview_en ? found.overview_en : (found.overview || ''),
                        imageUrl: found.imageUrl || '',
                        headerImageUrl: found.headerImageUrl || found.header_image_url || found.imageUrl || '',
                        coverFocusX: Math.max(0, Math.min(100, Number.isFinite(Number(found.cover_focus_x ?? found.coverFocusX)) ? Number(found.cover_focus_x ?? found.coverFocusX) : 50)),
                        coverFocusY: Math.max(0, Math.min(100, Number.isFinite(Number(found.cover_focus_y ?? found.coverFocusY)) ? Number(found.cover_focus_y ?? found.coverFocusY) : 50)),
                        bestSeason: found.bestSeason || '',
                        currency: found.currency || '',
                        visa: found.visa || '',
                        mapUrl: found.mapUrl || '',
                        galleryUrls: found.galleryUrls || '',
                        durationDays: found.duration || 10,
                        durationNights: (found.duration ? found.duration - 1 : 9),
                        hotelTaxUSD: found.pricing_and_notes?.hotelTaxUSD || 0,
                        visaCostUSD: found.pricing_and_notes?.visaCostUSD || 0,
                        disclaimer: found.pricing_and_notes?.disclaimer || '',
                        pricingOptions: Array.isArray(found.pricing_options) ? found.pricing_options : (Array.isArray(found.pricingOptions) ? found.pricingOptions : []),
                        servicesIncludedList: (found.servicesIncludedList || (found.services_included ? [
                            ...(found.services_included.egypt || []),
                            ...(found.services_included.turkey || [])
                        ] : [])).map(group => {
                            if (lang === 'en') {
                                return {
                                    ...group,
                                    customLocationName: group.customLocationName_en || group.customLocationNameEn || group.customLocationName,
                                    items: group.items_en || group.itemsEn || group.items
                                };
                            }
                            return group;
                        }),
                        servicesExcludedList: lang === 'en' ? (found.servicesExcludedList_en || found.servicesExcludedListEn || found.servicesExcludedList || found.services_excluded || []) : (found.servicesExcludedList || found.services_excluded || []),
                        itineraryJson: lang === 'en' ? (found.itineraryJson_en || found.itineraryJsonEn || found.itineraryJson || '[]') : (found.itineraryJson || '[]')
                    };
                }
            }

            if (!trip) {
                showError(window.i18n?.t('error.notFound', 'trip') || 'El viaje solicitado no existe o no se encuentra disponible.');
                return;
            }



            renderTrip(trip);
        } catch (error) {
            console.error(error);
            showError(window.i18n?.t('error.general', 'trip') || 'Ocurrió un error al cargar los datos del viaje.');
        } finally {
            isTripLoading = false;
            if (pendingTripReload) {
                pendingTripReload = false;
                loadTripData();
            }
        }
    };

    const showError = (message) => {
        const loader = document.getElementById('loading-state');
        if (loader) {
            loader.innerHTML = `
                <span class="material-symbols-outlined text-red-500 text-5xl">error</span>
                <p class="text-on-surface font-semibold text-lg mt-2" data-i18n="error.title">${message}</p>
                <a href="index.html" class="mt-4 bg-primary text-on-primary px-6 py-2.5 rounded-lg" data-i18n="error.backHome">${window.i18n?.t('error.backHome', 'trip') || 'Volver al inicio'}</a>
            `;
        }
    };

    const renderTrip = (trip) => {
        // --- Dynamic SEO & AEO ---
        SEOManager.updateMetaTags({
            title: `${trip.name} | Sueño Travel`,
            description: trip.subtitle || `Itinerario de ${trip.durationDays} días a ${trip.name}`,
            image: trip.headerImageUrl || trip.imageUrl,
            url: window.location.href
        });

        // Generar e inyectar Schema TouristTrip
        const tripSchema = SEOManager.generateTouristTripSchema({
            name: trip.name,
            description: trip.overview || trip.subtitle,
            image: trip.headerImageUrl || trip.imageUrl,
            pricingOptions: trip.pricingOptions || []
        });
        SEOManager.injectJSONLD(tripSchema);

        // --- Render UI Fields ---
        const diasStr = window.i18n?.t('hero.days', 'trip') || 'Días';
        const nochesStr = window.i18n?.t('hero.nights', 'trip') || 'Noches';
        document.getElementById('hero-duration').textContent = `${trip.durationDays || '10'} ${diasStr} | ${trip.durationNights || '9'} ${nochesStr}`;
        document.getElementById('hero-title').textContent = trip.name;
        document.getElementById('hero-subtitle').textContent = trip.subtitle || '';
        const heroBgEl = document.getElementById('hero-bg');
        heroBgEl.style.backgroundImage = `url('${trip.headerImageUrl || trip.imageUrl || 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?q=80&w=1920'}')`;
        heroBgEl.style.backgroundPosition = `${trip.coverFocusX ?? 50}% ${trip.coverFocusY ?? 50}%`;
        
        document.getElementById('overview-title').textContent = window.i18n?.t('overview.title', 'trip') || `La Magia de tu Destino`;
        
        const overviewTextEl = document.getElementById('overview-text');
        if (trip.overview && trip.overview.trim().length > 0) {
            overviewTextEl.innerHTML = trip.overview.split('\n\n')
                .map(p => `<p class="leading-relaxed text-on-surface-variant mb-4">${p.trim()}</p>`)
                .join('');
        } else {
            overviewTextEl.innerHTML = `<p class="leading-relaxed text-on-surface-variant/70 italic" data-i18n="overview.noDesc">${window.i18n?.t('overview.noDesc', 'trip') || 'Descripción general no provista en la base de datos.'}</p>`;
        }

        // Map is handled below in the overview map container

        // Render Itinerary Day-by-Day
        const itineraryList = document.getElementById('itinerary-list');
        itineraryList.innerHTML = '';
        if (trip.itineraryJson) {
            try {
                const days = JSON.parse(trip.itineraryJson);
                if (Array.isArray(days)) {
                    days.forEach((dayInfo, index) => {
                        const dayDiv = document.createElement('div');
                        dayDiv.id = `day-item-${index}`;
                        dayDiv.className = 'itinerary-day-item scroll-mt-28 relative group border-b border-outline-variant/10 pb-3 last:border-b-0';
                        
                        // Helper to get matching icon based on explicit type first, then text keywords
                        const getIcon = (text, type = '') => {
                            const txt = (text || '').toLowerCase();
                            const t = (type || '').toLowerCase().trim();

                            if (t === 'accommodation' || t === 'hotel' || t === 'alojamiento') return 'hotel';
                            if (t === 'breakfast' || t === 'lunch' || t === 'food' || t === 'restaurant' || t === 'meal' || t === 'meals') return 'restaurant';
                            if (t === 'arrival' || t === 'departure' || t === 'flight') return 'flight';
                            if (t === 'transfer') return 'directions_bus';
                            if (t === 'optional') return 'auto_awesome';

                            if (txt.includes('vuelo') || txt.includes('llegada') || txt.includes('avión') || txt.includes('partida')) return 'flight';
                            if (txt.includes('hotel') || txt.includes('alojamiento') || txt.includes('dormir') || txt.includes('regreso al hotel')) return 'bed';
                            if (txt.includes('almuerzo') || txt.includes('cena') || txt.includes('desayuno') || txt.includes('restaurante') || txt.includes('comida') || txt.includes('régimen') || txt.includes('típico en')) return 'restaurant';
                            if (txt.includes('tren') || txt.includes('bus') || txt.includes('autobús') || txt.includes('traslado') || txt.includes('vehículo') || txt.includes('carretera')) return 'directions_bus';
                            if (t === 'navigation' || t === 'boat' || txt.includes('barco') || txt.includes('crucero') || txt.includes('navegación') || txt.includes('dahabiya') || txt.includes('nilo') || txt.includes('bósforo')) return 'sailing';
                            if (t === 'cultural' || t === 'sightseeing' || t === 'visit' || t === 'activity' || txt.includes('visita') || txt.includes('recorrer') || txt.includes('excursión') || txt.includes('bazar') || txt.includes('palacio') || txt.includes('mezquita') || txt.includes('basílica') || txt.includes('museo') || txt.includes('pirámide') || txt.includes('esfinge') || txt.includes('valle') || txt.includes('templo') || txt.includes('hipódromo') || txt.includes('teatro')) return 'explore';

                            return 'explore';
                        };

                        // Extract activities
                        let activitiesHtml = '';
                        if (dayInfo.activities && dayInfo.activities.length > 0) {
                            activitiesHtml = dayInfo.activities.map(act => {
                                const icon = getIcon(act.description, act.type);
                                return `
                                    <li class="flex items-start gap-4 text-on-surface-variant">
                                        <span class="material-symbols-outlined text-secondary mt-0.5" style="font-size: 20px;">${icon}</span>
                                        <span class="text-[0.95rem] leading-relaxed font-medium">${act.description}</span>
                                    </li>
                                `;
                            }).join('');
                        } else {
                        // Split description by lines for clean points
                        const descText = dayInfo.desc || dayInfo.description || '';
                        const points = descText.split('\n').map(p => p.trim()).filter(Boolean);
                        activitiesHtml = points.map(p => {
                                const icon = getIcon(p);
                                return `
                                    <li class="flex items-start gap-4 text-on-surface-variant">
                                        <span class="material-symbols-outlined text-secondary mt-0.5" style="font-size: 20px;">${icon}</span>
                                        <span class="text-[0.95rem] leading-relaxed font-medium">${p}</span>
                                    </li>
                                `;
                            }).join('');
                        }

                        // Images
                        let imagesHtml = '';
                        const imageUrls = [];
                        if (dayInfo.imageUrls && Array.isArray(dayInfo.imageUrls)) {
                            imageUrls.push(...dayInfo.imageUrls);
                        } else if (dayInfo.imageUrl) {
                            imageUrls.push({url: dayInfo.imageUrl, name: dayInfo.title});
                        }
                        
                        const uniqueRenderImages = [];
                        const urlSet = new Set();
                        imageUrls.forEach(imgObj => {
                            let u = typeof imgObj === 'string' ? imgObj : imgObj.url;
                            let n = typeof imgObj === 'string' ? dayInfo.title : imgObj.name;
                            if (u && !urlSet.has(u)) {
                                urlSet.add(u);
                                uniqueRenderImages.push({url: u, name: n});
                            }
                        });

                        if (uniqueRenderImages.length > 0) {
                            const gridClass = uniqueRenderImages.length === 1 ? 'grid-cols-1' : 'grid-cols-2';
                            imagesHtml = `
                                <div class="grid ${gridClass} gap-4 mt-6">
                                    ${uniqueRenderImages.slice(0, 4).map(img => `
                                        <div class="rounded-2xl overflow-hidden h-48 md:h-60 shadow-sm cursor-pointer" onclick="openImageLightbox('${img.url}', '${(img.name || dayInfo.title).replace(/'/g, "\\'")}')">
                                            <img src="${img.url}" class="w-full h-full object-cover hover:scale-105 transition-transform duration-500" alt="Detalle del itinerario" />
                                        </div>
                                    `).join('')}
                                </div>
                            `;
                        }

                        dayDiv.innerHTML = `
                            <!-- Dot indicator on timeline -->
                            <div class="absolute -left-[49px] md:-left-[77px] top-[6px] w-8 h-8 rounded-full bg-secondary border-4 border-background z-10 transition-transform group-hover:scale-115 cursor-pointer flex items-center justify-center text-white" onclick="toggleDayCollapse(${index})">
                            </div>
                            
                            <!-- Day Header (clickable to collapse/expand) -->
                            <div class="cursor-pointer select-none" onclick="toggleDayCollapse(${index})">
                                <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                    <span class="font-label-md text-secondary/70 font-bold uppercase tracking-tighter text-sm whitespace-nowrap">${dayInfo.day}</span>
                                    <h3 class="font-display-lg text-xl md:text-2xl text-primary font-bold tracking-tight">${dayInfo.title}</h3>
                                    <span id="chevron-${index}" class="material-symbols-outlined transition-transform duration-300 text-secondary chevron-icon ml-1 align-middle">expand_more</span>
                                </div>
                            </div>
                            
                            <!-- Collapsible Content -->
                            <div id="content-${index}" class="collapsible-content max-h-0 overflow-hidden transition-all duration-500 ease-in-out" style="max-height: 0px;">
                                <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-3 items-start">
                                    <!-- Empty left column to align content under title on desktop -->
                                    <div class="hidden lg:block lg:col-span-1"></div>
                                    
                                    <div class="lg:col-span-2 space-y-6">
                                        <!-- Activities Card -->
                                        <div class="bg-[#FBF9F6] border border-[#EAE6E1] p-6 md:p-8 rounded-2xl">
                                            <ul class="space-y-4">
                                                ${activitiesHtml}
                                            </ul>
                                        </div>
                                        
                                        <!-- Images -->
                                        ${imagesHtml}
                                    </div>
                                </div>
                            </div>
                        `;
                        itineraryList.appendChild(dayDiv);
                    });
                }
            } catch (e) {
                console.error("Error parsing itinerary JSON:", e);
                itineraryList.innerHTML = `<p class="text-red-500 italic" data-i18n="error.itineraryStructure">${window.i18n?.t('error.itineraryStructure', 'trip') || 'Error al estructurar el itinerario día a día.'}</p>`;
            }
        }

        // Render Map in Overview
        const overviewMapContainer = document.getElementById('overview-map-container');
        if (overviewMapContainer) {
            if (trip.regionMaps && trip.regionMaps.length > 0) {
                const hasMultipleMaps = trip.regionMaps.length > 1;
                overviewMapContainer.innerHTML = `
                        ${trip.regionMaps.map((reg, idx) => {
                            console.log('DEBUG MAP PINS for region', reg.name, ':', reg.pins);
                            return `
                            <div class="map-carousel-slide absolute inset-0 w-full h-full transition-opacity duration-500 ${idx === 0 ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}" data-map-index="${idx}">
                                <!-- Background Image (clickable for modal) -->
                                <div class="absolute inset-0 cursor-pointer" onclick="openMapLightbox(document.getElementById('overview-map-container').innerHTML)">
                                    <img class="w-full h-full object-cover select-none" alt="Mapa de ${reg.name}" src="${reg.mapUrl}"/>
                                </div>
                                <!-- Interactive Pins -->
                                <div class="absolute inset-0 pointer-events-none">
                                    ${reg.pins.map(pin => `
                                        <div class="absolute group/pin -translate-x-1/2 -translate-y-1/2 cursor-pointer pin-marker pointer-events-auto"
                                             style="left: ${pin.posX}%; top: ${pin.posY}%;"
                                             onmouseenter="adjustTooltipPosition(this, ${pin.posX}, ${pin.posY})"
                                             onclick="event.stopPropagation()">
                                            <!-- Pin Drop Icon -->
                                            <span class="material-symbols-outlined text-red-600 text-3xl hover:scale-125 transition-transform" style="filter: drop-shadow(0px 2px 4px rgba(0,0,0,0.3)); font-variation-settings: 'FILL' 1;">
                                                pin_drop
                                            </span>
                                            <!-- Tooltip Popup -->
                                            <div class="pin-tooltip absolute bg-primary text-white text-xs px-3 py-2 rounded-lg opacity-0 pointer-events-none group-hover/pin:opacity-100 group-hover/pin:pointer-events-auto transition-opacity duration-200 shadow-lg z-50 min-w-[150px] max-w-[200px] text-center">
                                                ${pin.imageUrl ? `<img src="${pin.imageUrl}" class="w-full h-24 object-cover rounded mb-2 border border-white/20" alt="${pin.name}" />` : ''}
                                                <strong class="block border-b border-white/20 pb-1 mb-1">${pin.name}</strong>
                                                ${pin.description ? `<span class="block text-[10px] text-white/80 whitespace-normal line-clamp-3">${pin.description}</span>` : ''}
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                            `;
                        }).join('')}

                        <!-- Navigation Arrows -->
                        ${hasMultipleMaps ? `
                            <button onclick="changeMapSlide(-1)" class="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/80 hover:bg-white text-primary w-10 h-10 flex items-center justify-center rounded-full shadow-md transition-opacity opacity-0 group-hover/mapcarousel:opacity-100" aria-label="Mapa anterior">
                                <span class="material-symbols-outlined">chevron_left</span>
                            </button>
                            <button onclick="changeMapSlide(1)" class="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/80 hover:bg-white text-primary w-10 h-10 flex items-center justify-center rounded-full shadow-md transition-opacity opacity-0 group-hover/mapcarousel:opacity-100" aria-label="Siguiente mapa">
                                <span class="material-symbols-outlined">chevron_right</span>
                            </button>
                            <div class="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2 bg-black/30 px-3 py-1.5 rounded-full">
                                ${trip.regionMaps.map((_, idx) => `
                                    <div class="w-2 h-2 rounded-full transition-colors map-indicator ${idx === 0 ? 'bg-white' : 'bg-white/50'}"></div>
                                `).join('')}
                            </div>
                        ` : ''}
                `;
            } else if (trip.mapUrl) {
                overviewMapContainer.innerHTML = `
                    <div class="absolute inset-0 cursor-pointer" onclick="openMapLightbox(document.getElementById('overview-map-container').innerHTML)">
                        <img class="w-full h-full object-cover select-none" alt="Mapa de Ruta" src="${trip.mapUrl}"/>
                    </div>
                `;
            } else {
                overviewMapContainer.style.display = 'none';
            }
        }
        
        const mapSection = document.getElementById('map');
        if (mapSection) {
            mapSection.style.display = 'none'; // Hide the old map section completely
        }

        // Render Gallery
        const galleryGrid = document.getElementById('gallery-grid');
        galleryGrid.innerHTML = '';
        const galleryItems = Array.isArray(trip.galleryItems) && trip.galleryItems.length > 0
            ? trip.galleryItems
            : (trip.galleryUrls
                ? (Array.isArray(trip.galleryUrls) ? trip.galleryUrls : trip.galleryUrls.split('\n').map(u => u.trim()).filter(Boolean))
                    .map(url => ({ url, name: '', focusX: 50, focusY: 50 }))
                : []);
        if (galleryItems.length > 0) {
            galleryItems.forEach((item) => {
                const div = document.createElement('div');
                div.className = `flex-shrink-0 snap-center w-[85vw] md:w-[600px] h-full rounded-2xl overflow-hidden group relative`;
                div.innerHTML = `
                    <div class="w-full h-full bg-cover transition-transform duration-700 group-hover:scale-110" style="background-image: url('${item.url}'); background-position: ${item.focusX ?? 50}% ${item.focusY ?? 50}%;"></div>
                    ${item.name ? `
                    <div class="absolute bottom-4 left-4 bg-primary/80 backdrop-blur-md text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-md border border-white/15">
                        ${item.name}
                    </div>
                    ` : ''}
                `;
                galleryGrid.appendChild(div);
            });

            // Add carousel controls
            const btnPrev = document.getElementById('gallery-prev');
            const btnNext = document.getElementById('gallery-next');
            if (btnPrev && btnNext) {
                btnPrev.addEventListener('click', () => {
                    // Scroll exactly one card width plus gap (approx 616px)
                    galleryGrid.scrollBy({ left: -616, behavior: 'smooth' });
                });
                btnNext.addEventListener('click', () => {
                    galleryGrid.scrollBy({ left: 616, behavior: 'smooth' });
                });
            }
        } else {
            document.getElementById('gallery-section').style.display = 'none';
        }

        // Render Practical Info & Costs
        document.getElementById('info-duration').textContent = `${trip.durationDays || '10'} ${window.i18n?.t('hero.days', 'trip') || 'Días'} / ${trip.durationNights || '9'} ${window.i18n?.t('hero.nights', 'trip') || 'Noches'}`;
        document.getElementById('info-destinations').textContent = trip.subtitle || '';
        document.getElementById('info-best-season').textContent = trip.bestSeason || window.i18n?.t('info.defaultBestSeason', 'trip') || 'Octubre a Abril';
        document.getElementById('info-currency').textContent = trip.currency || window.i18n?.t('info.defaultCurrency', 'trip') || 'Moneda internacional y local';
        document.getElementById('info-visa').textContent = window.i18n?.t('info.visaPrefix', 'trip') ? `${window.i18n.t('info.visaPrefix', 'trip')}: ${trip.visa || window.i18n.t('info.consult', 'trip') || 'Consultar'}` : `Visado: ${trip.visa || 'Consultar'}`;
        
        // Cost details (optional if present in template)
        const hotelTaxEl = document.getElementById('info-hotel-tax');
        if (hotelTaxEl) hotelTaxEl.innerHTML = window.i18n?.t('info.hotelTaxPrefix', 'trip') ? `${window.i18n.t('info.hotelTaxPrefix', 'trip')}: <strong>USD ${trip.hotelTaxUSD || 0}</strong>` : `Impuesto Hotelero: <strong>USD ${trip.hotelTaxUSD || 0}</strong>`;
        const visaCostEl = document.getElementById('info-visa-cost');
        if (visaCostEl) visaCostEl.innerHTML = window.i18n?.t('info.visaCostPrefix', 'trip') ? `${window.i18n.t('info.visaCostPrefix', 'trip')}: <strong>USD ${trip.visaCostUSD || 0}</strong>` : `Costo Visa aprox: <strong>USD ${trip.visaCostUSD || 0}</strong>`;
        const disclaimerEl = document.getElementById('info-disclaimer');
        if (disclaimerEl) disclaimerEl.textContent = trip.disclaimer || window.i18n?.t('info.defaultDisclaimer', 'trip') || '* Precios referenciales sujetos a cambios.';

        // Render Services Included / Excluded
        const includedUl = document.getElementById('services-included-list');
        const excludedUl = document.getElementById('services-excluded-list');
        if (includedUl && excludedUl) {
            includedUl.innerHTML = '';
            excludedUl.innerHTML = '';

            if (trip.servicesIncludedList && trip.servicesIncludedList.length > 0) {
                trip.servicesIncludedList.forEach(group => {
                    const items = group.items || [];
                    const locationLabel = group.customLocationName || '';
                    
                    if (items.length > 0 && locationLabel) {
                        const headerLi = document.createElement('li');
                        headerLi.className = 'font-bold text-primary text-lg mt-6 first:mt-0 mb-3 list-none border-b border-outline-variant/30 pb-1';
                        headerLi.innerHTML = `<span>${locationLabel}</span>`;
                        includedUl.appendChild(headerLi);
                    }

                    items.forEach(bullet => {
                        if (!bullet) return;
                        const li = document.createElement('li');
                        li.className = 'flex items-start gap-3';
                        li.innerHTML = `
                            <span class="material-symbols-outlined text-green-600 mt-0.5" style="font-size: 20px;">check</span>
                            <span>${bullet}</span>
                        `;
                        includedUl.appendChild(li);
                    });
                });
            } else {
                includedUl.innerHTML = `<li class="text-on-surface-variant/70 italic" data-i18n="services.consultIncluded">${window.i18n?.t('services.consultIncluded', 'trip') || 'Consultar servicios incluidos con su asesor.'}</li>`;
            }

            if (trip.servicesExcludedList && trip.servicesExcludedList.length > 0) {
                trip.servicesExcludedList.forEach(item => {
                    const li = document.createElement('li');
                    li.className = 'flex items-start gap-3';
                    li.innerHTML = `
                        <span class="material-symbols-outlined text-red-500 mt-0.5" style="font-size: 20px;">close</span>
                        <span>${item}</span>
                    `;
                    excludedUl.appendChild(li);
                });
            } else {
                excludedUl.innerHTML = `<li class="text-on-surface-variant/70 italic" data-i18n="services.consultExcluded">${window.i18n?.t('services.consultExcluded', 'trip') || 'Consultar exclusiones con su asesor.'}</li>`;
            }
        }

        // CTA settings
        const ctaBtn = document.getElementById('cta-reserve');
        if (ctaBtn) {
            ctaBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if(window.openContactModal) window.openContactModal('custom', document.title.replace(/'/g, "\\'"));
            });
        }

        const formatUSD = (amount) => {
            const num = Number(amount);
            if (!Number.isFinite(num) || num <= 0) return '';
            return `USD $${num.toLocaleString('es-CL')}`;
        };

        const renderPricingOptions = (tripData) => {
            const container = document.getElementById('trip-pricing-container');
            if (!container) return;

            const validOptions = Array.isArray(tripData.pricingOptions)
                ? tripData.pricingOptions.filter(opt => opt && Number(opt.amount) > 0)
                : [];

            if (validOptions.length === 0) {
                container.innerHTML = '';
                container.classList.add('hidden');
                return;
            }

            const lang = window.i18n && typeof window.i18n.getCurrentLang === 'function' ? window.i18n.getCurrentLang() : 'es';
            const titleText = window.i18n?.t('pricing.title', 'trip') || 'Valores del Viaje';
            const perPersonText = window.i18n?.t('pricing.perPersonNote', 'trip') || 'Valores por persona en base a habitación doble.';
            const recommendedText = window.i18n?.t('pricing.recommended', 'trip') || 'Más Completo';
            const flightsAssistanceText = window.i18n?.t('pricing.flightsAssistanceNote', 'trip') || 'También podemos gestionar tus pasajes aéreos internacionales según tu ciudad de salida.';
            const hasFlightOption = validOptions.some(opt => Boolean(opt.includes_flights));

            const colsClass = validOptions.length >= 3 ? 'lg:grid-cols-3' : (validOptions.length === 2 ? 'md:grid-cols-2' : 'grid-cols-1');

            const cardsHtml = validOptions.map(opt => {
                const label = (lang === 'en' && opt.label_en) ? opt.label_en : (opt.label || '');
                const subtitle = (lang === 'en' && opt.subtitle_en) ? opt.subtitle_en : (opt.subtitle || '');
                const formattedPrice = formatUSD(opt.amount);
                const isFeatured = Boolean(opt.featured);
                const includesFlights = Boolean(opt.includes_flights);

                return `
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 md:p-5 rounded-2xl ${isFeatured ? 'bg-secondary/5 border border-secondary/40' : 'bg-surface-container-low/70 border border-outline-variant/50'}">
                        <div class="flex items-start gap-3">
                            <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isFeatured ? 'bg-secondary/15 text-secondary' : 'bg-primary/10 text-primary'}">
                                <span class="material-symbols-outlined text-xl">${includesFlights ? 'flight_takeoff' : 'tour'}</span>
                            </div>
                            <div>
                                <div class="flex flex-wrap items-center gap-2">
                                    <h4 class="font-display-lg text-lg md:text-xl text-primary">${label}</h4>
                                    ${isFeatured ? `<span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-secondary text-white">${recommendedText}</span>` : ''}
                                </div>
                                ${subtitle ? `<p class="text-xs text-on-surface-variant mt-0.5 leading-relaxed">${subtitle}</p>` : ''}
                            </div>
                        </div>
                        <div class="text-2xl md:text-3xl font-extrabold text-primary tabular-nums whitespace-nowrap sm:text-right">${formattedPrice}</div>
                    </div>
                `;
            }).join('');

            container.innerHTML = `
                <div class="bg-surface border border-outline-variant/60 rounded-3xl p-6 md:px-8 md:py-6 shadow-sm">
                    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 mb-5 border-b border-outline-variant/40">
                        <div class="flex items-center gap-2.5">
                            <span class="material-symbols-outlined text-secondary text-2xl">payments</span>
                            <h3 class="font-display-lg text-xl md:text-2xl text-primary">${titleText}</h3>
                        </div>
                        <p class="text-xs md:text-sm text-on-surface-variant">${perPersonText}</p>
                    </div>
                    <div class="grid grid-cols-1 ${colsClass} gap-4">
                        ${cardsHtml}
                    </div>
                    ${!hasFlightOption ? `
                        <div class="mt-4 pt-4 border-t border-outline-variant/40 flex items-center gap-2.5 text-xs md:text-sm text-on-surface-variant">
                            <span class="material-symbols-outlined text-secondary text-lg shrink-0">flight_takeoff</span>
                            <span>${flightsAssistanceText}</span>
                        </div>
                    ` : ''}
                </div>
            `;
            container.classList.remove('hidden');
        };

        // Render Departures & Modalities
        const renderDepartures = async (tripId, tripTitle, tripImg, pricingOptions = [], tripFocus = { x: 50, y: 50 }) => {
            const grid = document.getElementById('departures-grid');
            const section = document.getElementById('departures-section');
            if (!grid || !section) return;

            section.style.display = 'block';

            let departures = [];
            try {
                departures = await window.DataSource.getItems('departure') || [];
            } catch (err) {
                console.error("Error loading departures:", err);
            }

            const parseLocalDate = (dateStr) => {
                if (!dateStr) return null;
                const datePart = String(dateStr).split('T')[0];
                const parts = datePart.split('-').map(Number);
                return parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date(dateStr);
            };
            const now = new Date();
            const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const isPastDeparture = (dep) => {
                if (dep.status === 'completed') return true;
                const refDateStr = dep.endDate || dep.end_date || dep.departureDate || dep.departure_date;
                const refDate = parseLocalDate(refDateStr);
                return !!(refDate && !isNaN(refDate.getTime()) && refDate < todayStart);
            };

            // Deduplicate by ID
            const seenIds = new Set();
            const tripDeps = departures.filter(dep => {
                const id = dep.id || (dep.departureDate + dep.travelId);
                if (seenIds.has(id)) return false;
                seenIds.add(id);
                return (dep.travelId === tripId || dep.travel_id === tripId) && 
                    !dep.isDraft && 
                    !dep.is_draft &&
                    dep.status !== 'closed' &&
                    !isPastDeparture(dep) &&
                    dep.status !== 'cancelled';
            });

            // LIMPIAR SÍNCRONAMENTE JUSTO ANTES DE INSERTAR:
            grid.innerHTML = '';

            const lang = window.i18n && typeof window.i18n.getCurrentLang === 'function' ? window.i18n.getCurrentLang() : 'es';
            const formatDate = (dateStr) => {
                if (!dateStr) return '';
                const datePart = String(dateStr).split('T')[0];
                const parts = datePart.split('-').map(Number);
                const date = parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date(dateStr);
                return date.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
            };

            const defaultImg = tripImg || 'Imagenes/group_departure_default.jpg';
            const safeTitle = (tripTitle || document.title || 'Itinerario').replace(/'/g, "\\'");

            // 1. MODALIDAD: GRUPO ABIERTO INTERNACIONAL (EN DESTINO)
            const openGroupCard = document.createElement('div');
            openGroupCard.className = 'bg-surface border border-outline-variant/60 rounded-3xl flex flex-col justify-between hover:shadow-xl transition-all duration-300 relative overflow-hidden group';
            openGroupCard.innerHTML = `
                <div class="h-44 w-full overflow-hidden relative">
                    <img src="Imagenes/viaje_paises.webp" alt="" aria-hidden="true" loading="lazy" class="w-full h-full object-cover object-[50%_45%] group-hover:scale-105 transition-transform duration-500" />
                    <div class="absolute inset-0 bg-gradient-to-t from-primary/70 via-transparent to-transparent"></div>
                    <div class="absolute top-3 left-3 bg-primary/90 backdrop-blur-md text-white font-bold text-[10px] px-2.5 py-1 rounded-full shadow uppercase tracking-wider flex items-center gap-1">
                        <span class="material-symbols-outlined text-[13px]">public</span>
                        <span data-i18n="departures.openGroup.badge">${window.i18n?.t('departures.openGroup.badge', 'trip') || 'Súmate en Destino'}</span>
                    </div>
                </div>
                <div class="p-6 flex-1 flex flex-col justify-between">
                    <div>
                        <h3 class="text-xl font-bold text-primary mb-2" data-i18n="departures.openGroup.title">${window.i18n?.t('departures.openGroup.title', 'trip') || 'Grupo Abierto Internacional'}</h3>
                        <p class="text-xs text-on-surface-variant leading-relaxed mb-6" data-i18n="departures.openGroup.desc">
                            ${window.i18n?.t('departures.openGroup.desc', 'trip') || 'Elige una fecha fija de circuito, viaja a destino (te ayudamos con tus vuelos desde Chile) y realiza el tour con un grupo internacional guiado en español.'}
                        </p>
                    </div>
                    <button onclick="if(window.openContactModal) window.openContactModal('open-group', '${safeTitle}')" class="w-full bg-primary text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-secondary transition-all mt-4 text-center">
                        <span data-i18n="departures.openGroup.btn">${window.i18n?.t('departures.openGroup.btn', 'trip') || 'Consultar Fechas de Grupo Abierto'}</span>
                    </button>
                </div>
            `;
            grid.appendChild(openGroupCard);

            // 2. MODALIDAD: VIAJE EN GRUPO ACOMPAÑADO (DESDE CHILE)
            if (tripDeps.length > 0) {
                tripDeps.forEach(dep => {
                    const card = document.createElement('div');
                    card.className = 'bg-surface border border-outline-variant/60 rounded-3xl flex flex-col justify-between hover:shadow-xl transition-all duration-300 relative overflow-hidden group';
                    
                    const spotsLeft = Math.max(0, (dep.capacity || 10) - (dep.passengersCount ?? dep.passengers_count ?? 0));
                    let statusLabel = window.i18n?.t('departures.available', 'trip') || 'Cupos Disponibles';
                    let statusColor = 'text-green-800 bg-green-100 border-green-200';
                    if (spotsLeft === 0) {
                        statusLabel = window.i18n?.t('departures.soldOut', 'trip') || 'Agotado';
                        statusColor = 'text-red-800 bg-red-100 border-red-200';
                    } else if (spotsLeft <= 6) {
                        statusLabel = window.i18n?.t('departures.lastSpots', 'trip')?.replace('{n}', spotsLeft) || `¡Últimos ${spotsLeft} cupos!`;
                        statusColor = 'text-orange-800 bg-orange-100 border-orange-200';
                    }

                    const depImg = dep.imageUrl || dep.image_url || defaultImg;
                    const useTripPos = !(dep.imageUrl || dep.image_url);
                    const depBgPos = useTripPos ? `${tripFocus.x}% ${tripFocus.y}%` : 'center';
                    const depDateFormatted = formatDate(dep.departureDate || dep.departure_date);

                    card.innerHTML = `
                        <div class="h-44 w-full bg-cover bg-center relative" style="background-image: url('${depImg}'); background-position: ${depBgPos};">
                            <div class="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent"></div>
                            <div class="absolute top-3 left-3 bg-secondary text-white font-bold text-[10px] px-2.5 py-1 rounded-full shadow uppercase tracking-wider flex items-center gap-1">
                                <span class="material-symbols-outlined text-[13px]">person_pin_circle</span>
                                <span data-i18n="departures.group.badge">${window.i18n?.t('departures.group.badge', 'trip') || 'Acompañado desde Chile'}</span>
                            </div>
                            <div class="absolute bottom-3 right-3 ${statusColor} font-bold text-[10px] px-2.5 py-1 rounded-full shadow-sm border uppercase">
                                ${statusLabel}
                            </div>
                        </div>
                        <div class="p-6 flex-1 flex flex-col justify-between">
                            <div>
                                <h3 class="text-xl font-bold text-primary mb-1" data-i18n="departures.group.title">${window.i18n?.t('departures.group.title', 'trip') || 'Viaje en Grupo Acompañado'}</h3>
                                <h4 class="text-base font-bold text-secondary mb-3">
                                    ${depDateFormatted}
                                    ${(dep.endDate || dep.end_date) ? ` <span data-i18n="departures.group.to">${window.i18n?.t('departures.group.to', 'trip') || 'al'}</span> <span class="text-sm font-medium text-on-surface-variant">${formatDate(dep.endDate || dep.end_date)}</span>` : ''}
                                </h4>
                                ${spotsLeft > 0 ? `
                                    <div class="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full mb-3 ${spotsLeft <= 6 ? 'bg-orange-50 text-orange-800 border border-orange-200' : 'bg-green-50 text-green-800 border border-green-200'}">
                                        <span class="material-symbols-outlined text-[15px]">group</span>
                                        <span>${spotsLeft <= 6
                                            ? (window.i18n?.t('departures.onlySpotsLeft', 'trip') || '¡Solo quedan {n} cupos!').replace('{n}', spotsLeft)
                                            : (window.i18n?.t('departures.spotsAvailable', 'trip') || '{n} cupos disponibles').replace('{n}', spotsLeft)}</span>
                                    </div>
                                ` : ''}
                                <p class="text-xs text-on-surface-variant leading-relaxed mb-4">
                                    ${dep.capacity ? `Capacidad: ${dep.capacity} viajeros. ` : ''}Grupo exclusivo con Tour Leader desde Chile. Cumplimiento riguroso del itinerario.
                                </p>
                            </div>
                            <button onclick="if(window.openContactModal) window.openContactModal('group', '${safeTitle}', '${depDateFormatted}')" class="w-full bg-primary text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-secondary transition-all mt-4 text-center">
                                <span data-i18n="departures.group.reserveBtn">${window.i18n?.t('departures.group.reserveBtn', 'trip') || 'Reservar Cupo'}</span>
                            </button>
                        </div>
                    `;
                    grid.appendChild(card);
                });
            } else {
                // Tarjeta informativa si no hay fecha grupal abierta hoy
                const noDepCard = document.createElement('div');
                noDepCard.className = 'bg-surface border border-outline-variant/60 rounded-3xl flex flex-col justify-between hover:shadow-xl transition-all duration-300 relative overflow-hidden group';
                noDepCard.innerHTML = `
                    <div class="h-44 w-full overflow-hidden relative">
                        <img src="Imagenes/viaje_grupo.webp" alt="" aria-hidden="true" loading="lazy" class="w-full h-full object-cover object-[50%_72%] group-hover:scale-105 transition-transform duration-500" />
                        <div class="absolute inset-0 bg-gradient-to-t from-primary/70 via-transparent to-transparent"></div>
                        <div class="absolute top-3 left-3 bg-secondary text-white font-bold text-[10px] px-2.5 py-1 rounded-full shadow uppercase tracking-wider flex items-center gap-1">
                            <span class="material-symbols-outlined text-[13px]">group</span>
                            <span data-i18n="departures.group.badge">${window.i18n?.t('departures.group.badge', 'trip') || 'Acompañado desde Chile'}</span>
                        </div>
                    </div>
                    <div class="p-6 flex-1 flex flex-col justify-between">
                        <div>
                            <h3 class="text-xl font-bold text-primary mb-2" data-i18n="departures.group.noActiveTitle">${window.i18n?.t('departures.group.noActiveTitle', 'trip') || 'Próximas Salidas en Grupo'}</h3>
                            <p class="text-xs text-on-surface-variant leading-relaxed mb-6" data-i18n="departures.group.noActiveDesc">
                                ${window.i18n?.t('departures.group.noActiveDesc', 'trip') || 'Actualmente estamos preparando las próximas fechas acompañadas con Tour Leader desde Chile para esta ruta. Escríbenos para sumarte a la lista de espera prioritaria.'}
                            </p>
                        </div>
                        <button onclick="if(window.openContactModal) window.openContactModal('group', '${safeTitle}')" class="w-full bg-primary text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-secondary transition-all mt-4 text-center">
                            <span data-i18n="departures.group.notifyBtn">${window.i18n?.t('departures.group.notifyBtn', 'trip') || 'Consultar Próxima Salida'}</span>
                        </button>
                    </div>
                `;
                grid.appendChild(noDepCard);
            }

            // 3. MODALIDAD: VIAJE A MEDIDA (PRIVADO / PROPIO)
            const customTripCard = document.createElement('div');
            customTripCard.className = 'bg-surface border-2 border-secondary/40 rounded-3xl flex flex-col justify-between hover:shadow-xl transition-all duration-300 relative overflow-hidden group shadow-sm';
            customTripCard.innerHTML = `
                <div class="h-44 w-full overflow-hidden relative">
                    <img src="Imagenes/viaje_pareja.webp" alt="" aria-hidden="true" loading="lazy" class="w-full h-full object-cover object-[50%_58%] group-hover:scale-105 transition-transform duration-500" />
                    <div class="absolute inset-0 bg-gradient-to-t from-primary/70 via-transparent to-transparent"></div>
                    <div class="absolute top-3 left-3 bg-secondary text-white font-bold text-[10px] px-2.5 py-1 rounded-full shadow uppercase tracking-wider flex items-center gap-1">
                        <span class="material-symbols-outlined text-[13px]">tune</span>
                        <span data-i18n="departures.custom.badge">${window.i18n?.t('departures.custom.badge', 'trip') || '100% Personalizado'}</span>
                    </div>
                </div>
                <div class="p-6 flex-1 flex flex-col justify-between">
                    <div>
                        <h3 class="text-xl font-bold text-primary mb-2" data-i18n="departures.custom.title">${window.i18n?.t('departures.custom.title', 'trip') || 'Viaje Privado a Medida'}</h3>
                        <p class="text-xs text-on-surface-variant leading-relaxed mb-6" data-i18n="departures.custom.desc">
                            ${window.i18n?.t('departures.custom.desc', 'trip') || 'Realiza esta misma ruta en tus propias fechas y solo con tu grupo. Adaptamos hoteles, días y experiencias junto al operador según tus preferencias.'}
                        </p>
                    </div>
                    <button onclick="if(window.openContactModal) window.openContactModal('custom', '${safeTitle}')" class="w-full bg-secondary text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-secondary/90 transition-all mt-4 text-center">
                        <span data-i18n="departures.custom.btn">${window.i18n?.t('departures.custom.btn', 'trip') || 'Cotizar a Medida'}</span>
                    </button>
                </div>
            `;
            grid.appendChild(customTripCard);

            // Banner de crónica si existen salidas realizadas con post de blog vinculado
            const existingBanner = document.getElementById('completed-chronicle-banner');
            if (existingBanner) existingBanner.remove();

            const completedWithBlog = departures
                .filter(dep =>
                    (dep.travelId === tripId || dep.travel_id === tripId) &&
                    !dep.isDraft &&
                    !dep.is_draft &&
                    isPastDeparture(dep) &&
                    (dep.blog_post_id || dep.blogPostId)
                )
                .sort((a, b) => new Date(b.departureDate || b.departure_date || 0) - new Date(a.departureDate || a.departure_date || 0));

            if (completedWithBlog.length > 0) {
                const latestCompleted = completedWithBlog[0];
                const postId = latestCompleted.blog_post_id || latestCompleted.blogPostId;
                const banner = document.createElement('div');
                banner.id = 'completed-chronicle-banner';
                banner.className = 'mt-8 p-6 md:p-8 rounded-3xl bg-primary/5 border border-secondary/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6';
                banner.innerHTML = `
                    <div class="space-y-1.5">
                        <span class="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-secondary">
                            <span class="material-symbols-outlined text-base">auto_stories</span>
                            <span data-i18n="departures.completedBanner.badge">${window.i18n?.t('departures.completedBanner.badge', 'trip') || 'Experiencia Realizada'}</span>
                        </span>
                        <p class="text-sm md:text-base text-on-surface font-medium max-w-2xl" data-i18n="departures.completedBanner.text">
                            ${window.i18n?.t('departures.completedBanner.text', 'trip') || '¿Quieres saber cómo vivimos este viaje? Lee el resumen de nuestra última salida y los comentarios de los pasajeros.'}
                        </p>
                    </div>
                    <a href="articulo.html?id=${encodeURIComponent(postId)}" class="shrink-0 bg-secondary text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-primary transition-all shadow-sm inline-flex items-center gap-2">
                        <span data-i18n="departures.completedBanner.btn">${window.i18n?.t('departures.completedBanner.btn', 'trip') || 'Ver Crónica y Comentarios'}</span>
                        <span class="material-symbols-outlined text-base">arrow_forward</span>
                    </a>
                `;
                grid.insertAdjacentElement('afterend', banner);
            }
        };
        renderPricingOptions(trip);
        renderDepartures(trip.id, trip.title || trip.name, trip.headerImageUrl || trip.header_image_url || trip.imageUrl, trip.pricingOptions || [], { x: trip.coverFocusX ?? 50, y: trip.coverFocusY ?? 50 });

        // Setup ScrollSpy for Left Index
        const setupScrollSpy = () => {
            const links = document.querySelectorAll('#viaje-index-nav a');
            const sections = [
                document.getElementById('section-overview'),
                document.getElementById('section-departures'),
                document.getElementById('section-itinerary'),
                document.getElementById('section-gallery'),
                document.getElementById('section-services'),
                document.getElementById('section-info'),
                document.getElementById('section-testimonials')
            ];

            window.addEventListener('scroll', () => {
                let current = '';
                const scrollPos = window.scrollY + 200;

                sections.forEach(sec => {
                    if (sec) {
                        const top = sec.getBoundingClientRect().top + window.scrollY;
                        if (top <= scrollPos) {
                            current = sec.id;
                        }
                    }
                });

                links.forEach(link => {
                    link.classList.remove('border-secondary', 'text-secondary', 'bg-tertiary-fixed/30');
                    link.classList.add('border-transparent', 'text-primary');
                    if (link.getAttribute('href') === `#${current}`) {
                        link.classList.remove('border-transparent', 'text-primary');
                        link.classList.add('border-secondary', 'text-secondary', 'bg-tertiary-fixed/30');
                    }
                });
            });
        };
        setupScrollSpy();

        // Conditional Testimonials for this Trip
        fetchPublishedTestimonials().then(allTestimonials => {
            const tripTestimonials = allTestimonials.filter(t => {
                const ids = Array.isArray(t.travel_ids) ? t.travel_ids : (Array.isArray(t.travelIds) ? t.travelIds : []);
                return ids.includes(trip.id);
            });
            const sec = document.getElementById('section-testimonials');
            const tocLink = document.getElementById('toc-link-testimonials');
            if (sec && tripTestimonials.length > 0) {
                const titleStr = window.i18n?.t('testimonials.title', 'trip') || 'Viajeros que vivieron esta ruta';
                const subStr = window.i18n?.t('testimonials.subtitle', 'trip') || 'Experiencias reales de quienes recorrieron este itinerario con nosotros.';
                sec.innerHTML = `
                    <div class="border-t border-outline-variant/60 pt-14 space-y-8">
                        <div class="text-center space-y-2">
                            <h2 class="font-display-lg text-3xl md:text-4xl font-bold text-primary" data-i18n="testimonials.title" data-i18n-ns="trip">${titleStr}</h2>
                            <p class="text-on-surface-variant max-w-2xl mx-auto" data-i18n="testimonials.subtitle" data-i18n-ns="trip">${subStr}</p>
                        </div>
                        <div id="trip-testimonials-carousel"></div>
                    </div>`;
                renderTestimonialsCarousel(document.getElementById('trip-testimonials-carousel'), tripTestimonials, { compact: true });
                sec.classList.remove('hidden');
                if (tocLink) tocLink.classList.remove('hidden');
            } else {
                if (sec) sec.classList.add('hidden');
                if (tocLink) tocLink.classList.add('hidden');
            }
        });

        // Switch layouts
        document.getElementById('loading-state').classList.add('hidden');
        document.getElementById('content-state').classList.remove('hidden');

        // Setup triggers for scroll reveal
        setTimeout(setupRevealObserver, 150);
    };

    window.toggleDayCollapse = (index) => {
        const targetContent = document.getElementById(`content-${index}`);
        const targetChevron = document.getElementById(`chevron-${index}`);
        if (!targetContent || !targetChevron) return;

        const isCurrentlyOpen = targetContent.style.maxHeight && targetContent.style.maxHeight !== '0px';

        const allContents = document.querySelectorAll('#section-itinerary [id^="content-"]');
        const allChevrons = document.querySelectorAll('#section-itinerary [id^="chevron-"]');

        let collapsedHeightAbove = 0;
        if (!isCurrentlyOpen) {
            allContents.forEach(c => {
                const idx = parseInt(c.id.replace('content-', ''), 10);
                if (!Number.isNaN(idx) && idx < index && c.style.maxHeight && c.style.maxHeight !== '0px') {
                    collapsedHeightAbove += c.getBoundingClientRect().height;
                }
            });
        }

        // Close all other days in the itinerary
        allContents.forEach(c => c.style.maxHeight = '0px');
        allChevrons.forEach(ch => ch.style.transform = 'rotate(0deg)');

        // Toggle the clicked one
        if (!isCurrentlyOpen) {
            targetContent.style.maxHeight = targetContent.scrollHeight + 'px';
            targetChevron.style.transform = 'rotate(180deg)';

            const dayEl = document.getElementById(`day-item-${index}`) || targetContent.closest('.itinerary-day-item');
            if (dayEl) {
                const headerOffset = (document.querySelector('#global-header header, header.fixed, nav.fixed')?.getBoundingClientRect().height || 80) + 24;
                const targetTop = Math.max(0, dayEl.getBoundingClientRect().top + window.scrollY - collapsedHeightAbove - headerOffset);
                window.scrollTo({ top: targetTop, behavior: 'smooth' });

                setTimeout(() => {
                    if (targetContent.style.maxHeight !== '0px') {
                        const settledTop = Math.max(0, dayEl.getBoundingClientRect().top + window.scrollY - headerOffset);
                        if (Math.abs(window.scrollY - settledTop) > 12) {
                            window.scrollTo({ top: settledTop, behavior: 'smooth' });
                        }
                    }
                }, 520);
            }
        }
    };

    window.changeMapSlide = (dir) => {
        const isLightboxOpen = !document.getElementById('map-lightbox').classList.contains('hidden');
        const scope = isLightboxOpen ? document.getElementById('lightbox-container') : document.getElementById('overview-map-container');
        
        const slides = scope.querySelectorAll('.map-carousel-slide');
        const indicators = scope.querySelectorAll('.map-indicator');
        if (!slides.length) return;
        let activeIdx = 0;
        slides.forEach((s, i) => {
            if (s.classList.contains('opacity-100')) activeIdx = i;
        });
        slides[activeIdx].classList.remove('opacity-100', 'z-10');
        slides[activeIdx].classList.add('opacity-0', 'z-0', 'pointer-events-none');
        if (indicators[activeIdx]) indicators[activeIdx].classList.replace('bg-white', 'bg-white/50');
        
        activeIdx = (activeIdx + dir + slides.length) % slides.length;
        
        slides[activeIdx].classList.add('opacity-100', 'z-10');
        slides[activeIdx].classList.remove('opacity-0', 'z-0', 'pointer-events-none');
        if (indicators[activeIdx]) indicators[activeIdx].classList.replace('bg-white/50', 'bg-white');
    };

    window.adjustTooltipPosition = (el, posX, posY) => {
        const tooltip = el.querySelector('.pin-tooltip');
        if (!tooltip) return;
        
        // Reset positioning
        tooltip.className = tooltip.className.replace(/bottom-full|top-full|left-full|right-full|left-1\/2|top-1\/2|-translate-x-1\/2|-translate-y-1\/2|mt-2|mb-2|ml-2|mr-2|left-0|right-0/g, '').trim();
        
        let positionClasses = [];
        // Vertical positioning
        if (posY < 20) { // Too close to top -> show below
            positionClasses.push('top-full', 'mt-2');
        } else { // Default above
            positionClasses.push('bottom-full', 'mb-2');
        }
        
        // Horizontal positioning
        if (posX < 20) { // Too close to left -> align left
            positionClasses.push('left-0');
        } else if (posX > 80) { // Too close to right -> align right
            positionClasses.push('right-0');
        } else { // Default center
            positionClasses.push('left-1/2', '-translate-x-1/2');
        }
        
        positionClasses.forEach(cls => tooltip.classList.add(...cls.split(' ')));
    };

    window.openMapLightbox = (htmlContent) => {
        const lightbox = document.getElementById('map-lightbox');
        const container = document.getElementById('lightbox-container');
        if (lightbox && container) {
            container.innerHTML = htmlContent;
            
            // Remove the background clicking logic from the cloned html so it doesn't try to open lightbox again
            const bgImgs = container.querySelectorAll('[onclick*="openMapLightbox"]');
            bgImgs.forEach(el => {
                el.removeAttribute('onclick');
                el.classList.remove('cursor-pointer');
            });
            
            lightbox.classList.remove('hidden');
            document.body.classList.add('overflow-hidden');
        }
    };

    window.closeMapLightbox = () => {
        const lightbox = document.getElementById('map-lightbox');
        const container = document.getElementById('lightbox-container');
        if (lightbox) {
            lightbox.classList.add('hidden');
            document.body.classList.remove('overflow-hidden');
            if (container) container.innerHTML = '';
        }
    };

    window.openImageLightbox = (url, title) => {
        const lightbox = document.getElementById('map-lightbox');
        const container = document.getElementById('lightbox-container');
        if (lightbox && container) {
            container.innerHTML = `
                <div class="w-full h-full flex flex-col items-center justify-center bg-black/90 p-4">
                    <img src="${url}" class="w-full h-[85%] object-contain rounded-lg" alt="${title}" />
                    <p class="text-white text-xl font-medium mt-4 font-display-sm text-center">${title}</p>
                </div>
            `;
            lightbox.classList.remove('hidden');
            document.body.classList.add('overflow-hidden');
        }
    };

export { loadTripData };

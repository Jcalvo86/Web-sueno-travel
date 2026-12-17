/**
 * Google Analytics 4 (GA4) - Sueño Travel Chile
 * Módulo centralizado de medición de eventos sin PII.
 */
(function () {
    const MEASUREMENT_ID = 'G-6912MMLTGB';

    function isDebugMode() {
        try {
            return new URLSearchParams(window.location.search).get('ga_debug') === '1';
        } catch (_) {
            return false;
        }
    }

    function isTrackingEnabled() {
        return typeof window.gtag === 'function' && !window['ga-disable-' + MEASUREMENT_ID];
    }

    function trackEvent(eventName, params = {}) {
        if (!eventName) return;
        const debug = isDebugMode();
        if (isTrackingEnabled()) {
            window.gtag('event', eventName, params);
        }
        if (debug) {
            console.info('[GA4 Debug]', eventName, params);
        }
    }

    function detectSocialNetwork(href) {
        const lower = (href || '').toLowerCase();
        if (lower.includes('facebook.com')) return 'facebook';
        if (lower.includes('instagram.com')) return 'instagram';
        if (lower.includes('tripadvisor.com')) return 'tripadvisor';
        return null;
    }

    document.addEventListener('click', (event) => {
        const target = event.target;
        if (!target || typeof target.closest !== 'function') return;

        const pagePath = window.location.pathname;

        const waLink = target.closest('a[href*="wa.me"], a[href*="whatsapp.com"]');
        if (waLink) {
            trackEvent('whatsapp_click', {
                link_url: waLink.getAttribute('href') || '',
                link_text: (waLink.textContent || '').trim().slice(0, 100),
                page_path: pagePath
            });
            return;
        }

        const mailLink = target.closest('a[href^="mailto:"]');
        if (mailLink) {
            const href = mailLink.getAttribute('href') || '';
            trackEvent('contact_email_click', {
                email: href.replace(/^mailto:/i, '').split('?')[0],
                page_path: pagePath
            });
            return;
        }

        const socialLink = target.closest('a[href*="facebook.com"], a[href*="instagram.com"], a[href*="tripadvisor.com"]');
        if (socialLink) {
            const href = socialLink.getAttribute('href') || '';
            const network = detectSocialNetwork(href);
            if (network) {
                trackEvent('social_click', {
                    network: network,
                    link_url: href,
                    page_path: pagePath
                });
            }
            return;
        }

        const langBtn = target.closest('#lang-es, #lang-en');
        if (langBtn) {
            trackEvent('language_switch', {
                language: langBtn.id === 'lang-en' ? 'en' : 'es',
                page_path: pagePath
            });
        }
    });

    window.SuenoAnalytics = {
        MEASUREMENT_ID,
        isTrackingEnabled,
        trackEvent
    };
})();

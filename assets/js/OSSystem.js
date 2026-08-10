/**
 * OPENSHOP SYSTEM ORCHESTRATOR
 * Cilj: Upravljanje životnim ciklusom modula, parcijalni refresh i validacija.
 * Arhitektura: Zoran Milićević & Google AI
 */
class OSSystem {
    constructor() {
        this.registry = {}; // Mapa učitanih templejta (Keš)
        this.activeModule = null;
    }

    /**
     * GLAVNA NAVIGACIJA: Poziva je meni ili ruter
     * @param {string} url - Putanja modula
     * @param {string} targetId - ID diva gde se ubrizgava sadržaj
     */
    async navigate(url, targetId = 'main-content') {
        // 1. OSRouter: Proveri URL i izvuci parametre
        const routeData = OS_Router.processPath(url);

        // 2. AdminModuleManager: Proveri da li korisnik sme ovde
        if (!AdminModuleManager.canAccess(routeData.module)) {
            OS.notify.error(_P('Pristup zabranjen!'));
            return;
        }

        // 3. LOGIKA ZA PARCIJALNI REFRESH (Paginacija/Filteri)
        // Ako smo na istoj strani, a menja se samo paginacija:
        if (this.isPartialUpdate(url)) {
            return this.partialRefresh(url, '.product-grid-inner');
        }

        // 4. TEMPLATE PROVERA: Da li već imamo ovaj templejt u RAM-u?
        if (this.registry[url]) {
            this.renderFromCache(url, targetId);
        } else {
            // 5. AJAX LOAD: Ako nemamo, vuci sa servera
            await this.fullLoad(url, targetId);
        }
    }

    /**
     * FULL LOAD: Vuče čist HTML, parsira ga i ubrizgava
     */
    async fullLoad(url, targetId) {
        OS.notify.loading(_P('Učitavam modul...'));
        const target = OS('#' + targetId);
        target.css('opacity', '0.5');

        try {
            const html = await OS.getHTML(url); // Tvoj ugrađeni AJAX za HTML

            // 6. OSAtomicEngine: Uzmi i parsiraj (Evaluacija skripti + Mapping)
            // On pronalazi <script> tagove, radi eval() i čisti DOM
            const parsedData = OSAtomicEngine.parse(html);

            // 7. OSTemplateEngine: Sredi izgled i baci na ekran
            target.html(parsedData.cleanHtml).css('opacity', '1');

            // Keširaj za sledeći put
            this.registry[url] = parsedData.cleanHtml;

            OS.notify.hide();
        } catch (e) {
            OS.notify.error(_P('Greška pri učitavanju komponente.'));
        }
    }

    /**
     * PARTIAL REFRESH: Hirurški precizno menja samo slike i nazive
     */
    partialRefresh(url, selector) {
        OS.notify.loading(_P('Osvežavam listu...'));

        OS.ajax({
            url: url,
            method: 'GET',
            data: { partial: 1 }, // PHP zna da treba da vrati samo unutrašnjost grida
            success: (html) => {
                // Samo isprazni i zameni deo za slike i nazive
                OS(selector).html(html);
                OS.notify.hide();
                // Pokreni ponovo sortable ili druge pluginove nad novim stavkama
                this.reinitPlugins(selector);
            }
        });
    }

    isPartialUpdate(url) {
        // Logika koja prepoznaje da li je u pitanju "page/X" u istom modulu
        return url.includes('/page/') && this.activeModule === OS_Router.getModuleFromUrl(url);
    }

    reinitPlugins(container) {
        // Ponovo probudi Sortable, ImagePreview i ostale na novom sadržaju
        OS(container).find('.os-sortable').Sortable();
    }
}

window.OS_Core = new OSSystem();

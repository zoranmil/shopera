/**
 * OPENSHOP FRAMEWORK - UNIVERSAL CORE ROUTER & DISPATCHER (v3.4 - Pure Master)
 * Arhitektura: Zoran Milićević & Google AI
 * Fokus: Zero-Hardcoding, Pure Regular Expressions, Wildcard Stop-Check Execution
 * Licenca: GNU AGPLv3 (2026 Edition)
 */

class OSRouter {
    constructor() {
        this.routes = [];
        this.params = {};
        this.segments = [];
        this.activeController = null;

        // Mapiranje baznih serverskih konstanti sa kostura sistema
        this.applDir = (typeof window.APPL_DIR !== 'undefined' ? window.APPL_DIR : '').replace(/^\/+|\/+$/g, '');
        this.adminSlug = (typeof window.ADMIN_PAGE !== 'undefined' ? window.ADMIN_PAGE : '').replace(/^\/+|\/+$/g, '');
    }

    /**
     * DODAVANJE RUTE: Prihvata putanju i callback objekat/funkciju (Podržava Chaining)
     */
    addRoute(path, callback) {
        const cleanPath = path.replace(/^\/+|\/+$/g, '');
        this.routes.push({
            path: cleanPath,
            callback: callback,
            regex: this._pathToRegex(cleanPath)
        });
        return this;
    }

    /**
     * DESTROY: Potpuno čišćenje ruter stanja iz memorije klijenta
     */
    destroy() {
        this.routes = [];
        this.params = {};
        this.segments = [];
        this.activeController = null;
    }

    /**
     * REINIT: Ponovno okidanje rutera na zahtev (npr. nakon SPA AJAX tranzicije)
     */
    reinit() {
        this.init();
    }
    /**
     * INIT: Glavni otpremnik (Dispatcher) — Dinamički čisti sve foldere i prefikse
     */
    init() {
        // 1. Skidamo .html/.htm ekstenzije i završnu reč /index sa samog kraja URL-a
        let path = window.location.pathname.replace(/(\/index)?\.(html|htm)$/i, '');
        path = path.replace(/\/index$/i, '');

        // 2. Pretvaramo u niz segmenata radi eliminacije prefiksa
        let delovi = path.split('/').filter(Boolean);

        // 3. 🌟 ČIŠĆENJE OSNOVNIH PREFIKSA (Eliminiše APPL_DIR i ADMIN_PAGE iz niza)
        delovi = delovi.filter(segment => {
            const s = segment.toLowerCase();
            return s !== this.applDir.toLowerCase() && s !== this.adminSlug.toLowerCase();
        });

        // 4. 🌟 NEUNIŠTIVI DINAMIČKI MODUL STRIPPER (Uklanja 'htmlpages' ili bilo šta ispred)
        let finalPath = delovi.join('/');

        for (let route of this.routes) {
            // Uzimamo prvu reč iz registrovane rute (npr. iz 'footmenu/promenimeni/*' uzima 'footmenu')
            const prvaRecRute = route.path.split('/')[0];

            // Tražimo indeks te reči u trenutnom URL nizu
            const indeksPocetka = delovi.indexOf(prvaRecRute);

            if (indeksPocetka !== -1) {
                // Sečemo sve što se nalazi ispred te reči (hirurški uklanja 'htmlpages')
                finalPath = delovi.slice(indeksPocetka).join('/');
                break;
            }
        }

        if (finalPath === '') finalPath = 'home';
        this.segments = finalPath.split('/').filter(Boolean);

        console.log("%c[OS Router v3.4] Čista Putanja: " + finalPath, "color: #fb923c; font-weight: bold;");

        // 5. Evaluacija ruta kroz petlju (Sada radi sa 100% čistom putanjom)
        let matched = false;
        for (let route of this.routes) {
            const matches = finalPath.match(route.regex);
            if (matches) {
                this.params = this._extractParams(route.path, matches);
                this.execute(route.callback, this.params);
                matched = true;
                break;
            }
        }

        if (!matched) console.warn("[OS Router] No JS route for: " + finalPath);
    }

    /**
     * EXECUTE: Izvršava kontrolere i radi Lazy Loading (Potpuno univerzalan motor)
     */
    async execute(callback, params) {
        if (typeof callback === 'function') {
            callback(params, this.segments);
            return;
        }

        if (typeof callback === 'object') {
            let target = callback;
            if (typeof callback.dynamic === 'function') {
                target = callback.dynamic(params);
            }

            const { fileName, className, functName, customPath } = target;

            if (fileName && fileName !== 'undefined' && fileName !== '') {
                let konacnaPutanja = customPath || '';
                if (konacnaPutanja !== '' && !konacnaPutanja.endsWith('/')) {
                    konacnaPutanja += '/';
                }

                if (typeof window[className] === 'undefined') {
                    try {
                        await this._loadScript(fileName, konacnaPutanja);
                    } catch (err) {
                        console.error("[OS Loader] Fatal Error loading module: " + fileName, err);
                        return;
                    }
                }
            }

            if (typeof window[className] !== 'undefined') {
                this.activeController = new window[className]();
                const method = functName || 'init';
                if (typeof this.activeController[method] === 'function') {
                    this.activeController[method](params, this.segments);
                } else {
                    console.error("[OS Router] Method " + method + " not found in class " + className);
                }
            } else {
                console.error("[OS Router] Class " + className + " is not defined in window scope.");
            }
        }
    }
    _pathToRegex(path) {
        let regexString = path
            .replace(/\//g, "\\/")
            .replace(/:[a-zA-Z0-9_]+/g, "([^/]+)");

        if (path.endsWith('*')) {
            regexString = regexString.replace(/\\\/\\\*$/, "");
            return new RegExp("^" + regexString, "i"); // 🚀 Nema $ na kraju - ignoriše sve iza!
        }

        return new RegExp("^" + regexString + "$", "i"); // Obične rute zahtevaju striktno poklapanje celog stringa
    }
    _extractParams(path, matches) {
        const params = {};
        const paramNames = path.match(/:[a-zA-Z0-9_]+/g) || [];

        paramNames.forEach((name, i) => {
            params[name.replace(':', '')] = matches[i + 1];
        });

        if (path.includes('*')) {
            let wildcardValue = matches[matches.length - 1];
            params['wildcard'] = wildcardValue ? wildcardValue.replace(/^\/+|\/+$/g, '') : '';
        }
        return params;
    }

    _loadScript(fileName, customPath) {
        return new Promise((resolve, reject) => {
            const ver = typeof window.rand_version !== 'undefined' ? window.rand_version : Math.random();
            const src = customPath + fileName + '.js?v=' + ver;

            console.log("[OS Loader] Lazy-Injected Module URL: " + src);

            const script = document.createElement('script');
            script.src = src;
            script.type = 'text/javascript';
            script.charset = 'utf-8';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }
}

// Inicijalizacija globalne instance na prozoru aplikacije
window.OS_Router = new OSRouter();

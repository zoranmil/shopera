/**
 * OSRouter v1.1 - OpenShop Router Engine (Testna faza)
 * Prati deljenu RAM arhitekturu i jQuery-stil inicijalizacije
 */
var OSRouter = function(path, context) {
    return new OSRouter.fn.init(path, context);
};

OSRouter.fn = OSRouter.prototype = {
    constructor: OSRouter,

    // Inicijalizator instance
    init: function(path, context) {
        this.currentPath = path ? path.replace(/^\/+|\/+$/g, '') : '';
        return this;
    },

    // Globalni registar i interna stanja ruter Singletona
    routes: [],
    loadedModules: new Set(),
    aktivniCSSId: null,
    aktivniJSId: null,
    aktivniKontroler: null,
    pagination: false,
    lastPage: 1,
    currentPage: 1,
    zadnjaAktivnaBaza: null, // Pamti bazu (npr. 'template') radi sprečavanja re-loada kod paginacije
    _trenutnaPreuzimanja: {},
    /**
     * Registruje rutu (Vraća 'this' za ulančavanje metoda)
     */
    addRoute: function(path, config, callback) {
        var cleanPath = path.replace(/^\/+|\/+$/g, '');
        this.routes.push({
            path: cleanPath,
            config: config,
            callback: callback,
            regex: this._pathToRegex(cleanPath)
        });
        return this;
    },

    /**
     * Pronalazi poklapanje u tabeli ruta i pakuje parametre
     */
    match: function(path) {
        var cleanPath = path.replace(/\.(html|htm)$/i, '').replace(/^\/+|\/+$/g, '') || "index";

        for (var i = 0; i < this.routes.length; i++) {
            var route = this.routes[i];

            // 🚀 POPRAVKA: Ako je u pitanju paginaciona ruta, radimo test nad celim URL-om
            var matches = cleanPath.match(route.regex);

            if (matches) {
                var params = this._extractParams(route.path, matches);

                if (typeof route.callback === 'function') {
                    route.callback(params);
                }

                route.config.urlParams = params;
                return { config: route.config, matches: matches };
            }
        }
        return null;
    },
    /**
     * Ruter odgovara sistemu da li je u pitanju paginacija.
     * Čim ruta u sebi sadrži reč "page", ruter ODMAH javlja DA (true),
     * što automatski zabranjuje OS_System-u da obriše bočne zone i banere!
     */
    proveriPaginaciju: function(cistaRuta) {
        var putanja = String(cistaRuta).trim();

        // Ako URL sadrži reč "page", ovo je sigurno paginacija i ne sme se čistiti ekran!
        if (putanja.includes(paginationstring) || putanja.startsWith(paginationstring)) {
            this.pagination = true; // Aktivira režim paginacije u ruteru
            return true;            // Vraća DA -> OS_System STOPIRA brisanje layouts-a!
        }

        // Ako odeš na neku potpuno stotu stranu (npr. 'kontakt') koja nema reč 'page'
        this.pagination = false;
        return false; // Vraća NE -> OS_System hirurški čisti ekran
    },
  /**
   * Najprostiji mogući regex: traži reč "page" bilo gde u stringu.
   * Nema sidra, nema restrikcija - ako reč postoji, ruta je uhvaćena!
   */
  _pathToRegex: function(path) {
      if (path.includes(paginationstring)) {
          // Traži reč "page" bilo gde, i opciono hvata broj iza nje ako postoji
          return new RegExp(`${paginationstring}(?:\\/([0-9]+))?`, 'i');
      }

      // Standardni fallback za obične rute (index, kontakt...)
      let regexString = path.replace(/\//g, "\\/").replace(/:[a-zA-Z0-9_]+/g, "([^/]+)");
      return new RegExp("^" + regexString + "\\/?$", "i");
  },

  /**
   * Izdvaja broj stranice ako postoji, u suprotnom podrazumeva stranu 1
   */
  _extractParams: function(path, matches) {
      const params = {};

      if (path.includes(paginationstring)) {
          // Ako je regex uhvatio broj (matches[1]), koristi ga, u suprotnom strana je 1
          params['strana'] = matches[1] ? parseInt(matches[1]) : 1;
          params['baza'] = paginationstring;
          return params;
      }

      // Standardni fallback za parametarske rute
      const paramNames = path.match(/:[a-zA-Z0-9_]+/g) || [];
      paramNames.forEach((name, i) => {
          params[name.replace(':', '')] = matches[i + 1];
      });
      return params;
  },
  /**
   * Kalibracija toka i pametna provera paginacije
   * @param {string} urlOrPath - Putanja rute (npr. "page/1")
   * @param {Object} podaciSaServera - Čisti podaci iz baze (sirovina[1])
   * @param {string} serverBazaStrane - Potvrda modula sa servera (sirovina[4] -> "obuca")
   */
   /**
    * RUTER KALIBRACIJA: Odlučuje o tipu navigacije i pali izvršne funkcije
    */
   kalibrisi: async function(stranaId, punPaket) {
      window.OS_Router.poslednjiTekuciParametri = punPaket;
       var podaciSaServera = punPaket.dbData || {};
       var sabloniSaServera = punPaket.template || {};

       var cistaRuta = String(stranaId).toLowerCase().trim();
       var nadjenaRuta = this.match(cistaRuta);

       if (nadjenaRuta) {
           var detektovanaStrana = 1;
           if (nadjenaRuta.config.urlParams && nadjenaRuta.config.urlParams.strana) {
               detektovanaStrana = parseInt(nadjenaRuta.config.urlParams.strana);
           }
           this.currentPage = detektovanaStrana;

           console.log(`%c [OSRouter] Kalibracija za modul: "${cistaRuta}", strana: ${this.currentPage}`, "color: #007bff; font-weight: bold;");

           var updateFn = nadjenaRuta.config.updateName;

           // 🚀 DETEKCIJA PAGINACIJE PREKO INSTANCE ILI ODLUKE RUTERA
           // Ako je ruter već bio na ovoj ruti, a menja se samo broj strane, palimo UPDATE grane
           if (this.zadnjaAktivnaBaza === cistaRuta && typeof updateFn === 'function') {
               this.pagination = true;
               if (podaciSaServera.lastPage) this.lastPage = podaciSaServera.lastPage;

               console.log('%c [OSRouter] Isti modul. Nalažem izvršnom modulu da uradi hirurški UPDATE zone!', 'color: #28a745; font-weight: bold;');

               // Pokrećemo update funkciju iz vašeg home_engine.js
               updateFn({
                   page: this.currentPage,
                   lastPage: this.lastPage,
                   urlParams: nadjenaRuta.config.urlParams,
                   templates: sabloniSaServera, // Šaljemo sveže HTML šablone divova
                   data: podaciSaServera,       // Šaljemo sveže podatke iz baze
                   preventClear: true           // Zabrana brisanja ekrana
               });
               return this;
           }

           // NOVA STRANICA (Prva inicijalizacija)
           this.pagination = false;
           this.zadnjaAktivnaBaza = cistaRuta;
           this.lastPage = podaciSaServera.lastPage || 1;

           console.log('[OSRouter] Nova ruta detektovana. Nalažem izvršnom modulu prvu inicijalizaciju.');

           if (typeof nadjenaRuta.config.init === 'function') {
               nadjenaRuta.config.init({
                   page: this.currentPage,
                   lastPage: this.lastPage,
                   urlParams: nadjenaRuta.config.urlParams,
                   templates: sabloniSaServera,
                   data: podaciSaServera,
                   preventClear: false          // Dozvoljena smena celog layout kostura
               });
           }
       } else {
           console.warn('[OSRouter] Ruta [' + cistaRuta + '] nije definisana u tabeli mečovanja.');
       }
       return this;
   },



    /**
     * Izvršavanje modula i čišćenje DOM-a i RAM-a
     */
    executeModule: async function(config, params) {
        // 1. ČIŠĆENJE RAM-a: Pozivamo destroy na živom kontroleru pre nego što ga uništimo
        if (this.aktivniKontroler && typeof this.aktivniKontroler.destroy === 'function') {
            try {
                this.aktivniKontroler.destroy();
                console.log('[OSRouter] Pokrenuto čišćenje tajmera i memorije starog kontrolera.');
            } catch(e) {
                console.error(e);
            }
            this.aktivniKontroler = null;
        }

        // 2. ČIŠĆENJE DOM-a ZA CSS: Učitavamo novi CSS (metoda _loadCSS će sama izbaciti stari)
        if (config.cssName && config.cssId) {
            try { await this._loadCSS(config.cssName, config.cssId); } catch(e) { console.error(e); }
        }

        if (!config.className) return this;

        var jsId = 'js-' + config.fileName;

        // 3. ČIŠĆENJE DOM-a ZA JS: Ako se učitava nov modul, odmah izbacujemo stari iz taga <head>
        if (this.aktivniJSId && this.aktivniJSId !== jsId) {
            var stariJS = document.getElementById(this.aktivniJSId);
            // Izbacujemo ga samo ako je potpuno završio mrežni rad
            if (stariJS && !stariJS.dataset.loading) {
                stariJS.remove();
                console.log(`[OSRouter -> DOM] Stari JS tag [${this.aktivniJSId}] je potpuno izbačen iz strukture stranice.`);
            }
        }

        // Učitavamo novu skriptu ako već ne postoji u globalnoj memoriji
        if (typeof window[config.className] === 'undefined') {
            await this._loadScript(config.fileName, jsId);
        }

        // Instanciranje novog kontrolera u RAM-u
        if (typeof window[config.className] !== 'undefined') {
            this.aktivniKontroler = new window[config.className]();
            var method = config.functName || 'init';
            if (this.aktivniKontroler[method]) {
                this.aktivniKontroler[method](params);
            }
        }
        return this;
    },
    /**
     * Pametni učitavač skripti sa zaštitnim mrežnim štitom - Povezan na SITE_ORG_URL
     */
    _loadScript: function(name, idElementa,ismodulejs=true) {
        var self = this;

        if (document.getElementById(idElementa)) {
            return Promise.resolve();
        }

        if (this._trenutnaPreuzimanja[idElementa]) {
            return this._trenutnaPreuzimanja[idElementa];
        }

        if (this.aktivniJSId && this.aktivniJSId !== idElementa) {
            var stariJS = document.getElementById(this.aktivniJSId);
            if (stariJS && !stariJS.dataset.loading) {
                stariJS.remove();
            }
        }

        // 🚀 HIRURŠKO PAMETNO ČIŠĆENJE KORENA: Osiguravamo da SITE_ORG_URL ima kosu crtu na kraju
        var korenSajta = window.SITE_ORG_URL || '';
        if (korenSajta && !korenSajta.endsWith('/')) {
            korenSajta += '/';
        }

        this._trenutnaPreuzimanja[idElementa] = new Promise(function(resolve, reject) {
            var verzija = window.VERSION || Math.floor(Math.random() * 1000000);

            // 🎯 POPRAVKA: Koristimo pročišćen korenSajta umesto nepostojećeg base_path!
            if(ismodulejs){
                  var src = korenSajta + 'assets/js/modules/' + name + '.js?v=' + verzija;
            }else{
              var src = korenSajta + 'assets/js/' + name + '.js?v=' + verzija;
            }

            var script = document.createElement('script');
            script.id = idElementa;
            script.src = src;
            script.dataset.loading = "true";

            script.onload = function() {
                delete script.dataset.loading;
                self.aktivniJSId = idElementa;
                delete self._trenutnaPreuzimanja[idElementa];
                resolve();
            };

            script.onerror = function(err) {
                delete self._trenutnaPreuzimanja[idElementa];
                reject(err);
            };

            document.head.appendChild(script);
        });

        return this._trenutnaPreuzimanja[idElementa];
    },


        /**
         * Pametni učitavač CSS stilova sa zaštitnim mrežnim štitom - Povezan na SITE_ORG_URL
         */
        _loadCSS: function(imeFajla, idElementa) {
            var self = this;

            if (document.getElementById(idElementa)) {
                return Promise.resolve();
            }

            if (this._trenutnaPreuzimanja[idElementa]) {
                return this._trenutnaPreuzimanja[idElementa];
            }

            if (this.aktivniCSSId && this.aktivniCSSId !== idElementa) {
                var stariCSS = document.getElementById(this.aktivniCSSId);
                if (stariCSS && !stariCSS.dataset.loading) {
                    stariCSS.remove();
                }
            }

            // 🚀 HIRURŠKO PAMETNO ČIŠĆENJE KORENA:
            var korenSajta = window.SITE_ORG_URL || '';
            if (korenSajta && !korenSajta.endsWith('/')) {
                korenSajta += '/';
            }

            this._trenutnaPreuzimanja[idElementa] = new Promise(function(resolve, reject) {
                var verzija = window.VERSION || Math.floor(Math.random() * 1000000);

                // 🎯 POPRAVKA: Čista apsolutna putanja ka CSS direktorijumu
                var href = korenSajta + 'assets/css/' + imeFajla + '.css?v=' + verzija;

                var link = document.createElement('link');
                link.id = idElementa;
                link.rel = 'stylesheet';
                link.href = href;
                link.dataset.loading = "true";

                link.onload = function() {
                    delete link.dataset.loading;
                    self.aktivniCSSId = idElementa;
                    delete self._trenutnaPreuzimanja[idElementa];
                    resolve();
                };

                link.onerror = function(err) {
                    delete self._trenutnaPreuzimanja[idElementa];
                    reject(err);
                };

                document.head.appendChild(link);
            });

            return this._trenutnaPreuzimanja[idElementa];
        }

};

// Povezivanje init-a i prototipa (jQuery magija)
OSRouter.fn.init.prototype = OSRouter.fn;

// Globalni Singleton sluga sistema
window.OS_Router = OSRouter();

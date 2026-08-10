/**
 * OS_Atomic v2.6 - Specijalista za mrežnu komunikaciju i HTML proizvodnju
 */

 // 🚀 GLAVNA FUNKCIJA (Inicijalizator po tvom unificiranom šablonu za proširivanje)
 var OS_Atomic = function(selector, context) {
     return new OS_Atomic.fn.init(selector, context);
 };

 // 🚀 PROTOTIP (Sve metode za preradu sirovina i ugradnju žive ovde)
 OS_Atomic.fn = OS_Atomic.prototype = {
     constructor: OS_Atomic,

     init: function(selector, context) {
         this.selector = selector || null;
         this.context = context || document;
         return this;
     },
     /**
      * MREŽNI I MEMORIJSKI SLUGA - Fully Synchronized with OSRouter v1.1
      */
     nabaviSirovinu: async function(cistaRuta, ostalo, klijentskiParametri) {
         try {
             // 🚀 1. MEMORY VAULT CHECK (Banka First)
             if (window.OS_Bank && typeof window.OS_Bank.imaLi === 'function' && window.OS_Bank.imaLi(cistaRuta)) {
                 console.log(`%c[OS_Atomic -> Banka Hit] Strana "${cistaRuta}" u memoriji. Instant render.`, "color: #10b981; font-weight: bold;");

                 var kesiraniPaket = window.OS_Bank.podigni(cistaRuta);

                 // 🚀 HIRURŠKO PROSLEĐIVANJE ZAŠTITE:
                 // Servis šalje niz, uzimamo striktno indeks 2 koji sadrži čistu mapu resursa!
                 if (window.OS_Router && typeof window.OS_Router.executeModule === 'function' && kesiraniPaket) {
                     var ruterConfig = kesiraniPaket[2] || null;

                     if (ruterConfig && typeof ruterConfig === 'object') {
                         console.log(`[OS_Atomic -> Ruter] Pokrećem čišćenje i ugradnju za modul: ${ruterConfig.className}`);

                         // Pozivamo tvoju zavrešnu metodu executeModule iz PDF-a
                         await window.OS_Router.executeModule(ruterConfig, klijentskiParametri);
                     }
                 }

                 if (typeof window.calculate === 'function') {
                     window.calculate(0);
                 }

                 return kesiraniPaket;
             }

             // =========================================================================
             // 2. MREŽNI FALLBACK (Pokreće se samo ako sef nema podatke)
             // =========================================================================
             var korenSajta = window.SITE_ORG_URL || '';
             if (korenSajta && !korenSajta.endsWith('/')) korenSajta += '/';
             var finalniServisUrl = korenSajta + 'servis.php';

             var odgovorSaServera = await OS.ajax({
                 url: finalniServisUrl,
                 method: 'POST',
                 dataType: 'json',
                 headers: { 'X-OpenShop-Request': 'true' },
                 data: {
                     url: cistaRuta,
                     ostalidelovi: ostalo,
                     params: klijentskiParametri
                 }
             });

             if (odgovorSaServera && odgovorSaServera.error === true) {
                 console.error(`[OS_Atomic] Greška sa backenda: ${odgovorSaServera.poruka}`);
                 var separator = '/' + (window.paginationstring || 'page') + '/';
                 var siguranUrl = window.location.href.split(separator)[0];
                 if (siguranUrl && !siguranUrl.endsWith('/')) siguranUrl += '/';
                 window.history.pushState({}, '', siguranUrl);
                 if (window.OS_Router) window.OS_Router.kalibrisi(siguranUrl);
                 return null;
             }

             // 🚀 3. SVEŽI REZULTAT PROSLEĐUJEMO U EXECUTE MOTOR PRE DEPONOVANJA
             if (window.OS_Router && typeof window.OS_Router.executeModule === 'function' && odgovorSaServera) {
                 var mrezniRuterConfig = odgovorSaServera[2] || null;
                 if (mrezniRuterConfig && typeof mrezniRuterConfig === 'object') {
                     await window.OS_Router.executeModule(mrezniRuterConfig, klijentskiParametri);
                 }
             }

             if (odgovorSaServera && window.OS_Bank && typeof window.OS_Bank.deponuj === 'function') {
                 window.OS_Bank.deponuj(cistaRuta, odgovorSaServera);
             }

             return odgovorSaServera;

         } catch (e) {
             console.error("[OS_Atomic -> Fatal] Prekid mrežne komunikacije:", e);
             throw e;
         }
     }

 ,


     // 🚀 POPRAVLJENA METODA UNUTAR OS_Atomic.fn
     nabaviIRenderuj: async function(url) {
         console.log("[OS_Atomic] Pokrećem nabavku i render za: " + url);
         try {
             // --- FAZA 1: PRVA PROVERA SEFA ZA NAKNADNO UČITAVANJE ---
             var sirovina = await this.nabaviSirovinu(url);
             var delovi = sirovina[0]; // Objekat sa divovima sa servera
             var strana = sirovina[4]; // Naziv strane (npr. "obuca")

             // Ako strana VEĆ POSTOJI u sefu, pokrećemo naknadnu dopunu
             if (!OS_TemplateStorage.set(strana, delovi)) {
                 console.log(`[OS_Atomic] ${strana} je već u sefu. Pokrećem naknadni AJAX za dopunu...`);

                 var naziviDivova = Object.keys(delovi);
                 var cistaImena = [];
                 for (var i = 0; i < naziviDivova.length; i++) {
                     cistaImena.push(naziviDivova[i].replace('#', ''));
                 }

                 // Šaljemo očišćena imena divova u PHP
                 var naknadnaSirovina = await this.nabaviSirovinu(url, cistaImena);

                 // 🚀 HIRURŠKA POPRAVKA: Naknadna sirovina je niz [tpl, data]
                 // Moramo uzeti indeks 0 za šablone i indeks 1 za podatke!
                 var naknadniTpl = naknadnaSirovina[0];
                 var naknadniData = naknadnaSirovina[1];

                 // Tek sada šaljemo čiste, izolovane objekte u pripremiNalog
                 var nalogNaknadno = this.pripremiNalog(naknadniTpl, naknadniData);

                 return {
                     naknadniNalog: nalogNaknadno,
                     strana: strana,
                     status: "naknadno"
                 };
             }

             // --- FAZA 2: REDOVNO UCITAVANJE (Tek ako je strana potpuno nova) ---
             var tpl = sirovina[0];
             var data = sirovina[1];
             var js = sirovina[2];
             var title = sirovina[3];

             var konacanNalog = this.pripremiNalog(tpl, data);
             return {
                 tpl: tpl,            // 🚀 DODATO: Vraćamo sirovi šablon sa servera
                 nalog: konacanNalog,
                 js: js,
                 title: title,
                 data: data,
                 delovi: delovi,
                 strana: strana,
                 status: "osnovno"
             };
         } catch (e) {
             console.error("[OS_Atomic] Greška pri nabavci i renderovanju:", e);
             throw e;
         }
     },
     pripremiNalog: function(template, data) {
         var nalog = {};

         // VARIJANTA A: Ako je template objekat sa selektorima (npr. sa mreže)
         if (typeof template === 'object' && template !== null) {
             for (var selektor in template) {
                 nalog[selektor] = this.parsira(template[selektor], data[selektor]);
             }
         }
         // VARIJANTA B: Ako je template običan string (Prvo učitavanje iz index.php)
         else if (typeof template === 'string') {
             // Dinamički pronalazimo bilo koji div koji trenutno ima atribut data-strana
             var aktivnaZona = document.querySelector('[data-strana]');
             var selektorId = aktivnaZona ? '#' + aktivnaZona.id : '#centralni-deo';

             nalog[selektorId] = this.parsira(template, data);
         }

         return nalog;
     },
     parsira: function(html, data) {
         if (!html) return "";
         var engine = new OSTemplate(html);
         engine.helpers = this.helpers;
         return engine.render(data);
     },

     ugradi: function(selektor, html) {
         var target = OS(selektor);
         if (target.length) target.html(html);
         return this; // Omogućava ulančavanje
     },

     async dajJson(url, params) {
         params = params || {};
         var query = new URLSearchParams(params).toString();
         var finalUrl = query ? url + '?' + query : url;
         try {
             var response = await fetch(finalUrl, {
                 headers: { 'X-OpenShop-Request': 'true', 'Accept': 'application/json' }
             });
             return await response.json();
         } catch (e) {
             console.error("[OS_Atomic] Problem sa nabavkom JSON-a:", e);
             throw e;
         }
     },

     generisiFinalniHTML: function(materijal, ziviPodaci, defaultSelector) {
         defaultSelector = defaultSelector || '#centralni-deo';
         var rezultat = {};
         if (typeof materijal === 'object' && materijal !== null) {
             for (var selektor in materijal) {
                 rezultat[selektor] = this.evoTiJsonIParsiraj(materijal[selektor], ziviPodaci);
             }
         } else {
             rezultat[defaultSelector] = this.evoTiJsonIParsiraj(materijal, ziviPodaci);
         }
         return rezultat;
     },

     async dajJsonItemplate(url, defaultSelector) {
         defaultSelector = defaultSelector || '#centralni-deo';
         var sirovina = await this.dajJson(url);
         var tplSirovina = sirovina[0];
         var podaci = sirovina[1];

         var nalogZaUgradnju = {};

         if (typeof tplSirovina === 'object' && tplSirovina !== null) {
             for (var selektor in tplSirovina) {
                 nalogZaUgradnju[selektor] = this.evoTiJsonIParsiraj(tplSirovina[selektor], podaci);
             }
         } else {
             nalogZaUgradnju[defaultSelector] = this.evoTiJsonIParsiraj(tplSirovina, podaci);
         }

         return {
             nalog: nalogZaUgradnju,
             dbData: podaci,
             jsFile: sirovina[2][0],
             jsOpt: sirovina[2][1],
             title: sirovina[3] || document.title
         };
     },

     // 🚀 UNUTRAŠNJI PARSER
     evoTiJsonIParsiraj: function(template, data) {
         if (!template) return '';
         var engine = new OSTemplate(template);
         engine.helpers = this.helpers;
         return engine.render(data);
     },

     helpers: {
         picture: function(jsonData, alt) {
             alt = alt || "";
             var base = window.SITE_ORG_URL || "";
             var d = (typeof jsonData === 'string') ? JSON.parse(jsonData) : jsonData;
             if (!d || !d.original) return '<img src="' + base + 'assets/site/images/no-image.webp" class="img-fluid">';
             var getP = function(key) { return d[key] ? base + d[key].path : null; };
             return ('<picture>' + (d.webp_large ? '<source srcset="' + getP('webp_large') + '" type="image/webp">' : '') + '<img src="' + getP('original') + '" alt="' + alt + '" class="img-fluid" loading="lazy"></picture>').replace(/>\s+</g, '><').trim();
         }
     }
 };

 // 🚀 POVEZIVANJE PROTOTIPA (Spreman za jQuery-stil ekspanzije)
 OS_Atomic.fn.init.prototype = OS_Atomic.fn;

 // Globalna instanca
 window.OS_Atomic = OS_Atomic();

/**
 * OSSystem v3.1 - Glavni orkestrator frontenda
 */
 // 🚀 GLAVNA FUNKCIJA (Inicijalizator po tvom unificiranom šablonu)
 var OSSystem = function(selector, context) {
     return new OSSystem.fn.init(selector, context);
 };

 // 🚀 PROTOTIP (Sva biznis logika i koordinacija radova na sistemu živi ovde)
 OSSystem.fn = OSSystem.prototype = {
     constructor: OSSystem,

     init: function(selector, context) {
         var self = this;
         this.selector = selector || null;
         this.context = context || document;
         this.siteUrl = window.SITE_ORG_URL || "";
         this.isNavigating = false;
         this.sekcije = {};

         // Folderi za podatke
         this.myJson = {};
         this.myJsonAndTemplate = {};

         // Inicijalno povezivanje klikova u letu (Event delegation preko tvog OS live sistema)
         if (window.OS) {
             OS().live('click', 'a', function(e, target) {
                 var url = target.href;
                 if (!url || !url.startsWith(self.siteUrl) || url.includes('#')) return;
                 e.preventDefault();
                 self.navigate(url);
             });
         }

         // Povezivanje tvog čistog HistoryManager-a za dugme Nazad/Napred
         if (window.HistoryManager) {
             window.HistoryManager.setChangeHandler(function(state) {
                 var url = (state && state.path) ? state.path : window.location.href;
                 self.navigate(url, false);
             });
         }

         return this;
     },
     /**
      * GLAVNA NAVIGACIJA: Koordinira AJAX, Banku i instalaciju resursa bez dupliranja mrežnog rada
      */
     navigate: async function(url, updateHistory) {
          if (typeof updateHistory === 'undefined') updateHistory = true;

          // 🚀 ŠTIT OD DUPLOG KLIKA: Ako sistem već učitava - stopiraj odmah!
          if (this.isNavigating) {
              console.log('[OS_System] Navigacija je već u toku. Ignorišem dupli klik.');
              return this;
          }

          // Formatiramo URL radi provere trenutne adrese u browseru
          let proveraUrl = String(url).trim();
          if (proveraUrl.endsWith('/index')) proveraUrl = proveraUrl.substring(0, proveraUrl.length - 5);
          if (proveraUrl.endsWith('/index.php')) proveraUrl = proveraUrl.substring(0, proveraUrl.length - 9);

          // Ako korisnik klikne na link strane na kojoj se već nalazi, prekidamo mrežni rad
          if (window.location.href.replace(/\/+$/, "") === proveraUrl.replace(/\/+$/, "")) {
              console.log('[OS_System] Korisnik je već na traženoj stranici. Prekidam navigaciju.');
              return this;
          }

          this.isNavigating = true;

          // 1. Čišćenje i stroga detekcija rute
          var cistaRuta = String(url).split('?')[0];

          // Dinamički izvlačimo zadnji segment iz SITE_ORG_URL (npr. "org" ili "template")
          var osnovaCista = window.SITE_ORG_URL.replace(/\/+$/, "");
          var segmenti = osnovaCista.split('/');
          var zadnjiSegment = segmenti[segmenti.length - 1] || "";

          // Bezbedno i hirurški sečemo koren bez obzira na varijacije kosih crta
          if (cistaRuta.startsWith(window.SITE_ORG_URL)) {
              cistaRuta = cistaRuta.substring(window.SITE_ORG_URL.length);
          } else if (cistaRuta.startsWith(osnovaCista)) {
              cistaRuta = cistaRuta.substring(osnovaCista.length);
          }

          cistaRuta = cistaRuta.replace(/^\/+|\/+$/g, '').trim();

          // Sačuvana verzija rute za tabelu poklapanja unutar rutera
          var ruterRuta = cistaRuta;

          if (cistaRuta === "" || (zadnjiSegment && cistaRuta === zadnjiSegment) || cistaRuta === "index.php") {
              cistaRuta = "index";
              ruterRuta = "index";
          }

          console.log(`[OS_System] Ruta: "${cistaRuta}" | URL: ${url}`);

        // 🚀 UNIVERZALNI SPA PRESRETAČ PAGINACIJE (Uništava hardkodovanje)
        // Proveravamo da li očišćena ruta u sebi sadrži paginacijski šablon
        var razdelnikPaginacije = '/' + (window.paginationstring || 'page') + '/';

        if (cistaRuta.includes(razdelnikPaginacije)) {
            var deloviPaginacije = cistaRuta.split(razdelnikPaginacije);

            var nazivModula = deloviPaginacije[0]; // Izvlači "obuca", "odeca", "patike"...
            var brojStranice = parseInt(deloviPaginacije[1]) || 1; // Izvlači broj 2, 3, 4...

            console.log(`%c[OS_System -> Delegacija] Detektovana paginacija za modul: "${nazivModula}", strana: ${brojStranice}`, "color: #a855f7; font-weight: bold;");

            // 🧠 ZAKON: Ako je trenutno podignut modul zadužen za tu stranicu, predajemo mu komandu!
            if (window.trenutnoAktivniModul && typeof window.trenutnoAktivniModul.onCalibrate === 'function') {

                // Zaustavljamo standardnu navigaciju, ne idemo na mrežu i ne aktiviramo Atomic štit
                this.isNavigating = false;

                // Pozivamo metodu unutar tvog CatalogModule i šaljemo mu čiste parametre!
                window.trenutnoAktivniModul.onCalibrate({
                    moduleName: nazivModula,
                    page: brojStranice,
                    fullUrl: url
                });

                return this; // Završavamo funkciju ovde, posao preuzima modul!
            }
        }

          // Formiramo bezbedan, pun ispravan URL za istoriju brauzera
          var ispravanPuniUrl = (cistaRuta === "index") ? window.SITE_ORG_URL : window.SITE_ORG_URL + cistaRuta;

          // 🎯 KONTRA LOGIKA ZA INDEX (SVEŽ AJAX): Ako idemo na naslovnu stranu, čistimo oba sefa!
          if (cistaRuta === "index") {
              if (typeof OS_TemplateStorage.obrisiIzSefa === 'function') {
                  OS_TemplateStorage.obrisiIzSefa("index");
              }
              if (window.OS_Bank && typeof window.OS_Bank.oslobodi === 'function') {
                  window.OS_Bank.oslobodi("index");
              }
          }

          // 2. Pametna blokada (Čitanje iz memorije - AKTIVNO SAMO ZA PODSTRANICE)
          if (cistaRuta !== "index" && OS_TemplateStorage.has(cistaRuta)) {
              var kesiraniPaket = OS_TemplateStorage.getCeoPaket(cistaRuta);
              if (kesiraniPaket) {
                  await this.izvrsiInstalaciju(kesiraniPaket, ispravanPuniUrl, updateHistory);

                  if (window.OS_Router && typeof window.OS_Router.kalibrisi === 'function') {
                      await window.OS_Router.kalibrisi(ruterRuta, kesiraniPaket.dbData);
                  }
              }
              this.isNavigating = false;
              return this;
          }

          // 3. Mreža (Poziv ka servis.php za prvu inicijalizaciju)
          if (window.OS.notify) window.OS.notify.wait('Učitavanje...');

          try {
              var sirovina = await window.OS_Atomic.nabaviSirovinu(cistaRuta);

              // Mrežni štit protiv pucanja i null objekata usled paralelnih klikova
              if (!sirovina) {
                  throw new Error("Mrežni odgovor je prazan ili nevalidan (sirovina is null).");
              }

              var strana = sirovina[4] || cistaRuta;
              var delovi = sirovina[0] || {};

              var noviPaket = {
                   template: sirovina[0],
                   dbData: sirovina[1],
                   jsModul: sirovina[2],
                   naslov: sirovina[3],
                   delovi: delovi,
                   strana: strana
              };

              // Smeštamo sveže podatke sa servera u skladište šablona
              OS_TemplateStorage.set(strana, noviPaket);
              if (strana !== cistaRuta) {
                  OS_TemplateStorage.set(cistaRuta, noviPaket);
              }

              // Instaliramo sveže dobijeni layout i podatke na ekran
              await this.izvrsiInstalaciju(noviPaket, ispravanPuniUrl, updateHistory);

              if (window.OS_Router && typeof window.OS_Router.kalibrisi === 'function') {
                await window.OS_Router.kalibrisi(ruterRuta, sirovina[1], sirovina[4]);
              }

          } catch (e) {
              console.error("[OS_System] SPA navigacija nije uspela, radim fallback reload:", e);
              window.location.href = ispravanPuniUrl;
          } finally {
              this.isNavigating = false;
              if (window.OS.notify) window.OS.notify.closeWait();
          }
          return this;
     },
     /**
      * HIRURŠKA INSTALACIJA STRANICE: Pametno rukovanje paginacijom i dinamičkim sekcijama
      */
      izvrsiInstalaciju: async function(paket, url, updateHistory) {
                if (paket && paket.error === true) {
                     console.error(`[OS_System] Server odbija zahtev: ${paket.poruka}`);
                     return this;
                }

                var tplDeo = paket.template || paket;
                var dataDeo = paket.dbData || paket;

                // Pretvaramo sirovine u nalog preko Atomica: { '#centralni-deo': '...' }
                var nalog = window.OS_Atomic.pripremiNalog(tplDeo, dataDeo);

                var ciljanaStrana = paket.strana || "index";

                // 🚀 PROVERA PAGINACIJE: Saznajemo od rutera da li je u pitanju samo promena strane unutar istog modula
                var isPagination = false;
                if (window.OS_Router && window.OS_Router.pagination === true) {
                     isPagination = true;
                }

                // 🚀 SMENA SEKCIJA: Izvršava se samo ako NIJE aktivna paginacija
                if (!isPagination && window.OS_Layouts && typeof window.OS_Layouts.dajSpecificanBlok === 'function') {
                     var noviKosturHtml = window.OS_Layouts.dajSpecificanBlok(ciljanaStrana, 'struktura');
                     var glavnaSekcija = document.getElementById('glavna');

                     if (glavnaSekcija && noviKosturHtml) {
                          var trenutniLayout = glavnaSekcija.getAttribute('data-aktivni-layout');

                          // Menjamo kostur ako prelazimo na drugi layout ILI ako se namerno vraćamo na index
                          if (trenutniLayout !== ciljanaStrana || ciljanaStrana === "index") {

                               // 🎯 DODATO: Ako je kostur isti, ne diraj ga (sprečava treperenje celog sajta)
                               if (glavnaSekcija.innerHTML !== noviKosturHtml) {
                                    glavnaSekcija.innerHTML = noviKosturHtml;
                               }

                               glavnaSekcija.setAttribute('data-aktivni-layout', ciljanaStrana);
                               console.log(`%c[OS_System -> LayoutManager] Podignut svež kostur za stranu: "${ciljanaStrana}"`, "color: #0284c7; font-weight: bold;");
                          }
                     }
                }

                // 🚀 KONAČNA POPRAVKA ZA PUNJENJE ZONA (HIRURŠKI RENDERING)
                for (var selektor in nalog) {
                     if (selektor && nalog[selektor]) {
                          var elementSekcije = document.querySelector(selektor);
                          if (elementSekcije) {

                               // Uzimamo HTML koji je stigao za tu zonu
                               var noviSadrzaj = nalog[selektor];

                               // Ako je u pitanju paginacija, menjamo isključivo zonu koja je stigla sa mreže
                               if (isPagination) {
                                    // Bez obzira na to da li je col-9 ili col-12, punimo unutrašnjost elementa!

                                    // 🎯 DODATO: Ako su proizvodi na ovoj stranici isti, ne osvežavaj (čuva fokus)
                                    if (elementSekcije.innerHTML !== noviSadrzaj) {
                                         elementSekcije.innerHTML = noviSadrzaj;
                                    }

                                    console.log(`%c[OS_System -> Paginacija] Hirurški osvežen i napunjen: ${selektor}`, "color: #28a745; font-weight: bold;");
                               } else {
                                    // Standardni render za regularnu promenu stranica

                                    // 🎯 DODATO: Ako se npr. #gornji deo ili baner nisu promenili, preskoči upisivanje
                                    if (elementSekcije.innerHTML !== noviSadrzaj) {
                                         elementSekcije.innerHTML = noviSadrzaj;
                                    }

                                    console.log(`[OS_System -> Render] Uspešno osvežen div: ${selektor}`);
                               }
                          } else {
                               console.warn(`[OS_System -> Render Warning] Selektor ${selektor} postoji u nalogu, ali nije pronađen na trenutnom ekranu!`);
                          }
                     }
                }

                // -------------------------------------------------------------
                // 🎯 UNIFICIRANI SPA SEO PRESRETAČ (Čita noviPaket.naslov objekat)
                // -------------------------------------------------------------
                var seoPaket = (paket && paket.naslov) ? paket.naslov : {};

                // 1. Dinamički menjamo Title taga
                var konacanNaslov = seoPaket.title || (typeof paket.naslov === 'string' ? paket.naslov : document.title);
                document.title = konacanNaslov;

                // 2. Dinamički menjamo Meta Description
                var metaDescElement = document.querySelector('meta[name="description"]');
                var konacanOpis = seoPaket.description || 'Najbolja online prodavnica obuće i odeće.';
                if (metaDescElement) {
                     metaDescElement.setAttribute('content', konacanOpis);
                } else {
                     var kreiraniMeta = document.createElement('meta');
                     kreiraniMeta.name = "description";
                     kreiraniMeta.content = konacanOpis;
                     document.head.appendChild(kreiraniMeta);
                }

                // 3. Dinamički menjamo Meta Robots (Index / Noindex štit)
                var metaRobotsElement = document.querySelector('meta[name="robots"]');
                var konacanRobots = seoPaket.robots || 'index, follow';
                if (metaRobotsElement) {
                     metaRobotsElement.setAttribute('content', konacanRobots);
                } else {
                     var kreiraniRobots = document.createElement('meta');
                     kreiraniRobots.name = "robots";
                     kreiraniRobots.content = konacanRobots;
                     document.head.appendChild(kreiraniRobots);
                }

                // 4. Dinamički menjamo Canonical Link
                var canonicalElement = document.querySelector('link[rel="canonical"]');
                if (canonicalElement) {
                     canonicalElement.setAttribute('href', url);
                } else {
                     var kreiraniCanonical = document.createElement('link');
                     kreiraniCanonical.rel = "canonical";
                     kreiraniCanonical.href = url;
                     document.head.appendChild(kreiraniCanonical);
                }

                // Istoriju ažuriramo prosleđivanjem celog seoPaket.title ili samog objekta u HistoryManager
                if (updateHistory && window.HistoryManager) {
                     window.HistoryManager.pushState(dataDeo, konacanNaslov, url);
                }

                // Ako je paginacija, ZABRANJUJEMO skok na vrh ekrana da korisnik ne izgubi fokus sa brojeva stranica
                if (!isPagination) {
                     window.scrollTo(0, 0);
                }

                // 🚀 KONAČNA AKTIVACIJA DINAMIČKOG MODULA ( CatalogModule )
                if (paket && paket.jsModul && paket.jsModul.className) {
                    var nazivKlase = paket.jsModul.className; // Čita npr. "CatalogModule"

                    // Tražimo klasu unutar našeg sigurnog registra modula
                    if (window.OS_Modules && window.OS_Modules[nazivKlase]) {

                        if (window.trenutnoAktivniModul && typeof window.trenutnoAktivniModul.destroy === 'function') {
                            window.trenutnoAktivniModul.destroy();
                        }

                        // Pravimo instancu direktno iz registra
                        window.trenutnoAktivniModul = new window.OS_Modules[nazivKlase]();
                        window.trenutniAktivniModul.init(paket.dbData);
                    }
                }

                return this;
           },




     /**
      * 🚀 HIRURŠKI KALIBRATOR DELOVA STRANICE (Za brzu paginaciju bez re-loada kontrolera)
      */
      promenideostrane: function(opt) {
          if (!opt || !opt.mape || !opt.podaci || !opt.strana) {
              console.warn("[OS_System] Nedovoljno podataka za univerzalnu funkciju promenideostrane.");
              return this;
          }

          var mape = opt.mape;           // Niz parova { div, json_deo }
          var kljucStrane = opt.strana;  // Dinamički ključ stranice (npr. "index")
          var params = opt.podaci;       // Svež JSON odgovor sa servera

          console.log("[OS_System] Pokrećem univerzalnu promenu delova za stranu: " + kljucStrane);

          for (var i = 0; i < mape.length; i++) {
              var mapa = mape[i];
              var selektor = mapa.div;           // npr. "#proizvodi"
              var kljucPodataka = mapa.json_deo; // npr. "proizvodi"

              // 🌟 TVOJ KONAČAN DODATAK: Dinamički čita šablon na osnovu prosleđene strane (opt.strana)
              var tpl = window.OS_TemplateStorage.get(kljucStrane, selektor.replace('#', ''));

              // Izvlačimo pod-deo podataka koji odgovara tom ključu
              var ziviPodaci = params.data ? params.data[kljucPodataka] : params[kljucPodataka];

              if (tpl && ziviPodaci) {
                  // Spajamo šablon sa podacima i hirurški ugrađujemo u DOM
                  var finalniHTML = window.OS_Atomic.evoTiJsonIParsiraj(tpl, ziviPodaci);
                  window.OS_Atomic.ugradi(selektor, finalniHTML);
                  console.log("[OS_System] Uspešno osvežen deo [" + selektor + "] za stranu [" + kljucStrane + "]");
              } else {
                  console.warn("[OS_System] Greška pri kalibraciji. Proveri šablon za [" + kljucStrane + "] ili ključ podataka [" + kljucPodataka + "].");
              }
          }
          return this;
      },

     /**
      * IZVRŠI RADOVE: Alternativni direktni izvršitelj radova iz gotovog naloga
      */
     izvrsiRadove: async function(m, url, push) {
         for (var selektor in m.nalog) {
             window.OS_Atomic.ugradi(selektor, m.nalog[selektor]);
         }

         if (push && window.HistoryManager) {
             window.HistoryManager.pushState({ path: url }, m.title, url);
         }
         document.title = m.title;

         // Kalibracija resursa preko rutera
         if (window.OS_Router && typeof window.OS_Router.kalibrisi === 'function') {
             await window.OS_Router.kalibrisi(url, m.dbData);
         }
         return this;
     },

     // Pomoćne metode za sirove zahteve Gazde
     dajJson: async function(url) {
         this.myJson = await window.OS_Atomic.dajJson(url);
         return this.myJson;
     },

     dajJsonItemplate: async function(url, selector) {
         this.myJsonAndTemplate = await window.OS_Atomic.dajJsonItemplate(url, selector);
         return this.myJsonAndTemplate;
     }
 };

 // 🚀 POVEZIVANJE PROTOTIPA (Omogućava ulančavanje i nesmetano širenje sistema)
 OSSystem.fn.init.prototype = OSSystem.fn;

 // Pravimo živu globalnu instancu sistema spremnu za rad
 window.OS_System = OSSystem();

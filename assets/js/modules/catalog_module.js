
class CatalogModule {

    constructor() {
        console.log("[CatalogModule] Modul instanciran u RAM memoriji.");
        // 🚀 LOKALNI SEF ZA PAGINACIJU: Pamti sirovine sa servera za svaku stranu ove kategorije
        this.kesPaginacije = {};
       this.izvrseneStranice = {};
        // 🚀 GLOBALNA DELEGACIJA ZA PAGINACIJU: Vezuje se samo jednom u RAM-u i sluša sve buduće klikove

    }

    /**
     * 🚀 INICIJALIZACIJA KATALOGA ( catalog_module.js )
     */
    init(podaciIzBaze) {
        console.log("%c[CatalogModule] Catalog Engine Pokrenut sa podacima:", "color: #0284c7; font-weight: bold;", podaciIzBaze);

        if (!podaciIzBaze || typeof podaciIzBaze !== 'object') {
            return;
        }

        this.artikli = [];
        if (podaciIzBaze['#centralni-deo'] && podaciIzBaze['#centralni-deo'].products) {
            this.artikli = podaciIzBaze['#centralni-deo'].products;
        }

        console.log(`%c[CatalogModule] Uspešno usisano ${this.artikli.length} artikala u lokalnu memoriju.`, "color: #10b981; font-weight: bold;");

        // Čuvamo inicijalne parametre rute da bismo znali koji je modul aktivan (npr. "obuca/ostalo")
        this.trenutniParamsRute = {
            moduleName: window.OS_Router ? window.OS_Router.zadnjaAktivnaBaza : 'index'
        };

        // Dinamičko vezivanje rute za paginaciju
        if (window.OS_Router && typeof window.OS_Router.add === 'function') {
            window.OS_Router.add('page', {
                updateName: (noviParametri) => {
                    console.log(`%c[CatalogModule -> Presretač] Paginacija na stranu: ${noviParametri.page}`, "color: #28a745; font-weight: bold;");
                    this.onCalibrate(noviParametri);
                }
            });
        }

        this.veziOsluskivace();
    }

    /**
     * 🛠️ GLAVNA METODA ZA EVENTE: Vezuje filtere, sortiranje, brendove...
     */
    veziOsluskivace() {
        console.log("[CatalogModule] Aktiviram opšte osluškivače (filteri, sortiranje)...");
    }

    /**
     * 🧠 PAMETNA LIVE PAGINACIJA: Koristi tvoj live sistem delegacije.
     * Hirurški čisti URL od starih /page/X oznaka pre slanja ruteru i HistoryManager-u!
     */

    /**
     * 🌟 MAESTRALNI UPRAVLJAČ: Pokreće se na klik bilo kog broja stranice
     * @param {Object} params - Sadrži { moduleName: "obuca/ostalo", page: 4, fullUrl: "..." }
     */
    async onCalibrate(params) {
        // 🚀 FIX: Zaključavamo "this" u promenljivu "self" kako je asinhroni tok ne bi uništio!
        var self = this;
        self.trenutnaStrana = params.page;

        // 🎯 SEO CRVENO DUGME: Ako je strana 1, prekini sve SPA procese i uradi hard redirect
        if (self.trenutnaStrana == 1 || self.trenutnaStrana === '1' || !self.trenutnaStrana) {
            console.log("%c[CatalogModule] Detektovana strana 1! Prekidam SPA i radim hard redirect...", "color: #dc3545; font-weight: bold;");
            let bazaSajta = window.SITE_ORG_URL.replace(/\/+$/, "");
            let nazivModula = params.moduleName || "";
            let relativnaPutanja = (nazivModula.toLowerCase() === 'index' || nazivModula === '') ? "" : '/' + nazivModula.replace(/^\/+/, "");
            let konacniUrl = bazaSajta + relativnaPutanja + window.location.search;
            window.location.href = konacniUrl;
            return;
        }

        // 🚀 HIRURŠKOUTVRĐIVANJE TRENUTNE AKTIVNE SEKCIJE IZ URL-A PREMA PHP-U
        // Izvlačimo koren sajta (npr. "/novshop/template/org/")
        var urlObjBaze = new URL(window.SITE_ORG_URL);
        var korenPutanje = urlObjBaze.pathname;

        // Uzimamo trenutnu putanju iz browsera (npr. "/novshop/template/org/obuca/ostalo/page/3")
        var trenutniProzorPutanja = window.location.pathname;

        // Otsecamo koren sajta sa početka da dobijemo čistu SPA rutu ("obuca/ostalo/page/3")
        if (trenutniProzorPutanja.startsWith(korenPutanje)) {
            trenutniProzorPutanja = trenutniProzorPutanja.substring(korenPutanje.length);
        }

        // Čistimo kose crte i hirurški odsecamo stari "/page/X" ako postoji u URL-u
        var stabilnaSekcija = trenutniProzorPutanja.replace(/^\/+|\/+$/g, '').trim();
        if (stabilnaSekcija.includes('/page/')) {
            stabilnaSekcija = stabilnaSekcija.split('/page/')[0]; // Dobijamo garantovano čisto "obuca/ostalo"
        }

        // Ako je iz nekog razloga prazno, koristimo prosleđeni parametar kao fallback
        if (!stabilnaSekcija) {
            stabilnaSekcija = params.moduleName || 'index';
        }

        // 🧠 PROVERA LOKALNOG KEŠA: Koristi stabilnu sekciju kao ključ za proveru stranice u RAM-u
        if (self.kesPaginacije && self.kesPaginacije[self.trenutnaStrana]) {
            console.log(`%c[CatalogModule -> Keš] Strana ${self.trenutnaStrana} nađena u RAM-u. Instant render (0 poziva ka PHP)!`, "color: #a855f7; font-weight: bold;");
            var sirovinaIzKesa = self.kesPaginacije[self.trenutnaStrana];
            self._izvrsiLokalniRender(sirovinaIzKesa, params, stabilnaSekcija);
            return;
        }

        if (window.OS && window.OS.notify && typeof window.OS.notify.wait === 'function') {
            window.OS.notify.wait('Učitavanje nove stranice...');
        }

        // 🧠 TVOJ ULTRA-ČISTI ŠTIT: Ako je strana definisana u nizu (nije undefined), samo stani i izađi!
      if (self.izvrseneStranice[self.trenutnaStrana] !== undefined) {
          console.log(`%c[Štit Paginacije] Strana ${self.trenutnaStrana} je već u nizu. Blokiram dupli PHP poziv!`, "color: #a855f7; font-weight: bold;");
          return; // 🛑 Momentalni prekid, AJAX se uopšte ne okida!
      }

        try {
            var urlServisa = window.SITE_ORG_URL.replace(/\/+$/, "") + '/servis.php';

            console.log(`%c[CatalogModule -> Mreža] Šaljem JEDAN čist AJAX ka PHP za sekciju: "${stabilnaSekcija}", strana: ${self.trenutnaStrana}`, "color: #0284c7; font-weight: bold;");
            self.izvrseneStranice[self.trenutnaStrana] =true;
            var zahtev = window.OS.ajax({
                url: urlServisa,
                method: 'POST',
                dataType: 'json',
                data: {
                    akcija: 'page',
                    strana: self.trenutnaStrana,
                    modul: stabilnaSekcija // 🎯 ŠALJEMO STOPROCENTNO DOBRU SEKCIJU U PHP (npr. "obuca/ostalo")
                }
            });

            await zahtev.done((sirovina) => {
                if (!sirovina) return;

                // Smeštamo u lokalni keš pod brojem stranice
                if (!self.kesPaginacije) self.kesPaginacije = {};
                self.kesPaginacije[self.trenutnaStrana] = sirovina;

                // Pokrećemo render i prosleđujemo ispravljenu sekciju
                self._izvrsiLokalniRender(sirovina, params, stabilnaSekcija);
            });

            await zahtev.fail((error) => {
                console.error("[CatalogModule] Greška pri mrežnom učitavanju stranice:", error);
            });

        } catch (e) {
            console.error("[CatalogModule] Paginacija nije uspela:", e);
        } finally {
            if (window.OS && window.OS.notify && typeof window.OS.notify.closeWait === 'function') {
                window.OS.notify.closeWait();
            }
        }
    }

    /**
     * ⚡ INTERNA METODA ZA RENDER
     * Potpuno očišćena od [object Object] greške i kalibrisana za lokalni SEO!
     */
    _izvrsiLokalniRender(sirovina, params, stabilnaSekcija) {
        var self = this;

        var sablonPaketa = sirovina[0] || {};
        var podaciPaketa = sirovina[1] || {};

        var podaciCentralnogDela = podaciPaketa['#centralni-deo'] || {};
        self.artikli = podaciCentralnogDela.items || [];

        // 1. AUTOMATIZOVANI RENDER SVAKOG PRISTIGLOG DIVA
        for (var selektor in sablonPaketa) {
            if (sablonPaketa.hasOwnProperty(selektor) && sablonPaketa[selektor] !== '') {
                var trenutniSablon = sablonPaketa[selektor];
                var trenutniPodaci = podaciPaketa[selektor] || {};
                var targetDiv = document.querySelector(selektor);

                if (targetDiv) {
                    targetDiv.innerHTML = '';
                    if (selektor === '#centralni-deo') {
                        window.$OS(trenutniSablon).appendTo(selektor, {
                            naslov: trenutniPodaci.naslov || 'Katalog Obuće',
                            items: self.artikli
                        });
                    } else {
                        window.$OS(trenutniSablon).appendTo(selektor, trenutniPodaci);
                    }
                    console.log(`[CatalogModule -> Hirurg] Osvežena dostupna zona: ${selektor}`);
                }
            }
        }

        if (typeof self.veziOsluskivace === 'function') {
            self.veziOsluskivace();
        }

        // 2. 🎯 KORREKCIJA ZA ISTORIJU I LOKALNI SEO (Hirurški izvlačimo podatke iz indeksa)
        if (window.HistoryManager) {
            var bazaSajtaCista = window.SITE_ORG_URL.replace(/\/+$/, "");
            var tacanPrelepiUrl = bazaSajtaCista + '/' + stabilnaSekcija + '/page/' + self.trenutnaStrana;

            // Izvlačimo čist SEO objekat sa indeksa 3
            var seoObjekat = sirovina[3] || {};

            // 🚀 REŠENJE: Uzimamo isključivo .title string, čime sprečavamo [object Object] grešku
            var konacanNaslovCist = (seoObjekat && seoObjekat.title) ? seoObjekat.title : document.title;

            // 🚀 LOKALNI SEO ŠTIT: Osvežavamo i Meta Description direktno iz lokalne memorije/keša
            var metaDescElement = document.querySelector('meta[name="description"]');
            if (metaDescElement && seoObjekat.description) {
                metaDescElement.setAttribute('content', seoObjekat.description);
            }

            // 🚀 LOKALNI SEO ŠTIT: Osvežavamo i Meta Robots (index/noindex) direktno iz keša
            var metaRobotsElement = document.querySelector('meta[name="robots"]');
            if (metaRobotsElement && seoObjekat.robots) {
                metaRobotsElement.setAttribute('content', seoObjekat.robots);
            }

            // Ažuriramo browser istoriju sa čistim tekstualnim naslovom i podacima sa indeksa 1
            window.HistoryManager.pushState(sirovina[1], konacanNaslovCist, tacanPrelepiUrl);

            // Menjamo naslov u gornjem tabu browsera
            document.title = konacanNaslovCist;

            console.log(`[CatalogModule -> SEO] Lokalni render uspešno osvežio SEO podatke za stranu: ${self.trenutnaStrana}`);
        }
    }




    /**
     * ✂️ UNIŠTAVANJE MODULA
     */
    destroy() {
        console.log("[CatalogModule] Gasim modul obuće i čistim resurse.");
        this.kesPaginacije = {};
        if (window.OS_Router && window.OS_Router.routes && window.OS_Router.routes['page']) {
            delete window.OS_Router.routes['page'];
        }
    }
}

window.CatalogModule = CatalogModule;

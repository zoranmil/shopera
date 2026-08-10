class CatalogController {

    init(params) {
        console.log("%c[CatalogController] Katalog učitan prvi put. Inicijalizujem modul.", "color: #0284c7; font-weight: bold;");

        // Prvi put učitavamo: Nalažemo sistemu da proveri i podigne ispravan kostur sekcija
        this.renderujStranicu(params, false);
    }

    // 🌟 RUTIRANJE OKIDA SAMO OVU FUNKCIJU KADA SE DESI PAGINACIJA!
    onCalibrate(noviParams) {
        console.log(`%c[CatalogController -> Paginacija] Stigla je stranica: ${noviParams.page}`, "color: #28a745; font-weight: bold;");

        // Paginacija aktivna: Prosleđujemo true kako bismo zamrzli raspored sekcija i osvežili samo centar
        this.renderujStranicu(noviParams, true);
    }

    /**
     * GLAVNI UPRAVLJAČ: Uzima kosture iz LayoutManagera i nalaže Atomiku izvršenje u DOM-u
     */
    renderujStranicu(params, isPagination) {
        // 1. Ako je u pitanju prva inicijalizacija, moramo podići adekvatan kostur sekcija
        if (!isPagination && window.OS_Layouts && typeof window.OS_Layouts.dajSpecificanBlok === 'function') {

            // Tražimo od LayoutManager-a dvodimenzionalni šablon za obuću ('layout-pun-ekran' ili slično)
            var zahtevaniKosturHtml = window.OS_Layouts.dajSpecificanBlok("obuca", "struktura");
            var glavnaSekcija = document.getElementById('glavna');

            if (glavnaSekcija && zahtevaniKosturHtml) {
                // Ako trenutni kostur na ekranu nije za obuću, Atomik ga ruši i podiže novi
                if (glavnaSekcija.getAttribute('data-aktivni-layout') !== "obuca") {

                    // 🚀 NAREĐENJE ATOMIKU: Smeni kompletan raspored sekcija na ekranu!
                    window.OS_Atomic.smeniKosturIliSekciju("#glavna", zahtevaniKosturHtml);
                    glavnaSekcija.setAttribute('data-aktivni-layout', "obuca");

                    console.log("[CatalogController] Atomik je uspešno postavio novi kostur sekcija.");
                }
            }
        }

        // 2. Pripremamo čist nalog za ugradnju preko Atomica: { '#centralni-deo': '...html sa artiklima...' }
        // params.templates sadrži indeks [0] sa servera, a params.data indeks [1] iz baze
        var nalogZaUgradnju = window.OS_Atomic.pripremiNalog(params.templates, params.data);

        // 3. 🚀 GLAVNO NAREĐENJE ATOMIKU: Izvrši hiruršku ugradnju podataka u podignute sekcije!
        if (window.OS_Atomic && typeof window.OS_Atomic.izvrsiUgradnju === 'function') {

            // Ako je aktivna paginacija, prosleđujemo i signal kontrolera
            window.OS_Atomic.izvrsiUgradnju(nalogZaUgradnju, isPagination);

            console.log("[CatalogController] Nalog predat Atomiku. Render završen.");
        } else {
            // Fallback ako tvoj Atomic još nema funkciju izvrsiUgradnju, punimo ručno kroz petlju:
            for (var selektor in nalogZaUgradnju) {
                if (nalogZaUgradnju[selektor]) {
                    var div = document.querySelector(selektor);
                    if (div) div.innerHTML = nalogZaUgradnju[selektor];
                }
            }
        }
    }

    destroy() {
        console.log("%c[CatalogController] Katalog se gasi. Čistim resurse i odjavljujem osluškivače.", "color: #dc3545;");

        // Ovde brišemo specifične event listenere (npr. filtere ili scroll) da ne bi gušili RAM memoriju browsera
        var glavnaSekcija = document.getElementById('glavna');
        if (glavnaSekcija) {
            glavnaSekcija.removeAttribute('data-aktivni-layout');
        }
    }
}

window.CatalogController = CatalogController;
// =========================================================================
//  🚀 SAMOREGISTRACIJA MODULA NAKON DINAMIČKOG SPUŠTANJA U MEMORIJU
// =========================================================================
if (window.OS_Router && typeof window.OS_Router.add === 'function') {
  
  // 1. Pravimo trajnu instancu kontrolera u memoriji
  window.trenutniKatalogKontroler = new window.CatalogController();

  // 2. Retroaktivno registrujemo rutu u ruteru tako da ruter od sada pa nadalje zna za nju!
  window.OS_Router.add('obuca', {
      init: function(parametri) {
          window.trenutniKatalogKontroler.init(parametri);
      },
      updateName: function(noviParametri) {
          window.trenutniKatalogKontroler.onCalibrate(noviParametri);
      }
  });

  console.log("%c[Module Loader] catalog_engine.js uspešno učitan u RAM. Ruta 'obuca' je registrovana.", "color: #a855f7; font-weight: bold;");

  // 3. 🚀 INSTANT OKIDANJE: Pošto je ruter već prošao kalibraciju, ručno pokrećemo init
  // sa parametrima koje je ruter privremeno sačuvao na vrhu!
  if (window.OS_Router.poslednjiTekuciParametri) {
      var tekuciParametri = window.OS_Router.poslednjiTekuciParametri;

      // Pokrećemo prvu inicijalizaciju i render artikala obuće odmah!
      window.trenutniKatalogKontroler.init({
          page: window.OS_Router.currentPage || 1,
          lastPage: (tekuciParametri.dbData && tekuciParametri.dbData.lastPage) ? tekuciParametri.dbData.lastPage : 1,
          templates: tekuciParametri.template,
          data: tekuciParametri.dbData,
          preventClear: false
      });
  }
}

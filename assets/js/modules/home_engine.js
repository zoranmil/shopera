/**
 * OpenShop - HomeEngine v1.0
 * Lokacija: assets/js/modules/home_engine.js
 */


class HomeEngine {

    constructor() {
        console.log("[HomeEngine] Modul instanciran u RAM memoriji.");
    }

    /**
     * OKIDA SE SAMO PRVI PUT (Inicijalno punjenje stranice)
     */
    init(params) {
        // 🎯 SEČA U KORENU: Ako je u URL-u ostalo /page/1 ili /index, odmah radimo hard redirect na čist sajt!
        if (window.location.pathname.endsWith('/page/1') || window.location.pathname.endsWith('/index')) {
          ///  console.log("%c[HomeEngine -> Štit] Detektovan višak u URL-u na početnoj! Radim trenutni hard redirect...", "color: #dc3545; font-weight: bold;");

            // Sklapamo čist koren sajta i zadržavamo query string parametre (?promocija=leto) ako ih ima
            let konacniUrl = window.SITE_ORG_URL.replace(/\/+$/, "") + '/' + window.location.search;

            window.location.href = konacniUrl;
            return; // Momentalno prekidamo podizanje modula jer stranica ionako odlazi na reload
        }

      //  console.log("[HomeEngine -> Init] Naslovna strana uspešno podignuta na čistom URL-u.", params);

        // Pokrećemo vašu spremnu funkciju za korpu iz dokumenta pri startu
        if (typeof window.calculate === 'function') {
            window.calculate(0);
        }

        // Pokretanje glavnog slajdera
        this.pokreniGlavniSlajder();
    }
  updateName(params) {

    }
    /**
     * ✂️ ČIŠĆENJE: Okida se automatski kada ruter izbaci ovaj modul iz DOM-a
     */
     destroy() {
         console.log("[HomeEngine] Gasim modul, čistim resurse i zaustavljam aktivne procese.");

         // 🚀 HIRURGIJA: Ako si sačuvao instancu aktivnog slajdera, ovde je gasiš
         if (this.glavniSlajderInstanca && typeof this.glavniSlajderInstanca.destroy === 'function') {
             this.glavniSlajderInstanca.destroy();
         }

         // Oslobodi memoriju od instance, ali NE diraj window.OS_Modules rečnik!
         this.glavniSlajderInstanca = null;
     }

    pokreniGlavniSlajder() {
      if (window.OS_Router && typeof window.OS_Router._loadCSS === 'function') {
         window.OS_Router._loadCSS("openshop.slider","openshop-slider");
      }
      if (window.OS_Router && typeof window.OS_Router._loadScript === 'function') {
         window.OS_Router._loadScript("openshop.slider","openshop-slider-js",false);
      }
        // Logika za pokretanje vašeg baner slajdera (npr. Slick, Swiper ili čist JS)
    }
}

// Izbacujemo klasu na globalni window nivo da bi je OSRouter video
window.HomeEngine = HomeEngine;

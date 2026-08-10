// 1. Čistimo memorijske sefove na startu da bismo osigurali sveže podatke sa mreže
if (window.OS_TemplateStorage && typeof window.OS_TemplateStorage.obrisiIzSefa === 'function') {
    window.OS_TemplateStorage.obrisiIzSefa(page_Current);
}
if (window.OS_Bank && typeof window.OS_Bank.oslobodi === 'function') {
    window.OS_Bank.oslobodi(page_Current);
}
// 2. FORMIRAMO DIREKTAN POZIV KA SERVISU:
// Šaljemo čiste POST parametre, tačno govoreći Gazdi (Service) da želimo naslovnu stranu!
// 1. Definišemo glavnu asinhronu funkciju za podizanje sistema
async function initMe() {
try {
var urlServisa = window.SITE_ORG_URL.replace(/\/+$/, "") + '/servis.php';

var zahtev = window.OS.ajax({
    url: urlServisa,
    method: 'POST',
    dataType: 'json',
    data: {
        url: page_Current
    }
});

// Kada server vrati sirovine (indeks 0 šabloni, indeks 1 podaci), predajemo ih direktno u izvrsiInstalaciju!
await zahtev.done(async function(sirovina) {
    if (!sirovina) return;
    console.log("[OpenShop -> Boot] Sirovine uspešno stigle sa servisa. Pokrećem instalaciju divova...");

    var spakovaniPaket = {
        template: sirovina[0],
        dbData: sirovina[1],
        jsModul: sirovina[2],
        naslov: sirovina[3] || 'Dobrodošli u OpenShop',
        strana: page_Current
    };

    // 🎯 GAZDA INSTALACIJE: Bezuslovno i hirurški popunjava #gornji, #centralni-deo i #desni-baner!
    if (window.OS_System && typeof window.OS_System.izvrsiInstalaciju === 'function') {
        await window.OS_System.izvrsiInstalaciju(spakovaniPaket, window.location.href, false);
    }

    // Obaveštavamo klijentski ruter o trenutno aktivnoj bazi
    if (window.OS_Router) {
        window.OS_Router.zadnjaAktivnaBaza = page_Current;
        window.OS_Router.currentPage = 1;

        var nazivKlase = spakovaniPaket.jsModul.className; // Čita "CatalogModule"

        if (!window[nazivKlase]) {
            await window.OS_Router._loadScript(spakovaniPaket.jsModul.fileName, spakovaniPaket.jsModul.className);
            // Čim _loadScript završi rad, klasa je garantovano u memoriji i bezbedno pravimo instancu!
            if (window[nazivKlase]) {
                window.trenutnoAktivniModul = new window[nazivKlase]();
                window.trenutnoAktivniModul.init(spakovaniPaket.dbData);
                console.log(`%c[OS_System -> Loader] Modul "${nazivKlase}" uspešno podignut iz fajla: ${spakovaniPaket.jsModul.fileName}.js`, "color: #10b981; font-weight: bold;");
            } else {
                console.error(`[OS_System -> Fatal] Skripta je učitana preko _loadScript, ali klasa "${nazivKlase}" ne postoji unutar tog fajla!`);
            }
        }
    }
});

await zahtev.fail(function(error) {
    console.error("[OpenShop -> Boot] Greška pri startnom mrežnom učitavanju:", error);
});

} catch (e) {
console.error("[OpenShop -> Boot] Kritična greška tokom pokretanja indexa:", e);
}
}
OS(function() {

// [Ovde ti stoji prvi OS().live za obične linkove]
// ...

// 🚀 GLOBALNI SPA PRESRETAČ PAGINACIJE (Sluša sve sekcije na sajtu i nikada ne duplira PHP pozive)
OS().live('click', '.pagination-render-zona a, .pagination-render-zona button', function(e, link) {
e.preventDefault();
e.stopImmediatePropagation(); // 🛡️ Hirurški sečemo bilo kakvo dupliranje eventa u browseru

var ciljanaStrana = link.getAttribute('data-page') || link.innerText.trim();
if (!ciljanaStrana || isNaN(ciljanaStrana)) return;

// 1. Čitamo trenutnu putanju direktno iz browsera (npr. "/novshop/template/org/obuca/ostalo/page/3")
var korenPutanje = new URL(window.SITE_ORG_URL).pathname;
var trenutnaPutanja = window.location.pathname;

// 2. Odsecamo koren sajta sa početka da dobijemo čistu SPA rutu
if (trenutnaPutanja.startsWith(korenPutanje)) {
    trenutnaPutanja = trenutnaPutanja.substring(korenPutanje.length);
}

// 3. ✂️ HIRURŠKI ŠTIT: Čistimo i odsecamo stari "/page/X" ako postoji u URL-u
var stabilnaSekcija = trenutnaPutanja.replace(/^\/+|\/+$/g, '').trim();
if (stabilnaSekcija.includes('/page/')) {
    stabilnaSekcija = stabilnaSekcija.split('/page/')[0]; // Uzimamo isključivo čisto "obuca/ostalo"
}

// Fallback ako je iz nekog razloga prazno
if (!stabilnaSekcija) {
    stabilnaSekcija = window.OS_Router ? window.OS_Router.zadnjaAktivnaBaza : 'index';
}

// 4. Formiramo 100% ispravan, linearan URL bez dupliranja i gubljenja podkategorija
var bazaSajtaCista = window.SITE_ORG_URL.replace(/\/+$/, "");
var sklopljenaPutanja = bazaSajtaCista + '/' + stabilnaSekcija + '/page/' + ciljanaStrana;

var noviParams = {
    moduleName: stabilnaSekcija,
    page: parseInt(ciljanaStrana),
    fullUrl: sklopljenaPutanja
};

// 5. Pokrećemo onCalibrate u trenutno aktivnom modulu
if (window.trenutnoAktivniModul && typeof window.trenutnoAktivniModul.onCalibrate === 'function') {
    window.trenutnoAktivniModul.onCalibrate(noviParams);
} else {
    window.OS_System.navigate(sklopljenaPutanja);
}
});

// Pokretanje asinhrone inicijalizacije prve stranice
initMe();
});

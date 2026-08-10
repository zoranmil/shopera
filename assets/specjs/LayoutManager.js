/**
 * OpenShop Framework - Prošireni Core Layout Manager v2.0
 * Podržava deljenje bazičnih layout kostura na neograničen broj stranica/ruta.
 */
class LayoutManager {

    constructor() {
        // 1. DIMENZIJA: Čisti bazični kosturi koje dizajneri naprave (npr. 'tri-kolone', 'pun-ekran', 'login')
        this._bazniKosturi = {};

        // 2. DIMENZIJA: Registar koji mapira stranicu/rutu na njen bazični kostur
        this._mapaStranica = {};

        // Glavni sef u RAM memoriji (Zadržavamo radi kompatibilnosti sa metodom dajTemplateZaStranu)
        this._sefLayouta = {};

        this.inicijalizujSef();
    }

    /**
     * Skenira DOM pri startu i usisava inicijalne layout-e iz taga #glavna
     */
    inicijalizujSef() {
        const glavnaSekcija = document.getElementById('glavna');
        if (!glavnaSekcija) return;

        const podSekcije = glavnaSekcija.querySelectorAll('section[data-strana]');

        podSekcije.forEach(sekcija => {
            const imeStrane = sekcija.getAttribute('data-strana').toLowerCase().trim();
            const imeBloka = sekcija.getAttribute('data-name') || 'default';
            const htmlSadrzaj = sekcija.innerHTML;

            // Automatski registrujemo i kao bazni kostur i kao direktnu stranu
            this.registrujKostur(imeStrane, imeBloka, htmlSadrzaj);
            this.mapirajStranuNaKostur(imeStrane, imeStrane);
        });
    }

    /**
     * 🚀 DODATO: Registruje čist bazični layout (1. dimenzija)
     */
    registrujKostur(imeLayouta, imeBloka, htmlSadrzaj) {
        const cistoIme = imeLayouta.toLowerCase().trim();
        if (!this._bazniKosturi[cistoIme]) {
            this._bazniKosturi[cistoIme] = {};
        }
        this._bazniKosturi[cistoIme][imeBloka] = htmlSadrzaj;

        // Sinhronizujemo i stari sef radi unazadne kompatibilnosti
        if (!this._sefLayouta[cistoIme]) this._sefLayouta[cistoIme] = {};
        this._sefLayouta[cistoIme][imeBloka] = htmlSadrzaj;
    }

    /**
     * 🚀 DODATO: Povezuje konkretnu stranicu/rutu sa bazičnim layoutom (2. dimenzija)
     */
    mapirajStranuNaKostur(imeStrane, imeLayouta) {
        const cistaStrana = imeStrane.toLowerCase().trim();
        const cistLayout = imeLayouta.toLowerCase().trim();
        this._mapaStranica[cistaStrana] = cistLayout;
    }

    /**
     * 🚀 DODATO: Masovno mapiranje više stranica na isti layout odjednom
     */
    mapirajViseStranica(nizStranica, imeLayouta) {
        if (!Array.isArray(nizStranica)) return;
        nizStranica.forEach(strana => {
            this.mapirajStranuNaKostur(strana, imeLayouta);
        });
    }

    /**
     * 🎯 PAMETNO IZDVAJANJE: Preuzima blok na osnovu dvodimenzionalnog mapiranja.
     * Ako Atomik/Ruter traži "obuca", menadžer pogleda mapu, vidi da "obuca" koristi layout "pun-ekran"
     * i izbacuje HTML za "pun-ekran" – spolja sve ostaje isto!
     */
    dajSpecificanBlok(imeStrane, imeBloka) {
        if (!imeStrane) return '';
        const cistaStrana = imeStrane.toLowerCase().trim();
        const cistBlok = imeBloka || 'default';

        // 1. Proveravamo da li je ova konkretna stranica mapirana na neki bazični layout
        const ciljaniLayout = this._mapaStranica[cistaStrana] || cistaStrana;

        // 2. Izvlačimo HTML strukturu iz bazičnih kostura
        if (this._bazniKosturi[ciljaniLayout] && this._bazniKosturi[ciljaniLayout][cistBlok]) {
            return this._bazniKosturi[ciljaniLayout][cistBlok];
        }

        // Fallback na stari sef ako podaci nisu u novom dvodimenzionalnom nizu
        if (this._sefLayouta[cistaStrana] && this._sefLayouta[cistaStrana][cistBlok]) {
            return this._sefLayouta[cistaStrana][cistBlok];
        }

        console.warn(`[LayoutManager] Struktura za stranu "${cistaStrana}" (Layout: "${ciljaniLayout}") ne postoji.`);
        return '';
    }

    /**
     * Zadržano radi kompatibilnosti sa ostatkom sistema
     */
    dajTemplateZaStranu(imeStrane) {
        if (!imeStrane) return null;
        const cistaStrana = imeStrane.toLowerCase().trim();
        const ciljaniLayout = this._mapaStranica[cistaStrana] || cistaStrana;
        return this._bazniKosturi[ciljaniLayout] || this._sefLayouta[cistaStrana] || null;
    }

    /**
     * Ručno punjenje iz index.php (automatski preusmerava u bazične kosture)
     */
    napuni(imeStrane, paketSablon) {
        if (!imeStrane || !paketSablon || typeof paketSablon !== 'object') return;
        const cistoIme = imeStrane.toLowerCase().trim();

        for (let selektor in paketSablon) {
            if (paketSablon.hasOwnProperty(selektor)) {
                this.registrujKostur(cistoIme, selektor, paketSablon[selektor]);
            }
        }
    }


    dajSpecificanBlok(imeStrane, imeBloka) {
    if (!imeStrane) return '';
    let cistaStrana = imeStrane.toLowerCase().trim();
    const cistBlok = imeBloka || 'default';

    // 🚀 DODATO ZA PAGINACIJU: Ako ruta u sebi sadrži paginaciju (npr. "obuca/page/1")
    // Izolujemo samo koren rute ("obuca") jer paginacija deli isti kostur sekcija!
    if (cistaStrana.includes('/page/')) {
        cistaStrana = cistaStrana.split('/page/')[0];
    } else if (cistaStrana.startsWith('page/')) {
        // Ako je link u formatu samo "page/1", podrazumevamo da koristi layout početne strane
        cistaStrana = 'index';
    }

    // Proveravamo dvodimenzionalnu mapu
    const ciljaniLayout = this._mapaStranica[cistaStrana] || cistaStrana;

    if (this._bazniKosturi[ciljaniLayout] && this._bazniKosturi[ciljaniLayout][cistBlok]) {
        return this._bazniKosturi[ciljaniLayout][cistBlok];
    }

    if (this._sefLayouta[cistaStrana] && this._sefLayouta[cistaStrana][cistBlok]) {
        return this._sefLayouta[cistaStrana][cistBlok];
    }

    console.warn(`[LayoutManager] Struktura za stranu "${cistaStrana}" ne postoji.`);
    return '';
}

}

window.OS_Layouts = new LayoutManager();

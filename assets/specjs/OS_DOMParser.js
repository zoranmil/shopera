/**
 * OpenShop - OS_DOMParser v1.0
 * Lokacija: assets/js/core/os_dom_parser.js
 * Svrha: Hirurški DOM Diffing bez teškog Virtual DOM-a.
 */
class OS_DOMParser {
    constructor() {
        this.parser = new DOMParser();
    }

    /**
     * Glavna metoda koja pokreće osvežavanje elementa na stranici.
     * @param {HTMLElement|string} targetElement - Živi element u DOM-u (ili njegov ID) koji menjamo.
     * @param {string} noviHtmlString - Sirovi novi HTML koji je stigao sa servera/šablona.
     */
    morph(targetElement, noviHtmlString) {
        const elUživo = typeof targetElement === 'string' ? document.getElementById(targetElement) : targetElement;
        if (!elUživo) {
            console.error("[OS_DOMParser] Target element nije pronađen u DOM-u.");
            return;
        }

        // 1. Pretvaramo string u privremeni dokument u memoriji
        const privremeniDokument = this.parser.parseFromString(noviHtmlString, 'text/html');
        // Uzimamo ekvivalentni element iz memorije (pretpostavljamo istu strukturu ili prvi element body-ja)
        const elNovi = privremeniDokument.body.firstElementChild;

        if (!elNovi) {
            console.error("[OS_DOMParser] Novi HTML string ne sadrži ispravan korenski element.");
            return;
        }

        // 2. Pokrećemo rekurzivni diffing proces od korena naviše
        this._diffNodes(elUživo, elNovi);
    }

    /**
     * Rekurzivno poredi stari (živi) i novi element i vrši precizne izmene
     */
    _diffNodes(stariNode, noviNode) {
        // Čuvamo trenutni fokus korisnika da ga ne bismo prekinuli u kucanju
        const aktivanElement = document.activeElement;
        const daLiJeFokusiran = stariNode === aktivanElement;

        // SLUČAJ 1: Različit tip čvora (npr. promenio se iz DIV u SPAN) -> Menjamo ga celog
        if (stariNode.nodeName !== noviNode.nodeName) {
            stariNode.parentNode.replaceChild(noviNode.cloneNode(true), stariNode);
            return;
        }

        // SLUČAJ 2: U pitanju je čist tekstualni čvor -> Menjamo samo tekst ako se razlikuje
        if (stariNode.nodeType === Node.TEXT_NODE) {
            if (stariNode.nodeValue !== noviNode.nodeValue) {
                stariNode.nodeValue = noviNode.nodeValue;
            }
            return;
        }

        // SLUČAJ 3: Element čvor -> Sinhronizujemo njegove atribute i klase
        if (stariNode.nodeType === Node.ELEMENT_NODE) {
            this._diffAttributes(stariNode, noviNode);
        }

        // SLUČAJ 4: Sinhronizacija dece (Child Nodes) - Srce diffing algoritma
        const staraDeca = Array.from(stariNode.childNodes);
        const novaDeca = Array.from(noviNode.childNodes);

        const maxDužina = Math.max(staraDeca.length, novaDeca.length);

        for (let i = 0; i < maxDužina; i++) {
            const staroDete = staraDeca[i];
            const novoDete = novaDeca[i];

            // Pod-slučaj A: Staro dete više ne postoji u novom HTML-u -> Brišemo ga iz DOM-a
            if (staroDete && !novoDete) {
                stariNode.removeChild(staroDete);
                continue;
            }

            // Pod-slučaj B: Novo dete se pojavilo, a starog nema -> Ubacujemo ga direktno
            if (!staroDete && novoDete) {
                stariNode.appendChild(novoDete.cloneNode(true));
                continue;
            }

            // Pod-slučaj C: Oba deteta postoje -> Idemo rekurzivno dublje u stablo
            if (staroDete && novoDete) {
                this._diffNodes(staroDete, novoDete);
            }
        }

        // ŠTIT ZA INPUT POLJA: Ako je korisnik kucao u ovo polje, vraćamo mu fokus nazad
        if (daLiJeFokusiran && typeof stariNode.focus === 'function') {
            stariNode.focus();
        }
    }

    /**
     * Poredi i ažurira klase, ID-jeve, data-atribute i vrednosti inputa
     */
    _diffAttributes(stariEl, noviEl) {
        // 1. Dodaj ili ažuriraj atribute koji postoje u novom elementu
        for (const attr of noviEl.attributes) {
            if (stariEl.getAttribute(attr.name) !== attr.value) {
                stariEl.setAttribute(attr.name, attr.value);
            }
        }

        // 2. Obriši atribute iz starog elementa koji više ne postoje u novom
        for (const attr of Array.from(stariEl.attributes)) {
            if (!noviEl.hasAttribute(attr.name)) {
                stariEl.removeAttribute(attr.name);
            }
        }

        // 3. SPECIJALAN ŠTIT ZA INPUT/TEXTAREA POLJA: Atribut 'value' se u DOM-u prati odvojeno
        if (stariEl.nodeName === 'INPUT' || stariEl.nodeName === 'TEXTAREA') {
            if (stariEl.value !== noviEl.value) {
                stariEl.value = noviEl.value;
            }
        }

        // Specijalan štit za checkbox i radio dugmiće
        if (stariEl.nodeName === 'INPUT' && stariEl.type === 'checkbox' || stariEl.type === 'radio') {
            if (stariEl.checked !== noviEl.checked) {
                stariEl.checked = noviEl.checked;
            }
        }
    }
}

// Izbacujemo na globalni nivo
window.OS_DOMParser = new OS_DOMParser();

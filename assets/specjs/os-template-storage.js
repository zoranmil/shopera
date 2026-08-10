/**
 * OpenShop - TemplateStorage v1.1
 * Lokacija: assets/js/core/template_storage.js
 */
class TemplateStorage {
    constructor() {
        this.baza = {};
        this._sefLayouta = {};
        this.parser = new DOMParser(); // 🚀 Ugrađen parser direktno u skladište
        this.inicijalizujSkladište();
    }

    /**
     * Skenira tvoj <main id="glavna"> i pamti unutrašnji HTML divova
     */
    inicijalizujSkladište() {
        const glavnaSekcija = document.getElementById('glavna');
        if (!glavnaSekcija) return;

        const aktivniDivovi = glavnaSekcija.querySelectorAll('div[data-strana]');

        aktivniDivovi.forEach(div => {
            const imeStrane = div.getAttribute('data-strana').toLowerCase().trim();
            const idDivSaTarabom = '#' + div.id;

            if (!this._sefLayouta[imeStrane]) {
                this._sefLayouta[imeStrane] = {};
            }

            this._sefLayouta[imeStrane][idDivSaTarabom] = div.innerHTML;
        });

        console.log(`%c[TemplateStorage] Uspešno usisane sekcije za:`, "color: #10b981; font-weight: bold;", Object.keys(this._sefLayouta));
    }

    /**
     * 🎯 PUNJENJE I INSTALACIJA KROZ OS_SYSTEM:
     * Sada radi HIRURŠKO osvežavanje ekrana bez brisanja i treperenja!
     */
    puniZid(imeStrane, prispeliTemplates, prispeliDbData) {
        const cistoIme = imeStrane.toLowerCase().trim();

        for (let selektor in prispeliTemplates) {
            let metaElement = document.querySelector(selektor);

            if (metaElement) {
                let rawTemplate = prispeliTemplates[selektor];
                let rawData = prispeliDbData[selektor] || {};

                // Generišemo finalni HTML preko tvog OS engine-a
                let finalniHtml = window.OS_Atomic.pripremiNalog(rawTemplate, rawData);

                // 🚀 HIRURGIJA: Umesto metaElement.innerHTML = "", poredimo i menjamo samo razlike!
                const privremeniDoc = this.parser.parseFromString(`<div>${finalniHtml}</div>`, 'text/html');
                const noviElement = privremeniDoc.body.firstElementChild;

                if (noviElement) {
                    this._diffNodes(metaElement, noviElement);
                }

                console.log(`[TemplateStorage -> Morph Render] Hirurški osvežen div: ${selektor} za stranu [${cistoIme}]`);
            }
        }
    }

    /**
     * ✂️ SRCE DIFFING ALGORITMA: Poredi živi DOM sa novim i menja samo delove koji se razlikuju
     */
    _diffNodes(stariNode, noviNode) {
        const aktivanElement = document.activeElement;
        const daLiJeFokusiran = stariNode === aktivanElement;

        // 1. Različit tag (npr. prešlo iz DIV u SECTION) -> Menjaj ceo element
        if (stariNode.nodeName !== noviNode.nodeName) {
            stariNode.parentNode.replaceChild(noviNode.cloneNode(true), stariNode);
            return;
        }

        // 2. Čist tekstualni čvor -> Promeni samo tekst
        if (stariNode.nodeType === Node.TEXT_NODE) {
            if (stariNode.nodeValue !== noviNode.nodeValue) {
                stariNode.nodeValue = noviNode.nodeValue;
            }
            return;
        }

        // 3. Sinhronizacija atributa i klasa za elemente
        if (stariNode.nodeType === Node.ELEMENT_NODE) {
            this._diffAttributes(stariNode, noviNode);
        }

        // 4. Sinhronizacija dece (Child Nodes)
        const staraDeca = Array.from(stariNode.childNodes);
        const novaDeca = Array.from(noviNode.childNodes);
        const maxDužina = Math.max(staraDeca.length, novaDeca.length);

        for (let i = 0; i < maxDužina; i++) {
            const staroDete = staraDeca[i];
            const novoDete = novaDeca[i];

            if (staroDete && !novoDete) {
                stariNode.removeChild(staroDete);
                continue;
            }

            if (!staroDete && novoDete) {
                stariNode.appendChild(novoDete.cloneNode(true));
                continue;
            }

            if (staroDete && novoDete) {
                this._diffNodes(staroDete, novoDete);
            }
        }

        // Vraćamo fokus korisniku ako je kucao u input unutar ovog čvora
        if (daLiJeFokusiran && typeof stariNode.focus === 'function') {
            stariNode.focus();
        }
    }

    /**
     * Poredi i ažurira klase, atribute i stanja input polja
     */
    _diffAttributes(stariEl, noviEl) {
        // Dodaj ili ažuriraj nove/izmenjene atribute
        for (const attr of noviEl.attributes) {
            if (stariEl.getAttribute(attr.name) !== attr.value) {
                stariEl.setAttribute(attr.name, attr.value);
            }
        }

        // Obriši atribute kojih više nema
        for (const attr of Array.from(stariEl.attributes)) {
            if (!noviEl.hasAttribute(attr.name)) {
                stariEl.removeAttribute(attr.name);
            }
        }

        // Štit za kucanje u INPUT i TEXTAREA
        if (stariEl.nodeName === 'INPUT' || stariEl.nodeName === 'TEXTAREA') {
            if (stariEl.value !== noviEl.value) {
                stariEl.value = noviEl.value;
            }
        }

        // Štit za Checkbox i Radio selekcije
        if (stariEl.nodeName === 'INPUT' && (stariEl.type === 'checkbox' || stariEl.type === 'radio')) {
            if (stariEl.checked !== noviEl.checked) {
                stariEl.checked = noviEl.checked;
            }
        }
    }

    /**
     * Ručno puni skladište gotovim šablonima iz index.php
     */
    napuni(imeStrane, paketSablon) {
        if (!imeStrane || !paketSablon || typeof paketSablon !== 'object') return;

        const cistoIme = imeStrane.toLowerCase().trim();

        if (!this._sefLayouta[cistoIme]) {
            this._sefLayouta[cistoIme] = {};
        }

        for (let selektor in paketSablon) {
            if (paketSablon.hasOwnProperty(selektor)) {
                this._sefLayouta[cistoIme][selektor] = paketSablon[selektor];
            }
        }
        console.log(`%c[TemplateStorage -> Sef] Uspešno ručno napunjeni i kalibrisani šabloni za stranu: "${cistoIme}"`, "color: #10b981; font-weight: bold;");
    }

    has(strana) {
        return strana in this.baza;
    }

    getCeoPaket(strana) {
        return this.baza[strana] || null;
    }

    set(strana, paket) {
        if (!strana || !paket) return false;
        if (this.has(strana)) return false;

        var delovi = paket.delovi || {};
        var trenutnaAktivnaZona = document.querySelector('[data-strana]:not([data-strana="any"])');
        var roditeljskiKontejner = trenutnaAktivnaZona ? trenutnaAktivnaZona.parentNode : document.body;

        for (var selektor in delovi) {
            var cistId = selektor.replace('#', '').trim();
            var elementPostoji = document.getElementById(cistId);

            if (elementPostoji) {
                if (elementPostoji.getAttribute("data-strana") !== "any") {
                    elementPostoji.setAttribute("data-strana", strana);
                }
            } else {
                var noviDiv = document.createElement("div");
                noviDiv.id = cistId;
                noviDiv.setAttribute("data-strana", strana);

                if (roditeljskiKontejner) {
                    roditeljskiKontejner.appendChild(noviDiv);
                    console.log(`[TemplateStorage] Dinamički dodat novi kontejner: #${cistId} za stranu: ${strana}`);
                }
            }
        }

        this.baza[strana] = paket;
        console.log(`[Banka] Strana "${strana}" je trajno kalibrisana i sačuvana u memoriji.`);
        return true;
    }

    get(strana, deo) {
        if (this.baza[strana]) {
            return this.baza[strana][deo];
        }
        return undefined;
    }

    obrisiIzSefa(strana) {
        const cistoIme = strana.toLowerCase().trim();
        if (this.baza[cistoIme]) delete this.baza[cistoIme];
        if (this._sefLayouta[cistoIme]) delete this._sefLayouta[cistoIme];
        console.log(`%c[TemplateStorage] Sef oslobođen za stranu: "${cistoIme}". Spreman za novi AJAX!`, "color: #ff9900; font-weight: bold;");
    }
}

// Globalna instanca skladišta i podizanje na window nivo
let OS_TemplateStorage = new TemplateStorage();
window.OS_TemplateStorage = OS_TemplateStorage;

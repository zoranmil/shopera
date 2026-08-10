// Integrisana EventBank v1.1 skripta - Potpuno usklađena sa svežim AJAX zahtevima
const OS_EventBank = {
    trezori: {},
    _porukaPrikazana: {},

    // Pametna normalizacija koja koristi definisanu osnovu (window.SITE_ORG_URL)
    _normalize(url) {
        if (!url) return "";

        let osnova = window.SITE_ORG_URL || "";
        if (osnova && !osnova.endsWith("/")) {
            osnova += "/";
        }

        try {
            const u = osnova ? new URL(url, osnova) : new URL(url);

            if (osnova && u.href.startsWith(new URL(osnova).href)) {
                const osnovaHref = new URL(osnova).href;
                let relativnaPutanja = u.href.substring(osnovaHref.length).replace(/\/+$/, "");
                return relativnaPutanja || "index";
            }

            const putanja = u.pathname.replace(/\/+$/, "");
            return u.host.toLowerCase() + putanja;

        } catch (e) {
            let cist = url.replace(/^https?:\/\//i, "").replace(/^\/\//, "").replace(/\/+$/, "");
            if (osnova) {
                let cistOsnova = osnova.replace(/^https?:\/\//i, "").replace(/^\/\//, "").replace(/\/+$/, "");
                if (cist.startsWith(cistOsnova)) {
                    cist = cist.substring(cistOsnova.length).replace(/^\/+/, "");
                }
            }
            return cist || "index";
        }
    },

    // 🚀 NOVA METODA: Omogućava sistemu da izbaci "index" iz sefa i naloži novi AJAX poziv!
    oslobodi(url) {
        const kljuc = this._normalize(url);
        if (this.trezori[kljuc]) {
            delete this.trezori[kljuc];
        }
        if (this._porukaPrikazana[kljuc]) {
            delete this._porukaPrikazana[kljuc];
        }
        console.log(`%c[Banka] Sef je ispražnjen za ključ: "${kljuc}". Dozvoljen svež mrežni rad.`, "color: #ff9900; font-weight: bold;");
    },

    imaLi(url) {
        const kljuc = this._normalize(url);
        return !!this.trezori[kljuc];
    },

    deponuj(url, paket) {
        const kljuc = this._normalize(url);
        if (this.trezori[kljuc]) {
            if (!this._porukaPrikazana[kljuc]) {
                console.log(`%c[Banka] Nacrt za "${kljuc}" već postoji u sefu.`, "color: #10b981; font-weight: bold;");
                this._porukaPrikazana[kljuc] = true;
            }
            return;
        } else {
            var tplPaketa = (paket && paket) ? paket : null;
            if (!tplPaketa) {
                console.warn(`[Banka] Upozorenje: Paket za ${kljuc} nema validan template nivo!`);
            }
            this.trezori[kljuc] = paket;
            console.log(`%c[Banka] Nacrt za "${kljuc}" je uspešno kalibrisan i obezbeđen u sefu.`, "color: #10b981; font-weight: bold;");
        }
    },

    podigni(url) {
        const kljuc = this._normalize(url);
        return this.trezori[kljuc] || null;
    }
};
window.OS_Bank = OS_EventBank;

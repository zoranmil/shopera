class HistoryManager {
    constructor() {
        this.baza = {};

        window.addEventListener('popstate', (event) => {
            // Ako browser ima sačuvano stanje, koristimo njegov URL
            if (event.state && event.state.path) {
                this.loadState(event.state);
            } else {
                // Ako se vraćamo na samu početnu tačku, čistimo koren
                let osnova = window.SITE_ORG_URL || window.location.origin;
                this.loadState({
                    path: osnova,
                    naslov: document.title,
                    podaci: null
                });
            }
        });
    }

    pushState(stateData, naslov, url) {
        if (!url) return;

        // 🚀 HIRURŠKO ČIŠĆENJE: Brišemo "index", "index.php" i prateće kose crte
        let ispravanUrl = String(url).trim();

        if (ispravanUrl.endsWith('/index')) {
            ispravanUrl = ispravanUrl.substring(0, ispravanUrl.length - 5);
        } else if (ispravanUrl.endsWith('/index.php')) {
            ispravanUrl = ispravanUrl.substring(0, ispravanUrl.length - 9);
        }

        // Obezbeđujemo da koren uvek ima dosledan format
        if (ispravanUrl === window.SITE_ORG_URL.replace(/\/+$/, "")) {
            ispravanUrl = window.SITE_ORG_URL;
        }

        // 🚀 PAMETNA BLOKADA DUPLIKATA: Ne dozvoljavamo browseru da gomila
        // identičan URL uzastopno u istoriji (čuva back/forward dugme)
        if (window.location.href === ispravanUrl && window.history.state && window.history.state.path === ispravanUrl) {
            console.log('[HistoryManager] Adresa je već aktivna. Preskačem pushState.');
            return;
        }

        const stateObj = {
            path: ispravanUrl,
            podaci: stateData,
            naslov: naslov
        };

        this.baza[ispravanUrl] = stateObj;

        // Ažuriramo browser istoriju
        window.history.pushState(stateObj, naslov, ispravanUrl);
        console.log('[HistoryManager] URL uspešno ažuriran na:', ispravanUrl);
    }

    loadState(state) {
        console.log('[HistoryManager] Učitavam stanje:', state);
        if (this.onChange && state && state.path) {
            // Šaljemo signal sistemu da pokrene SPA navigaciju za taj URL
            // false označava da NE treba ponovo raditi pushState u istoriju (jer se već vraćamo)
            this.onChange(state.path);
        }
    }

    setChangeHandler(callback) {
        this.onChange = callback;
    }
}

window.HistoryManager = new HistoryManager();

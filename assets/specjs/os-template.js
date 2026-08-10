var OSTemplate = function(selector, context) {
    return new OSTemplate.fn.init(selector, context);
};

OSTemplate.fn = OSTemplate.prototype = {
    constructor: OSTemplate,

    // Inicijalizacija: hvata HTML šablona iz DOM-a ili prihvata sirov HTML string
    init: function(selector, context) {
        if (!selector) return this;

        if (typeof selector === 'string') {
            if (selector.trim().startsWith('<')) {
                this.template = selector;
            } else {
                const ctx = context || document;
                const elem = ctx.querySelector(selector);
                this.template = elem ? elem.innerHTML : '';
            }
        }
        return this;
    },

    // Registar helpera smešten direktno u prototip (lak za proširivanje spolja)
    helpers: {
        picture: (img) => {
            // Ako je podatak greškom ostao string, bezbedno ga pretvaramo u objekat
            if (typeof img === 'string') {
                try { img = JSON.parse(img); } catch(e) { img = null; }
            }
            if (!img || !img.original || !img.original.path) {
                return '<img src="assets/img/default.jpg" class="img-fluid" alt="Nema slike">';
            }
            return `<img src="${img.original.path}" class="img-fluid" alt="Slika proizvoda">`;
        },
        price: (val) => new Intl.NumberFormat('sr-RS').format(val) + " RSD"
    },

    // Kompletan OSTemplate parser prepakovan kao metoda prototipa
    render: function(data) {
        if (!this.template) return '';
        let res = this.template;
        const self = this; // Bezbedan kontekst za helpere unutar regex funkcija

        // 1. Loops: [[#each lista]] ... [[/each]]
        res = res.replace(/\[\[#each (\w+)\]\]([\s\S]*?)\[\[\/each\]\]/g, (m, key, content) => {
            return (data[key] || []).map(item => OSTemplate(content).render(item)).join('');
        });

        // 2. Conditionals: [[#if kljuc]]
        res = res.replace(/\[\[#if (\w+)\]\]([\s\S]*?)\[\[\/if\]\]/g, (m, key, content) => {
            return data[key] ? OSTemplate(content).render(data) : '';
        });

        // 3. Helpers: [[@picture images_json]]
        res = res.replace(/\[\[@(\w+)\s+(.*?)\]\]/g, (m, hName, arg) => {
            return self.helpers[hName] ? self.helpers[hName](data[arg]) : m;
        });

        // 4. Variables: [[kljuc]] i ugnježdeni objekti preko .reduce()
        res = res.replace(/\[\[(.*?)\]\]/g, (m, key) => {
            const val = key.trim().split('.').reduce((o, i) => (o ? o[i] : null), data);
            return val !== null && val !== undefined ? val : '';
        });

        return res;
    },

    // Metoda koja ugrađuje živ (izrenderovan) HTML direktno u željeni element na stranici
    appendTo: function(target, data) {
        const element = typeof target === 'string' ? document.querySelector(target) : target;
        if (element) {
            element.innerHTML = this.render(data);
        }
        return this; // Omogućava dalje ulančavanje metoda
    }
};

// Povezivanje init prototipa sa glavnim prototipom
OSTemplate.fn.init.prototype = OSTemplate.fn;
OSTemplate.registerHelper = function(name, callback) {
    OSTemplate.fn.helpers[name] = callback;
};
// Globalna registracija
window.OSTemplate = window.$OS = OSTemplate;

// 1. Helper za značke / badge (Npr. Akcija, Novo, Rasprodaja)
$OS.registerHelper('badge', (status) => {
    if (!status) return '';
    const klase = { 'akcija': 'bg-danger', 'novo': 'bg-success', 'rasprodaja': 'bg-warning text-dark' };
    const klasa = klase[status.toLowerCase()] || 'bg-secondary';
    return `<span class="badge ${klasa} position-absolute top-0 start-0 m-3 text-uppercase">${status}</span>`;
});

// 2. Helper za skraćivanje dugačkog teksta (Npr. kratak opis proizvoda)
$OS.registerHelper('truncate', (text) => {
    if (!text) return '';
    return text.length > 60 ? text.substring(0, 57) + '...' : text;
});

// 3. Helper za prikaz zvezdica na osnovu ocene (Od 1 do 5)
$OS.registerHelper('stars', (rating) => {
    let starsHtml = '<div class="text-warning">';
    const r = Math.round(rating || 0);
    for (let i = 1; i <= 5; i++) {
        starsHtml += i <= r ? '&#9733;' : '&#9734;'; // Pune i prazne zvezdice
    }
    return starsHtml + '</div>';
});

// 4. Helper za proveru stanja na lageru (Dostupnost)
$OS.registerHelper('lager', (kolicina) => {
    if (kolicina > 0) {
        return '<span class="text-success small"><i class="bi bi-check-circle"></i> Na stanju</span>';
    }
    return '<span class="text-danger small"><i class="bi bi-x-circle"></i> Rasprodato</span>';
});
$OS.registerHelper('popust', (proizvod) => {
    // Proveravamo da li uopšte postoji popust/stara cena i da li je veća od trenutne
    if (!proizvod || !proizvod.stara_cena || proizvod.stara_cena <= proizvod.price) {
        return '';
    }

    // Računamo procenat uštede
    const procenat = Math.round(((proizvod.stara_cena - producto.price) / proizvod.stara_cena) * 100);
    const formatiranaStaraCena = new Intl.NumberFormat('sr-RS').format(proizvod.stara_cena) + " RSD";

    return `
        <div class="d-flex align-items-center gap-2 mb-1">
            <span class="text-muted text-decoration-line-through small">${formatiranaStaraCena}</span>
            <span class="badge bg-danger bg-opacity-10 text-danger rounded-pill small">-${procenat}%</span>
        </div>
    `;
});
$OS.registerHelper('slug', (name) => {
    if (!name) return '#';
    return name.toString().toLowerCase().trim()
        .replace(/\s+/g, '-')           // Menja razmake crticama
        .replace(/č/g, 'c').replace(/ć/g, 'c')
        .replace(/š/g, 's').replace(/ž/g, 'z').replace(/đ/g, 'dj')
        .replace(/[^\w\-]+/g, '')       // Uklanja sve specijalne karaktere osim reči i crtica
        .replace(/\-\-+/g, '-');        // Spaja duple crtice u jednu
});




$OS.registerHelper('countdown', (istekDatuma) => { // <-- Popravljeno ovde (uklonjen razmak)
    if (!istekDatuma) return '';

    // Generišemo jedinstven ID za ovaj tajmer na stranici
    const jedinstveniId = 'timer-' + Math.random().toString(36).substr(2, 9);

    // Pokrećemo JS tajmer odmah nakon što se element pojavi u DOM-u
    setTimeout(() => {
        const cilj = new Date(istekDatuma).getTime();
        const prikaz = document.getElementById(jedinstveniId);
        if (!prikaz) return;

        const interval = setInterval(() => {
            const sada = new Date().getTime();
            const razlika = cilj - sada;

            if (razlika < 0) {
                prikaz.innerHTML = "Akcija je istekla!";
                clearInterval(interval);
                return;
            }

            // Računanje dana, sati, minuta i sekundi
            const dani = Math.floor(razlika / (1000 * 60 * 60 * 24));
            const sati = Math.floor((razlika % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minuti = Math.floor((razlika % (1000 * 60 * 60)) / (1000 * 60));
            const sekunde = Math.floor((razlika % (1000 * 60)) / 1000);

            // Prikaz dana ako akcija traje duže od 24h
            const daniTekst = dani > 0 ? `${dani}d ` : '';
            prikaz.innerHTML = `Ističe za: <strong>${daniTekst}${sati}h ${minuti}m ${sekunde}s</strong>`;
        }, 1000);
    }, 50);

    return `<div id="${jedinstveniId}" class="text-danger small mb-2">Učitavanje tajmera...</div>`;
});

$OS.registerHelper('dostava', (cena) => {
    const LIMIT_BESPLATNE = 5000;
    if (cena >= LIMIT_BESPLATNE) {
        return '<span class="badge bg-info text-dark small"><i class="bi bi-truck"></i> Besplatna dostava</span>';
    }
    // Opciono: Možete vratiti koliko još fali do besplatne dostave
    const fali = LIMIT_BESPLATNE - cena;
    return `<span class="text-muted super-small">Dostava: +350 RSD (Dodaj još ${fali} RSD za besplatnu)</span>`;
});
$OS.registerHelper('formatCena', (cena, valuta, kurs) => {
    let finalnaCena = cena;
    let oznaka = 'RSD';

    if (valuta && valuta !== 'RSD' && kurs) {
        finalnaCena = cena / parseFloat(kurs);
        oznaka = valuta;
    }

    return new Intl.NumberFormat('sr-RS', {
        style: 'currency',
        currency: oznaka,
        maximumFractionDigits: 2
    }).format(finalnaCena);
});
$OS.registerHelper('fomoZalihe', (kolicina) => {
    const k = parseInt(kolicina || 0);
    if (k === 0) {
        return '<span class="badge bg-secondary">Trenutno neraspoloživo</span>';
    }
    if (k <= 5) {
        return `
            <div class="alert alert-danger d-flex align-items-center py-2 px-3 my-2 rounded border-0 animate__animated animate__pulse animate__infinite" style="font-size: 0.85rem;">
                <span class="spinner-grow spinner-grow-sm text-danger me-2" role="status"></span>
                <strong>Požuri! Ostalo je još samo ${k} komada na lageru!</strong>
            </div>
        `;
    }
    return '<span class="text-muted small"><i class="bi bi-shield-check text-success"></i> Dovoljno na stanju</span>';
});
$OS.registerHelper('kalkulatorRata', (cena) => {
    const MAX_RATA = 12; // Maksimalan broj rata bez kamate
    if (!cena || cena < 3000) return ''; // Ne prikazuj za jeftine proizvode

    const iznosRate = Math.round(cena / MAX_RATA);
    const formatiranaRata = new Intl.NumberFormat('sr-RS').format(iznosRate);

    return `
        <div class="mt-2 p-2 bg-light rounded text-center" style="border: 1px dashed #dee2e6;">
            <span class="text-dark small">Kupi na odloženo: već od <strong>${formatiranaRata} RSD</strong> / mesečno</span>
            <br><small class="text-muted super-small">bez kamate na do ${MAX_RATA} rata</small>
        </div>
    `;
});
$OS.registerHelper('galerijaSlajder', (imgJson) => {
    // Ako je podatak ostao string, bezbedno ga pretvaramo u objekat
    if (typeof imgJson === 'string') {
        try { imgJson = JSON.parse(imgJson); } catch(e) { imgJson = null; }
    }

    // Provera da li imamo niz sa dodatnim slikama (npr. img_json.gallery = ['putanja1', 'putanja2'])
    if (!imgJson || !imgJson.gallery || !Array.isArray(imgJson.gallery) || imgJson.gallery.length === 0) {
        // Fallback na glavnu sliku ako galerija ne postoji
        const glavna = imgJson?.original?.path || 'assets/img/default.jpg';
        return `<img src="${glavna}" class="img-fluid d-block mx-auto rounded" alt="Proizvod">`;
    }

    const jedinstveniId = 'carousel-' + Math.random().toString(36).substr(2, 9);

    // Generisanje indikatora i slajdova
    let indikatoriHtml = '';
    let slajdoviHtml = '';

    imgJson.gallery.forEach((slikaUrl, indeks) => {
        const aktivnaKlasa = indeks === 0 ? 'active' : '';
        const ariaAktivno = indeks === 0 ? 'true' : 'false';

        indikatoriHtml += `<button type="button" data-bs-target="#${jedinstveniId}" data-bs-slide-to="${indeks}" class="${aktivnaKlasa}" aria-current="${ariaAktivno}"></button>`;
        slajdoviHtml += `
            <div class="carousel-item ${aktivnaKlasa}">
                <img src="${slikaUrl}" class="d-block w-100 rounded" style="max-height: 400px; object-fit: contain;" alt="Slika ${indeks + 1}">
            </div>
        `;
    });

    return `
        <div id="${jedinstveniId}" class="carousel slide carousel-dark shadow-sm bg-white rounded" data-bs-ride="carousel">
            <div class="carousel-indicators">${indikatoriHtml}</div>
            <div class="carousel-inner">${slajdoviHtml}</div>
            <button class="carousel-control-prev" type="button" data-bs-target="#${jedinstveniId}" data-bs-slide="prev">
                <span class="carousel-control-prev-icon" aria-hidden="true"></span>
            </button>
            <button class="carousel-control-next" type="button" data-bs-target="#${jedinstveniId}" data-bs-slide="next">
                <span class="carousel-control-next-icon" aria-hidden="true"></span>
            </button>
        </div>
    `;
});

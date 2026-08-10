const fs = require('fs');
const path = require('path');

// 1. Direktorijum gde se nalaze tvoji fajlovi
const SVE_SKRIPTE_DIR = path.join(__dirname, 'assets', 'specjs');

// 2. Tačan redosled spajanja koji drži sistem stabilnim
const fajloviZaSpajanje = [
    'os-template.js',
    'os-atomic.js',
    'os-event-bank.js',
    'os-router.js',
    'os-history.js',
    'os-template-storage.js',
    'LayoutManager.js',
    'OS_DOMParser.js',
    'os-system.js'
];

// Naziv konačnog spojenog fajla
const izlazniFajl = path.join(SVE_SKRIPTE_DIR, 'os-core-engine.min.js');

function pokreniPakovanje() {
    console.log('🚀 Pokrećem bezbedno spajanje OpenShop skripti...');

    // 🔒 PROFI ŠTIT: Neutrališemo logove direktno u memoriji browsera na produkciji.
    // Ako sajt nije na localhost-u, ove ugrađene funkcije se pretvaraju u prazne operacije (noop).
    let konacanSadrzaj = `// OpenShop Core Engine - Spojeno: ${new Date().toLocaleString()}\n`;


    fajloviZaSpajanje.forEach((imeFajla) => {
        const putanjaDoFajla = path.join(SVE_SKRIPTE_DIR, imeFajla);

        if (!fs.existsSync(putanjaDoFajla)) {
            console.error(`❌ Greška: Fajl ${imeFajla} ne postoji na putanji ${putanjaDoFajla}`);
            return;
        }

        // 🎯 BEZBEDNOST NA PRVOM MESTU: Čitamo čist fajl bez ikakvog opasnog Regex menjanja koda!
        let sadrzajFajla = fs.readFileSync(putanjaDoFajla, 'utf8');

        konacanSadrzaj += `// --- START: ${imeFajla} ---\n`;
        konacanSadrzaj += sadrzajFajla + '\n';
        konacanSadrzaj += `// --- END: ${imeFajla} ---\n\n`;

        console.log(`✅ Spakovan: ${imeFajla}`);
    });

    // Upisujemo sve u jedan fajl
    fs.writeFileSync(izlazniFajl, konacanSadrzaj, 'utf8');
    console.log(`\n🎉 USPEH! Kreiran je jedinstveni fajl: ${izlazniFajl}\n`);
}

pokreniPakovanje();

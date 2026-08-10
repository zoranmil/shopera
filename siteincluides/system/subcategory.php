<?php
/**
 * OpenShop Framework - Podkategorije Modul
 * Fajl: system/subcategory.php
 */

class SubCategory
{
    // Unutrašnje skladište za gotov odgovor
    private array $odgovor = [];

    /**
     * Konstruktor klase za podkategorije (npr. obuca/ostalo)
     */
    public function __construct(int $page, array $params, ?array $ostali_delovi = null)
    {
        // Pošto ruter šalje $urlLower, elementi su već spremni i bezbedni
        $glavnaKategorija = htmlspecialchars(ucfirst($params[0] ?? 'katalog'));
        $podKategorija    = htmlspecialchars(ucfirst($params[1] ?? 'ostalo'));

        $rutaUrl = strtolower($glavnaKategorija . '/' . $podKategorija);

        // 1. Šabloni su uvek kompletni i stabilni
        $sirovi_tpl = [
            '#gornji' => '<div class="banner bg-warning text-dark p-2 mb-3 rounded text-center">Dobrodošli u podkategoriju: <b>' . $glavnaKategorija . ' &raquo; ' . $podKategorija . '</b></div>',

            '#centralni-deo' => '
                <div class="p-4 bg-white rounded shadow-sm">
                    <h1 class="h3 mb-4">[[naslov]]</h1>
                    <p class="text-muted small">Trenutno gledate testni asortiman za podkategoriju.</p>
                    <hr>
                    <div class="row">
                        [[#each items]]
                        <div class="col-md-6 mb-3">
                            <div class="card p-3 border-warning shadow-sm h-100">
                                <h5>[[ime]]</h5>
                                <p class="text-muted small mb-0">Kategorija: [[grupa]]</p>
                            </div>
                        </div>
                        [[/each]]
                    </div>
                </div>',

            '#paginacija' => '
                <div class="p-3 bg-light rounded text-center border-top">
                    <div class="pagination-render-zona">[[telo_paginacije]]</div>
                </div>'
        ];

        // 2. Dinamički podaci zavise isključivo od prosleđene stranice ($page)
        $naslov_kataloga = $page > 1
            ? "{$glavnaKategorija} / {$podKategorija} - Stranica {$page}"
            : "{$glavnaKategorija} / {$podKategorija}";

        $artikli = $page > 1 ? [
            ['ime' => 'Čarape Sportske (Akcija - 12 rsd)', 'grupa' => 'Ostalo'],
            ['ime' => 'Vezice za patike (Akcija - 12 rsd)', 'grupa' => 'Ostalo']
        ] : [
            ['ime' => 'Čarape Pamučne OpenShop', 'grupa' => 'Ostalo'],
            ['ime' => 'Krema za održavanje kože', 'grupa' => 'Ostalo']
        ];

        // Dinamička osnova linkova koristi čistu rutu
        $osnova_za_linkove = SITE_ORG_URL."{$rutaUrl}/";
        $brojevi_html = Html::paginacija($page, 3, $osnova_za_linkove);

        $sirovi_data = [
            '#gornji'        => [],
            '#centralni-deo' => [
                'naslov' => $naslov_kataloga,
                'items'  => $artikli
            ],
            '#paginacija'    => [
                'telo_paginacije' => $brojevi_html
            ]
        ];

        // 3. Filtriranje kroz centralnu Html klasu (moderna PHP 8+ destrukturizacija niza)
        [$tpl, $data] = Html::filtrirajOdgovor($sirovi_tpl, $sirovi_data, $ostali_delovi);

        // 4. Pakovanje u standardizovan i čist trezor objekta
        $this->odgovor = [
            0 => $tpl,
            1 => $data,
            2 => [
                'className' => 'CatalogModule',
                'fileName'  => 'catalog_module',
                'cssName'   => 'catalog_module',
                'cssId'     => 'css-catalog_module'
            ],
            3 => [
                'title'       => ($page > 1) ? 'Katalog - ' . $naslov_kataloga . ' - Stranica ' . $page . ' - OpenShop' : 'Katalog - ' . $naslov_kataloga . ' - OpenShop',
                'description' => ($page > 1) ? 'Pogledajte kompletan katalog proizvoda iz sekcije ' . $naslov_kataloga . ' na stranici ' . $page . '.' : 'Najveći izbor i najbolje cene za ' . $naslov_kataloga . '. Istražite naš katalog i naručite brzo i bezbedno online na OpenShop-u.',
                'robots'      => ($page > 1) ? 'noindex, follow' : 'index, follow' // 🛡️ Neprobojni štit za duboke stranice potkategorija!
            ],
            4 => $rutaUrl
        ];
    }

    /**
     * Javna metoda preko koje Service preuzima spakovane podatke
     */
    public function getOdgovor(): array
    {
        return $this->odgovor;
    }
}

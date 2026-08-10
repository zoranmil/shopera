<?php
/**
 * OpenShop Framework - Kategorije i Katalog Modul
 * Fajl: system/category.php
 */

class Category
{
    private array $odgovor = [];

    /**
     * Konstruktor radi samo jednu stvar: sklapa podatke za prosleđenu stranu
     */
    public function __construct(int $page, array $params, ?array $ostali_delovi = null)
    {


        // 1. Šabloni su uvek isti i kompletni
        $sirovi_tpl = [
            '#gornji' => '<div class="banner bg-danger text-white p-2 mb-3 rounded text-center">Akcija: Popusti na patike!</div>',
            '#centralni-deo' => '<div class="p-4 bg-white rounded shadow-sm"><h1 class="h3 mb-4">[[naslov]]</h1><hr><div class="row">[[#each items]]<div class="col-md-6 mb-3"><div class="card p-3 shadow-sm h-100"><h5>[[ime]]</h5></div></div>[[/each]]</div></div>',
            '#paginacija' => '<div class="p-3 bg-light rounded text-center border-top"><div class="pagination-render-zona">[[telo_paginacije]]</div></div>'
        ];

        // 2. Dinamički podaci zavise isključivo od broja strane
        $naslov = $page > 1 ? 'Katalog Obuće - Stranica ' . $page : 'Katalog Obuće';

        $artikli = $page > 1 ? [
            ['ime' => 'Nike Dunk Low (Akcija - 12 rsd)', 'brend' => 'Nike'],
            ['ime' => 'Adidas Forum (Akcija - 12 rsd)', 'brend' => 'Adidas']
        ] : [
            ['ime' => 'Nike Air Force', 'brend' => 'Nike'],
            ['ime' => 'Adidas Superstar', 'brend' => 'Adidas']
        ];


        // Generisanje HTML-a za paginaciju
        $osnova_za_linkove = SITE_ORG_URL.'obuca/';
        $brojevi_html = Html::paginacija($page, 5, $osnova_za_linkove);

        $sirovi_data = [
            '#gornji' => [],
            '#centralni-deo' => ['naslov' => $naslov, 'items' => $artikli],
            '#paginacija' => ['telo_paginacije' => $brojevi_html]
        ];

        // Filtriranje kroz HTML procesor
        [$tpl, $data] = Html::filtrirajOdgovor($sirovi_tpl, $sirovi_data, $ostali_delovi);

        // 3. Pakovanje u čist, standardizovan niz
        $this->odgovor = [
            0 => $tpl,
            1 => $data,
            2 => [
                'className' => 'CatalogModule',
                'fileName'  => 'catalog_module'
            ],
            3 => [
              'title'       => ($page > 1) ? $naslov . ' - Stranica ' . $page . ' - OpenShop' : $naslov . ' - OpenShop',
              'description' => ($page > 1) ? 'Pregledajte naš katalog u sekciji ' . $naslov . ' na stranici ' . $page . '. Najbolji izbor i brza dostava.' : 'Kupite kvalitetnu i modernu obuću iz sekcije ' . $naslov . ' po najboljim cenama u našoj online prodavnici OpenShop.',
              'robots'      => ($page > 1) ? 'noindex, follow' : 'index, follow' // 🛡️ Štit od dupliranja stranica kategorija na Google-u!
          ],
            4 => "obuca"
        ];
    }

    /**
     * Javni metod za preuzimanje kompletnog odgovora
     */
    public function getOdgovor(): array
    {
        return $this->odgovor;
    }
}

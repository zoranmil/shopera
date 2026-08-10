<?php
/**
 * OpenShop Framework - Početna Stranica Modul
 * Fajl: system/isindex.php
 */

class IsIndex
{
    // Izolirani lokalni trezor unutar same instance klase
    private array $odgovor = [];

    /**
     * Konstruktor klase za početnu stranicu
     * @param int $page - Trenutna stranica paginacije prosleđena iz Service-a
     * @param array $params - URL segmenti
     * @param array|null $ostali_delovi - Zahtevani divovi sa klijentske strane
     */
    public function __construct(int $page, array $params, ?array $ostali_delovi = null)
    {
        // 1. Sopstveni podaci i artikli izolovani unutar ove klase
        if ($page === 2) {
            // Ako korisnik na naslovnoj strani pređe na stranu 2, povlačimo jeftinije artikle (120 rsd)
            $artikli = [
                ['name' => 'Patike Air Max (Akcija)', 'price' => 120],
                ['name' => 'Čizme Zimske (Akcija)', 'price' => 85]
            ];
        } else {
            // Regularna prva stranica kataloga na naslovnoj
            $artikli = [
                ['name' => 'Patike Air Max', 'price' => 12000],
                ['name' => 'Čizme Zimske', 'price' => 8500]
            ];
        }

        // 2. Sopstveni HTML šabloni koji pripadaju isključivo ovoj klasi
        $sirovi_tpl = [
            '#gornji' => '<div class="banner bg-primary text-white p-2 mb-3 rounded">Dobrodošli na OpenShop Naslovnu!</div>',

            '#centralni-deo' => '
                <div class="row">
                [[#each products]]
                <div class="col-md-6 mb-4">
                    <div class="card shadow-sm h-100">
                        <div class="card-body">
                            <h4>[[name]]</h4>
                            <h5 class="text-primary fw-bold">[[price]] rsd</h5>
                        </div>
                    </div>
                </div>
                [[/each]]
                </div>',

            '#desni-baner' => '<div class="ads bg-light p-2 rounded">Opšti filteri i reklame na naslovnoj strani</div>'
        ];

        // Mapiramo sirove podatke po selektorima zona
        $sirovi_data = [
            '#gornji'         => [],
            '#desni-baner'   => [],
            '#centralni-deo' => [
                'products' => $artikli
            ]
        ];

        // 3. Pokrećemo globalnu funkciju za filtriranje divova (bez globalnih nuspojava)
      list($tpl, $data) = Html::filtrirajOdgovor($sirovi_tpl, $sirovi_data, $ostali_delovi);


        // 4. Pakujemo konačan rezultat direktno u unutrašnji trezor objekta
        $this->odgovor = [
            0 => $tpl,  // Izolovani HTML šabloni
            1 => $data, // Izolovani podaci
            2 => [
                'className' => 'HomeEngine',
                'fileName'  => 'home_engine',
                'cssName'   => 'home_engine',
                'cssId'     => 'css-home_engine'
            ],
            3 => [
            'title'       => ($page > 1) ? 'Dobrodošli u OpenShop - Stranica ' . $page : 'Dobrodošli u OpenShop',
           'description' => ($page > 1) ? 'Pregledajte našu ponudu na stranici ' . $page . '. Najbolje cene i brza dostava.' : 'Dobrodošli u OpenShop - tvoja omiljena online prodavnica obuće i odeće. Pogledajte najnoviju kolekciju.',
           'robots'      => ($page > 1) ? 'noindex, follow' : 'index, follow' // 🛡️ Pametno sprečava dupliranje stranica na Google-u!
             ]
          ,
            4 => "index" // Osnovna klijentska baza rute za OSRouter
        ];
    }

    /**
     * 🚀 JAVNI PROZOR: Metoda preko koje Service (Gazda) bezbedno preuzima spakovane podatke
     * @return array
     */
    public function getOdgovor(): array
    {
        return $this->odgovor;
    }
}

<?php
/**
 * OpenShop Framework - Core HTML Generator Engine
 * Autonomna klasa zadužena za generisanje čistih SPA HTML komponenti.
 */
class Html
{
  /**
 * Dinamički generiše kompletan Bootstrap HTML kod za SPA paginaciju
 * 🚀 100% SEO ČISTO: Sadrži prave linkove za Google bota, a data-page za SPA ruter!
 */
public static function paginacija(int $trenutnaStrana, int $ukupnoStranica, string $osnovaUrl): string
{
    if ($ukupnoStranica <= 1) {
        return ""; // Ako ima samo jedna stranica, nema potrebe za iscrtavanjem
    }

    // Osiguravamo da osnova URL-a ima ispravan format i kosu crtu na kraju radi bezbednog lepljenja broja
    $osnovaUrl = rtrim($osnovaUrl, '/') . '/';

    $html = '<nav aria-label="Katalog paginacija">';
    $html .= '<ul class="pagination justify-content-center mt-4">';

    // --- ⬅️ Dugme PRETHODNA ---
    if ($trenutnaStrana > 1) {
        $prethodna = $trenutnaStrana - 1;
        // 🎯 ČIST SEO: href vodi na pravu adresu za Google, a data-page daje čist broj našem JS-u!
        $html .= '<li class="page-item"><a class="page-link" href="' . $osnovaUrl . 'page/' . $prethodna . '" data-page="' . $prethodna . '">&laquo; Prethodna</a></li>';
    } else {
        $li_class = "page-item disabled";
        $html .= '<li class="' . $li_class . '"><span class="page-link">&laquo; Prethodna</span></li>';
    }

    // --- 🔢 DINAMIČKI BROJEVI STRANICA ---
    for ($i = 1; $i <= $ukupnoStranica; $i++) {
        if ($i === $trenutnaStrana) {
            // Aktivna stranica dobija Bootstrap klasu "active" (plava boja)
            $html .= '<li class="page-item active" aria-current="page"><span class="page-link">' . $i . '</span></li>';
        } else {
            // 🎯 ČIST SEO: Pravi URL-ovi koji se savršeno indeksiraju
            $html .= '<li class="page-item"><a class="page-link" href="' . $osnovaUrl . 'page/' . $i . '" data-page="' . $i . '">' . $i . '</a></li>';
        }
    }

    // --- ➡️ Dugme SLEDEĆA ---
    if ($trenutnaStrana < $ukupnoStranica) {
        $sledeca = $trenutnaStrana + 1;
        $html .= '<li class="page-item"><a class="page-link" href="' . $osnovaUrl . 'page/' . $sledeca . '" data-page="' . $sledeca . '">Sledeća &raquo;</a></li>';
    } else {
        $li_class = "page-item disabled";
        $html .= '<li class="' . $li_class . '"><span class="page-link">Sledeća &raquo;</span></li>';
    }

    $html .= '</ul>';
    $html .= '</nav>';

    return $html;
}

    /**
     * 🚀 PREMEŠTENO U OOP: Asinhrono filtriranje divova po zahtevu klijenta
     * @param array $sirovi_tpl - Kompletan niz HTML šablona sekcija
     * @param array $sirovi_data - Kompletan niz podataka za te sekcije
     * @param mixed $trazeni - Nazivi divova koje klijent zahteva (niz ili string)
     * @return array - Parcijalni set šablona i podataka
     */
    public static function filtrirajOdgovor(array $sirovi_tpl, array $sirovi_data, mixed $trazeni): array
    {
        if (empty($trazeni)) {
            return [$sirovi_tpl, $sirovi_data];
        }

        $filtriran_tpl = [];
        $filtriran_data = [];
        $lista_divova = is_array($trazeni) ? $trazeni : explode(',', $trazeni);

        foreach ($lista_divova as $ime_diva) {
            $selektor = "#" . trim($ime_diva, " #");
            if (isset($sirovi_tpl[$selektor])) {
                $filtriran_tpl[$selektor] = $sirovi_tpl[$selektor];
                $filtriran_data[$selektor] = $sirovi_data[$selektor] ?? [];
            }
        }
        return [$filtriran_tpl, $filtriran_data];
    }

    /**
     * Pomoćna metoda: Generiše informativni badge za status stranice
     */
    public static function badgeStatus(int $trenutnaStrana, int $ukupnoStranica): string
    {
        return '<span class="badge bg-secondary p-2">Stranica ' . $trenutnaStrana . ' od ' . $ukupnoStranica . '</span>';
    }
}

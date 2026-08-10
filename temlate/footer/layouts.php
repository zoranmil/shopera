<script>
// =========================================================================
//  1. DIMENZIJA: DEFINISANJE 10 BAZIČNIH LAYOUT ŠABLONA
// =========================================================================
window.OS_Layouts.registrujKostur("layout-pocetna", "struktura", `
    <div class="row">
        <div id="gornji" data-strana="any" class="col-12"></div>
        <div id="centralni-deo" data-strana="any" class="col-lg-9"></div>
        <div id="desni-baner" data-strana="any" class="col-lg-3"></div>
    </div>
`);
// Šablon A: Standardni trokolonijalni katalog (Levo/Desno/Centar)
window.OS_Layouts.registrujKostur("layout-katalog", "struktura", `
    <div class="row">
        <div id="gornji" data-strana="any" class="col-12"></div>
        <div id="centralni-deo" data-strana="any" class="col-lg-9"></div>
        <div id="desni-baner" data-strana="any" class="col-lg-3"></div>
    </div>
`);

// Šablon B: Pun ekran (col-12, bez bočnih banera)
window.OS_Layouts.registrujKostur("layout-pun-ekran", "struktura", `
  <div class="row">
      <div id="gornji" data-strana="any" class="col-12"></div>
      <div id="centralni-deo" data-strana="any" class="col-12"></div>
      <div id="paginacija" data-strana="any" class="col-12"></div>
  </div>
`);

// Šablon C: Login/Registracija (Centralna sužena forma)
window.OS_Layouts.registrujKostur("layout-forma", "struktura", `
    <div class="row justify-content-center">
        <div id="login-centralna-sekcija" data-strana="any" class="col-md-6 col-lg-4 mt-5"></div>
    </div>
`);


// =========================================================================
//  2. DIMENZIJA: MAPIRANJE STROTINA STRANICA NA TIH 10 ŠABLONA
// =========================================================================

// Početna i glavne kategorije idu u standardni katalog
window.OS_Layouts.mapirajStranuNaKostur("index", "layout-katalog");

// Sve ove rute automatski dele šablon "layout-pun-ekran"
window.OS_Layouts.mapirajViseStranica([
    "obuca",
    "odeca",
    "obuca/ostalo",
    "patike",
    "korpa",
    "checkout",
    "profil-korisnika",
    "detalji-proizvoda"
], "layout-pun-ekran");
console.log("[LayoutManager] Kostur popravljen. Sve strane (uključujući index) imaju spremnu paginaciju.");
// Strane za autorizaciju koriste suženi layout forme
window.OS_Layouts.mapirajViseStranica([
    "login",
    "registracija",
    "zaboravljena-lozinka"
], "layout-forma");

console.log("[LayoutManager] Uspešno izgrađena dvodimenzionalna mapa za sve rute aplikacije.");

window.OS_Layouts.mapirajStranuNaKostur("index", "layout-pocetna");
window.OS_Layouts.mapirajStranuNaKostur("index.php", "layout-pocetna");
window.OS_Layouts.mapirajStranuNaKostur("", "layout-pocetna"); // Prazna ruta (čist koren sajta)

// Ako se fascikla zove "org", i nju mapiramo na početni layout radi sigurnosti
if (typeof zadnjiSegment !== 'undefined' && zadnjiSegment) {
  window.OS_Layouts.mapirajStranuNaKostur(zadnjiSegment, "layout-pocetna");
}
  </script>

<?php
// index.php
define('DACCESS', 1);

$request_url = $_SERVER['REQUEST_URI'];
$scriptDir = rtrim(dirname($_SERVER['SCRIPT_NAME']), '/\\');
define("APPL_DIR", $scriptDir === '' ? '/' : $scriptDir . '/');

$base_path =APPL_DIR;

require dirname(__FILE__) . '/config/defines.php';

require SYSTEM_PATH . 'autoload.php';

Autoloader::Register();
Config::start();
$trenutniUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);


// LOGIKA RUTIRANJA
$page_title = "Dobrodošli u OpenShop";
// 1. Uzimamo trenutnu putanju iz adrese (npr. "/novshop/template/org/obuca/ostalo/page/3")
$trenutniUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
// Ako trenutni URL iz browsera na kraju ima /page/1
if (preg_match('/\/page\/1$/i', $trenutniUri)) {

    // 1. Uzimamo putanju iz vašeg SITE_ORG_URL (npr. "/novshop/template/")
    $bazaPutanje = rtrim(parse_url(SITE_ORG_URL, PHP_URL_PATH), '/') . '/';

    // 2. Sečemo bazu sajta sa početka da dobijemo čist ostatak
    $ostatakRute = (strpos($trenutniUri, $bazaPutanje) === 0) ? substr($trenutniUri, strlen($bazaPutanje)) : $trenutniUri;

    // 3. Skidamo "/page/1" sa kraja ostatka rute
    $cistOstatak = trim(preg_replace('/\/page\/1$/i', '', $ostatakRute), '/');

    // 4. Sklapamo finalni URL spajanjem vaše konstante i čistog ostatka
    $noviUrl = rtrim(SITE_ORG_URL, '/') . '/' . $cistOstatak;

    // 5. Zadržavamo query string parametre (?sort=cena i sl.) ako postoje
    if (!empty($_SERVER['QUERY_STRING'])) {
        $noviUrl .= '?' . $_SERVER['QUERY_STRING'];
    }

    // 6. Preusmeravanje
    header("HTTP/1.1 301 Moved Permanently");
    header("Location: " . $noviUrl);
    exit();
}else{
  $bazaPutanje = rtrim(APPL_DIR, '/') . '/';

  // 3. Odsecamo bazu da dobijemo čistu rutu unutar aplikacije (npr. "page/3" ili "index")
  $cistaRuta = (strpos($trenutniUri, $bazaPutanje) === 0) ? substr($trenutniUri, strlen($bazaPutanje)) : $trenutniUri;
  $cistaRuta = trim($cistaRuta, '/');

  // 4. USLOV ZA OKIDANJE:
  // - Ako je ruta 'index' ili 'index.php'
  // - ILI ako ruta počinje sa 'page/' (što znači da je paginacija direktno na početnoj strani, npr. page/2, page/3...)
  if (
      $cistaRuta === 'index' ||
      $cistaRuta === 'index.php' ||
      preg_match('/^page\/\d+$/i', $cistaRuta)
  ) {
      // Sklapamo savršen, čist koren sajta direktno iz vaše konstante
      $noviCistUrl = rtrim(SITE_ORG_URL, '/') . '/';

      // Ako u URL-u postoje mrežni parametri (?sort=cena), zadržavamo ih
      if (!empty($_SERVER['QUERY_STRING'])) {
          $noviCistUrl .= '?' . $_SERVER['QUERY_STRING'];
      }

      // 🚀 Radimo 301 redirekciju na čistu početnu stranu
      header("HTTP/1.1 301 Moved Permanently");
      header("Location: " . $noviCistUrl);
      exit(); // Prekidamo sve
  }
}

// 2. Brišemo vaš APPL_DIR sa početka stringa
if (strpos($trenutniUri, APPL_DIR) === 0) {
    $cistaRuta = substr($trenutniUri, strlen(APPL_DIR));
} else {
    $cistaRuta = $trenutniUri;
}

// 3. Čistimo kosu crtu sa početka i kraja
$cistaRuta = trim($cistaRuta, '/');

// 4. Upisujemo rezultat u skelet podatke
$page_data['page'] = ($cistaRuta === '' || $cistaRuta === 'index.php') ? 'index' : $cistaRuta;

 include  ROOT.DS.'header/page.php';

?>  <nav data-strana="any" class="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
        <div class="container">
            <a class="navbar-brand" href="<?php echo SITE_ORG_URL; ?>">OpenShop v3</a>
            <div class="navbar-nav">
                <a class="nav-link" href="<?php echo SITE_ORG_URL; ?>">Home</a>
                <a class="nav-link" href="<?php echo SITE_ORG_URL; ?>obuca">Obuća</a>
                <a class="nav-link" href="<?php echo SITE_ORG_URL; ?>page/1">Kontakt</a>
                <a class="nav-link" href="<?php echo SITE_ORG_URL; ?>obuca/ostalo">Kontakt1</a>
                  <a class="nav-link" href="<?php echo SITE_ORG_URL; ?>obuca/page/1">kontakt 2</a>
            </div>
        </div>
    </nav>

    <main class="container">
        <!-- 🚀 GLAVNI GAZDA KOJI DRŽI SVE LAYOUTE (Skenira ga LayoutManager) -->
        <section id="glavna" data-aktivni-layout="index">

        </section>
    </main>


 <?php

 include  ROOT.DS.'footer/page.php';

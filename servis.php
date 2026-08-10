<?php
// servis.php
header('Content-Type: application/json');
define('DACCESS', 1);
define("APPL_DIR", '');
require dirname(__FILE__) . '/config/defines.php';
require SYSTEM_PATH . 'autoload.php';

Autoloader::Register();
Config::start();
Config::setReporting();



// 🚀 POKREĆEMO GAZDU KAO OBJEKAT
$gazdaSistema = new Service($_POST);

// 🚀 PREUZIMANJE REZULTATA: Direktno iz javnog svojstva klase Service, bez ijednog global-a!
$konacanJsonNiz = $gazdaSistema->finalniIzlaz;

ob_clean();
echo json_encode($konacanJsonNiz);
exit;

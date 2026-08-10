<?php
defined('DACCESS') or die ('Restricted access!');
/**
  * @author Zoran Milicevic <milicevic.zoran@gmail.com>
 * @package Framework
 * @version 0.1
 */
/** Configuration Variables **/
global $isMemcacheAvailable;
 $isMemcacheAvailable=false;
global  $memcache;
$memcache=null;
global $dbh_database;
 $dbh_database=null;
 global $used_database;
define('USE_DB',true);
define('DB_NAME', 'nov_shop');
define('DB_USER', 'root');
define('DB_PASSWORD', '');
define('DB_HOST', 'localhost');
define('PREFIX', '');
if (strtoupper(substr(PHP_OS, 0, 3)) === 'WIN') {
    // Ako je Windows (WAMP)
    define('DB_PORT', '3307');
} else {
    // Ako je Linux (Produkcija/Server)
    define('DB_PORT', '3306');
}
$used_database=DB_NAME;

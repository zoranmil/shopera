<?php


define('ROOT',  dirname(__DIR__));
/* define the separator system. */
define('DS', DIRECTORY_SEPARATOR);

define('SISTEM_ROOT', ROOT.DS."siteincluides");
define('SISTEM_CONFIG', SISTEM_ROOT.DS."config");
/* define the path to the web. */
require_once (SISTEM_CONFIG.DS.'system.php');
require_once (SISTEM_CONFIG.DS.'databases.php');

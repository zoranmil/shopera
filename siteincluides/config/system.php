<?php
if (!defined("APPL_DIR")) { exit; }

// ==========================================
// 4. GLOBALNA PODEŠAVANJA SAJTA (DINAMIČKI SITES ENVIRONMENT)
// ==========================================
define('SITE_ORG_URL', 'https://localhost/os/');
define('SYSTEM_PATH', SISTEM_ROOT . DS . 'system' . DS);



// ==========================================
// 6. NAPREDNI SISTEMSKI LOGER (LOGGER ENGINE)
// ==========================================
define('LOG_START', true);
define('LOG_DIR', ROOT . DS . 'log');
define('LOG_FILE', 'log.txt');
define('LOG_TIMES', 'Y-m-d H:i:s');
define('LOG_FILEMAXSIZE', 0x100000); // 1MB maksimalna veličina log fajla


define('LOG_ERROR', 1); // Broj, ne string
define('LOG_WRN', 2);
define('LOG_DBG', 3);
define('LOG_LEVEL', 3);// 1 = Fatal, 2 = Warning, 3 = Debug (Sve)

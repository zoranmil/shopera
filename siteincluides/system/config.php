<?php
defined('DACCESS') or die('Restricted access!');

/**
 * Optimizovana Config klasa
 */
class Config
{
    public $offline = 0;
    public $encoding = 'UTF-8';

    public static function start($ses = true)
    {
        // 1. PAMETNO UPRAVLJANJE SESIJOM
        if ($ses && session_status() === PHP_SESSION_NONE) {
            // Podešavanja za veću bezbednost sesije (PHP 5.4+)
            @ini_set('session.use_only_cookies', 1);
            @ini_set('session.use_strict_mode', 1);

            if (!session_start()) {
                session_regenerate_id(true);
                @session_start();
            }
        }

        // 2. INTERNACIONALIZACIJA
        if (function_exists('mb_internal_encoding')) {
            mb_internal_encoding('UTF-8');
            mb_http_output("UTF-8");
        }



        // 3. OBRADA REQUEST URI-ja (SRCE RUTERA)
        $uri = $_SERVER['REQUEST_URI'] ?? '/';
        $uri = urldecode($uri);

        // Uklanjanje Query String-a (?id=1...) iz URI-ja pre obrade putanje
        if (($pos = strpos($uri, '?')) !== false) {
            $uri = substr($uri, 0, $pos);
        }

        // Čišćenje APPL_DIR putanje (npr. ako je sajt u /novshop/)
        if (defined('APPL_DIR') && APPL_DIR !== "/") {
            $uri = str_replace(APPL_DIR, "", $uri);
        }

        // Finalno "peglanje" URI-ja
        $uri = trim($uri, '/');

        // Vraćamo očišćene karaktere (tvoj specunstrip)
        $_SERVER['REQUEST_URI'] = self::specunstrip($uri);

        // 4. INICIJALIZACIJA BAZE (Ako je uključena)
        if (defined('USE_DB') && USE_DB === true) {
            // Naša nova db klasa se inicijalizuje statički ili kroz init()

        }
    }

    /**
     * Vraća originalne karaktere iz enkodovanih entiteta u URL-u
     */
    public static function specunstrip($data = '')
    {
        $from = array('&quot;', '&#39;', '&lt;', '&gt;');
        $to   = array('"', "'", '<', '>');
        return str_replace($from, $to, $data);
    }

    /**
     * Podešavanje prijavljivanja grešaka na osnovu LOG_START konstante
     */
    public static function setReporting()
    {
        if (!defined('LOG_START') || LOG_START === false) {
            @error_reporting(E_ALL & ~E_NOTICE & ~E_DEPRECATED & ~E_STRICT);
            @ini_set('display_errors', '0');
            @ini_set('log_errors', '0');
        } else {
            @error_reporting(E_ALL);
            @ini_set('display_errors', '0'); // Uvek 0 na produkciji, gledamo logove
            @ini_set('log_errors', '1');
            @ini_set('error_log', LOG_DIR . '/php_error.log');
        }
    }
}

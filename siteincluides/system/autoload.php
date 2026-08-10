<?php
/**
 * OpenShop Framework - Automated Core Autoloader
 */
defined('DACCESS') or die('Restricted access!');

class Autoloader
{
    public static bool $isMobile = false;
    public static $Redis = false;

    public static function Register(): void
    {
        // Aktivacija automatskog učitavanja klasa u letu
        spl_autoload_register([self::class, 'Load']);

    }

    /**
     * Dinamičko lociranje i uključivanje fajlova klasa sa diska
     */
    public static function Load($className): bool
    {
        if (class_exists($className, false)) {
            return false;
        }

        // Sve ide u mala slova za stopostotnu kompatibilnost sa Linux serverima
        $file = strtolower($className);
        $path = SYSTEM_PATH . $file . '.php';

        if (file_exists($path) && is_readable($path)) {
            require_once($path);
            return true;
        }

        return false;
    }

}

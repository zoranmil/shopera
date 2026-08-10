<?php
/**
 * Optimizovana Logger klasa (PHP 8.1+)
 */
class Logger
{
    private static string $logfile = LOG_DIR . "/" . LOG_FILE;
    private static bool $initialized = false;

    /**
     * Inicijalizuje sistem i proverava rotaciju samo JEDNOM po zahtevu.
     */
    public static function init(): bool
    {
        if (!LOG_START || self::$initialized) return LOG_START;

        // Provera direktorijuma
        if (!is_dir(LOG_DIR)) {
            @mkdir(LOG_DIR, 0755, true);
        }

        // Rotacija loga (samo ako je fajl prevelik)
        if (file_exists(self::$logfile)) {
            // Čistimo keš da bi filesize() bio tačan
            clearstatcache(true, self::$logfile);

            if (filesize(self::$logfile) > LOG_FILEMAXSIZE) {
                $bak = self::$logfile . ".bak";
                @unlink($bak);
                if (@rename(self::$logfile, $bak)) {
                    file_put_contents(self::$logfile, date(LOG_TIMES) . " [SYSTEM] Log rotated.\n", LOCK_EX);
                }
            }
        } else {
            @touch(self::$logfile);
        }

        self::$initialized = true;
        return true;
    }

    /**
     * Upisuje poruku u log.
     */
     public static function msg(int $lvl, string $m, string $f = "", int $ln = -1): void
     {
         if (!LOG_START || $lvl > LOG_LEVEL) return;
         if (!self::init()) return;

         // SIGURNIJI NAČIN ZA VREME: Radi na svim OS i PHP verzijama
         $microtime = microtime(true);
         $seconds = floor($microtime);
         $milli = sprintf("%03d", round(($microtime - $seconds) * 1000));
         $timeStr = date(LOG_TIMES, (int)$seconds);

         $lvlTxt = match($lvl) {
           LOG_ERROR => "ERROR",
           LOG_WRN   => "WARNING",
           LOG_DBG   => "DEBUG",
           LOG_INFO  => 'INFO',
           default   => "INFO"
         };

         $fName = $f ? basename($f) : "unknown";

         // Sklapanje zapisa
         $entry = sprintf(
             "\n%s.%s [%s] [%s:%d]\n%s\n",
             $timeStr,
             $milli,
             $lvlTxt,
             $fName,
             $ln,
             $m
         );


        @file_put_contents(self::$logfile, $entry, FILE_APPEND | LOCK_EX);
    }

    /**
     * Exportuje promenljivu za lakši debug.
     */
    public static function var_ex(mixed $rr): string
    {
        $out = var_export($rr, true);

        if (PHP_SAPI === 'cli') return $out;

        // Za browser koristimo <pre> koji čuva formatiranje niza/objekta bez kvarenja podataka
        return '<pre style="background:#222; color:#0f0; padding:10px; border-radius:5px; font-size:12px;">' .
               htmlspecialchars($out) .
               '</pre>';
    }
}

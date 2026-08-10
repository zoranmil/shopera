<?php
defined('DACCESS') or die('Restricted access!');

class db
{
    private static $link = null;
    private static $logger = null;
    public static $counter = 0;
    public static $erors = '';
    /**
     * Inicijalizacija konekcije (PHP 4 do PHP 8+)
     */
    private static function init()
    {
        if (self::$link !== null) return self::$link;

        if (function_exists('mb_internal_encoding')) {
            mb_internal_encoding('UTF-8');
        }

        // --- FALLBACK ZA PHP 4 ---
        if (version_compare(PHP_VERSION, '5.0.0', '<')) {
            $host = defined('DB_PORT') ? DB_HOST . ':' . DB_PORT : DB_HOST;
            self::$link = @mysql_connect($host, DB_USER, DB_PASSWORD);
            if (!self::$link) {
                self::log_error("Connect failed: " . mysql_error());
                die('Database connection error.');
            }
            mysql_select_db(DB_NAME, self::$link);
            @mysql_query("SET NAMES 'utf8'", self::$link);
            return self::$link;
        }

        // --- MODERNI PHP (MySQLi) ---
        if (function_exists('mysqli_report')) {
            @mysqli_report(MYSQLI_REPORT_OFF); // Isključujemo strict za stabilnost na starijim skriptama
        }

        try {
            $port = defined('DB_PORT') ? (int)DB_PORT : 3306;
            self::$link = new mysqli(DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, $port);

            if (self::$link->connect_error) {
                throw new Exception(self::$link->connect_error);
            }

            if (!@self::$link->set_charset("utf8mb4")) {
                self::$link->set_charset("utf8");
            }
        } catch (Exception $e) {
            self::log_error("Database connection failed: " . $e->getMessage());
              Logger::msg(LOG_ERROR, "Database connection failed: " . $e->getMessage(), __FILE__, __LINE__);
            die('Database connection failed.');
        }

        return self::$link;
    }

    /**
     * Glavna metoda za upite sa parametrima (Prepared Statements)
     * Optimizovano za OpenShop 2026 Edition (PHP 8.2+ MySQLi Native)
     */
    public static function params($query, $params = array())
    {
        $db = self::init();
        $final_params = array();

        // 1. Priprema parametara i pretvaranje DateTime objekata u string
        if (is_array($params)) {
            foreach ($params as $p) {
                if (is_object($p) && get_class($p) == 'DateTime') {
                    $final_params[] = $p->format('Y-m-d H:i:s');
                } else {
                    $final_params[] = $p;
                }
            }
        }

        Logger::msg(0, "db::params($query) with params: " . json_encode($final_params, JSON_UNESCAPED_UNICODE), __FILE__, __LINE__);

        // 2. Priprema SQL upita
        $stmt = $db->prepare($query);
        if (!$stmt) {
            self::log_db_errors($db->error, $query);
            return false;
        }

        // 3. IZVRŠAVANJE (Čist PHP 8.2 stil - niz ide direktno u execute)
        try {
            if (!empty($final_params)) {
                $stmt->execute($final_params);
            } else {
                $stmt->execute();
            }
        } catch (\Exception $e) {
            self::log_db_errors($e->getMessage(), $query);
            // POPRAVAK: Uklonjen problematični close() iz catch bloka koji ruši PHP proces
            return false;
        }

        self::$counter++;

        // 4. PREUZIMANJE REZULTATA (Moderni mysqlnd standard)
        // Proveravamo da li je u pitanju SELECT upit na osnovu same reči u upitu
        $isSelect = preg_match('/^\s*(select|show|describe|explain)/i', $query);

        if ($isSelect) {
            $result = $stmt->get_result();
            // Kod SELECT-a ne zatvaramo statement odmah, jer $result zavisi od njega u mysqli drajveru
            return $result;
        } else {
            // Za INSERT, UPDATE, DELETE upite odmah vraćamo uspeh na osnovu affected_rows
            $res = ($stmt->affected_rows >= 0) ? true : false;
            return $res;
        }
    }


    /**
     * Automatski INSERT ili UPDATE (Upsert)
     * Ako zapis sa istim primarnim ključem (ili UNIQUE indeksom) postoji, radi UPDATE.
     * Kompatibilno: PHP 4 do PHP 8+
     */
     public static function upsert_record($table, $insert_data, $update_keys = array())
     {
         if (empty($insert_data) || !is_array($insert_data)) return false;

         $clean_table = str_replace(array("`", "'"), "", trim($table));

         $fields = array();
         $placeholders = array();
         $insert_values = array();

         // 1. Priprema bazičnog INSERT dela
         foreach ($insert_data as $key => $value) {
             $fields[] = "`" . str_replace(array("`", "'"), "", trim($key)) . "`";
             $placeholders[] = "?";
             $insert_values[] = $value;
         }

         $query = "INSERT INTO `" . $clean_table . "` (" . implode(", ", $fields) . ") VALUES (" . implode(", ", $placeholders) . ")";

         // 2. Zamena za izbačenu VALUES() funkciju - ručno mapiramo placeholder-e i vrednosti za UPDATE
         $update_values = array();
         if (!empty($update_keys) && is_array($update_keys)) {
             $update_assignments = array();
             foreach ($update_keys as $key) {
                 $clean_key = str_replace(array("`", "'"), "", trim($key));

                 if (array_key_exists($clean_key, $insert_data)) {
                     // Koristimo čist standardni SQL sa znakom pitanja ? umesto VALUES()
                     $update_assignments[] = "`" . $clean_key . "` = ?";
                     $update_values[] = $insert_data[$clean_key];
                 }
             }

             if (!empty($update_assignments)) {
                 $query .= " ON DUPLICATE KEY UPDATE " . implode(", ", $update_assignments);
             }
         }

         // Spajamo vrednosti za INSERT i vrednosti za UPDATE u jedan ravan niz parametara za PDO
         $final_params = array_merge($insert_values, $update_values);

         return self::execute($query, $final_params);
     }


              /**
               * Automatski UPDATE na osnovu ID-ja
               * Primer: db::update_record('korisnici', ['ime' => 'Marko'], 5);
               */
              public static function update_record(string $table, array $data, ?int $id = null): bool
              {
                  $clean_table = str_replace(['`', "'"], '', trim($table));
                  $final_id = null;
                  $updates = [];
                  $params = [];

                  // Prolazimo kroz niz, čistimo ključeve i tražimo ID
                  foreach ($data as $key => $value) {
                      $clean_key = str_replace(['`', "'"], '', trim($key));

                      if ($clean_key === 'id') {
                          $final_id = $value;
                      } else {
                          $updates[] = "`$clean_key` = ?";
                          $params[] = $value;
                      }
                  }

                  // Ako ID nije pronađen u nizu, koristimo prosleđeni parametar
                  if ($final_id === null) {
                      $final_id = $id;
                  }

                  if ($final_id === null || empty($updates)) return false;

                  $query = "UPDATE `" . $clean_table . "` SET " . implode(", ", $updates) . " WHERE `id` = ? LIMIT 1";
                  $params[] = $final_id;

                  return self::execute($query, $params);
              }

    /**
     * Automatski UPDATE po proizvoljnom tekstualnom polju sa bezbednim AND uslovom
     * Primer: db::update_noid_record('galerije', 'kod', ['status' => '1', 'kod' => 'ABC'], 'AND isclosed = ?', ['1']);
     */
    public static function update_noid_record(string $table, string $polje, array $record, string $and = '', array $and_params = [])
    {
        $clean_table = str_replace(['`', "'"], '', trim($table));
        $clean_polje = str_replace(['`', "'"], '', trim($polje));

        $id_val = null;
        $updates = [];
        $params = [];

        // Prolazimo kroz rekord, čistimo ključeve i izdvajamo vrednost uslovnog polja
        foreach ($record as $key => $value) {
            $clean_key = str_replace(['`', "'"], '', trim($key));

            if ($clean_key === $clean_polje) {
                $id_val = $value;
            } else {
                $updates[] = "`$clean_key` = ?";
                $params[] = $value;
            }
        }

        if ($id_val === null || empty($updates)) return false;

        $query = "UPDATE `" . $clean_table . "` SET " . implode(', ', $updates) . " WHERE `" . $clean_polje . "` = ?";
        $params[] = $id_val;

        if (!empty($and)) {
            $query .= " " . $and;
            if (!empty($and_params)) {
                $params = array_merge($params, $and_params);
            }
        }

        return self::execute($query, $params);
    }
    public static function select_list(string $query, array $params = []): array
  {
    Logger::msg(0, "db::select_list($query) with params: " . json_encode($params, JSON_UNESCAPED_UNICODE), __FILE__, __LINE__);
      $db = self::init();
      $stmt = $db->prepare($query);
      if (!$stmt) return [];

      if (!empty($params)) {
          $stmt->execute($params);
      } else {
          $stmt->execute();
      }

      $result = $stmt->get_result();
      $data = [];

      if ($result) {
          while ($row = $result->fetch_assoc()) {
              $data[] = $row;
          }
          $result->free();
      }

      $stmt->close(); // 🚀 KLJUČ: Statement zatvoren, memorija čista!
      return $data;
  }

  public static function select_single(string $query, array $params = []): ?array
  {
      $list = self::select_list($query, $params);
      return !empty($list) ? $list[0] : null;
  }
    /**
     * Automatski INSERT na osnovu niza podataka
     * Primer: db::insert_record('korisnici', ['ime' => 'Petar', 'email' => 'pera@mail.com']);
     */
    public static function insert_record(string $table, array $data)
    {
        if (empty($data)) return null;

        // Čistimo naziv tabele od postojećih navodnika i backtick-ova
        $clean_table = str_replace(['`', "'"], '', trim($table));

        $fields = [];
        foreach ($data as $key => $value) {
            // Čistimo i svaku kolonu pojedinačno
            $clean_key = str_replace(['`', "'"], '', trim($key));
            $fields[] = "`$clean_key`";
        }

        $placeholders = array_fill(0, count($data), '?');

        $query = "INSERT INTO `" . $clean_table . "` (" . implode(", ", $fields) . ")
                  VALUES (" . implode(", ", $placeholders) . ")";

        return self::insert($query, array_values($data));
    }

    public static function insert($query, $params = array()) {
      $db = self::init();
        self::params($query, $params);
        return $db->insert_id;
    }

    public static function execute($query, $params = array()) {
        return self::params($query, $params) !== false;
    }


       /**
       * Statička metoda za automatski bekap KOMPLETNE baze podataka u ZIP arhivu.
       * Sama pronalazi sve tabele, generiše strukturu i podatke i šalje fajl na download.
       */
       public static function backup_to_zip_complete($filename = "shop_kompletna_baza_backup")
       {
           // Optimizacija memorije i vremena izvršavanja za stabilan rad
           ini_set('memory_limit', '256M');
           set_time_limit(300);

           $db = self::init();

           // 1. Automatski čitamo sve tabele koje postoje u bazi podataka
           $tables = [];
           $res_tables = $db->query("SHOW TABLES");
           if ($res_tables) {
               while ($row = $res_tables->fetch_row()) {
                   $tables[] = $row[0]; // Uzimamo naziv tabele
               }
               $res_tables->close();
           }

           // Ako je baza prazna, zaustavljamo proces
           if (empty($tables)) {
               return "Greška: Nema pronađenih tabela u bazi podataka.";
           }

           // 2. Generisanje SQL dump sadržaja za sve pronađene tabele
           $output = "-- Complete Database Dump: " . date('Y-m-d H:i:s') . "\n";
           $output .= "SET FOREIGN_KEY_CHECKS = 0;\n";
           $output .= "SET UNIQUE_CHECKS = 0;\n";
           $output .= "SET AUTOCOMMIT = 0;\n";
           $output .= "SET NAMES utf8mb4;\n\n";

           foreach ($tables as $table) {
               // Bezbedno dodavanje kosih navodnika oko imena tabele
               $table_escaped = "`" . str_replace("`", "", $table) . "`";

               // Struktura tabele (SHOW CREATE TABLE)
               $res_struct = $db->query("SHOW CREATE TABLE $table_escaped");
               if ($res_struct) {
                   $row_struct = $res_struct->fetch_assoc();
                   $output .= "-- Structure for $table_escaped\n";
                   $output .= "DROP TABLE IF EXISTS $table_escaped;\n";
                   $output .= $row_struct['Create Table'] . ";\n\n";
                   $res_struct->close();
               } else {
                   continue; // Osigurač ako tabela nestane u međuvremenu
               }

               // Podaci iz tabele (SELECT * FROM table)
               $res_data = $db->query("SELECT * FROM $table_escaped");
               if ($res_data) {
                   // PROVERA: Podatke i INSERT pišemo samo ako tabela stvarno ima zapise
                   if ($res_data->num_rows > 0) {
                       $output .= "-- Data for $table_escaped\n";

                       // Izvlačimo nazive kolona (Obavezno za siguran uvoz u phpMyAdmin)
                       $fields = $res_data->fetch_fields();
                       $column_names = [];
                       foreach ($fields as $field) {
                           $column_names[] = "`" . $field->name . "`";
                       }

                       $insert_base = "INSERT INTO $table_escaped (" . implode(", ", $column_names) . ") VALUES \n";
                       $rows_buffer = [];
                       $counter = 0;

                       while ($row = $res_data->fetch_assoc()) {
                           $values = array_map(function($val) use ($db) {
                               if ($val === null) return 'NULL';
                               return "'" . $db->real_escape_string($val) . "'";
                           }, array_values($row));

                           $rows_buffer[] = "(" . implode(", ", $values) . ")";
                           $counter++;

                           // Kada napunimo 200 redova, spajamo ih u jedan bulk INSERT
                           if ($counter >= 200) {
                               $output .= $insert_base . implode(",\n", $rows_buffer) . ";\n";
                               $rows_buffer = [];
                               $counter = 0;
                           }
                       }

                       // Zapiši ostatak iz bafera ako je preostalo redova
                       if (!empty($rows_buffer)) {
                           $output .= $insert_base . implode(",\n", $rows_buffer) . ";\n";
                       }
                       $output .= "\n";
                   }
                   $res_data->close();
               }
           }

           $output .= "COMMIT;\n";
           $output .= "SET FOREIGN_KEY_CHECKS = 1;\n";
           $output .= "SET UNIQUE_CHECKS = 1;\n";

           // 3. Definisanje putanje u namenskom folderu za arhive
           $zip_name = $filename . "_" . date('Y-m-d_H-i') . ".zip";
           $sql_file_name = $filename . ".sql";

           // Putanja koristi Vašu konstantu ROOT i DS
           $backup_dir = ROOT . DS . "arhive" . DS;

           // Ako folder "arhive" ne postoji, kreiramo ga
           if (!file_exists($backup_dir)) {
               mkdir($backup_dir, 0755, true);
           }

           $permanent_file = $backup_dir . $zip_name;

           $zip = new ZipArchive();

           // Otvaramo i kreiramo trajni ZIP fajl u "arhive" folderu
           if ($zip->open($permanent_file, ZipArchive::CREATE | ZipArchive::OVERWRITE) === TRUE) {
               $zip->addFromString($sql_file_name, $output);
               $zip->close();

               // --- AUTOMATSKO ČIŠĆENJE STARIH BEKAPA (Čuva poslednjih 10) ---
               $files = glob($backup_dir . $filename . "_*.zip");
               if (count($files) > 10) {
                   // Sortiramo fajlove od najstarijeg do najnovijeg
                   usort($files, function($a, $b) {
                       return filemtime($a) - filemtime($b);
                   });

                   // Brišemo višak fajlova dok ne ostane tačno 10 najnovijih
                   while (count($files) > 10) {
                       $oldest = array_shift($files);
                       if (file_exists($oldest)) {
                           unlink($oldest);
                       }
                   }
               }
               // --- KRAJ ČIŠĆENJA ---

               // 4. Slanje ZIP fajla direktno na download u pretraživač
               header('Content-Type: application/zip');
               header('Content-Disposition: attachment; filename="' . $zip_name . '"');
               header('Content-Length: ' . filesize($permanent_file));
               header('Pragma: no-cache');
               header('Expires: 0');

               if (ob_get_level()) {
                   ob_end_clean();
               }

               readfile($permanent_file);
               exit;
           } else {
               return "Greška: Nije moguće kreirati ZIP arhivu.";
           }
       }
       public static function get_all_backups($filename = "shop_kompletna_baza")
       {
           $backup_dir = ROOT . DS . "arhive" . DS;
           $backup_list = [];

           if (file_exists($backup_dir)) {
               // Čistimo fajl-sistemski keš kako bismo dobili tačnu veličinu i vreme
               clearstatcache(true, $backup_dir);

               // Pronalazimo sve ZIP fajlove u folderu
               $files = glob($backup_dir . $filename . "_*.zip");

               if (!empty($files) && is_array($files)) {
                   // Sortiramo ih tako da najnoviji bude prvi na listi
                   usort($files, function($a, $b) {
                       return filemtime($b) - filemtime($a);
                   });

                   foreach ($files as $file) {
                       $bytes = filesize($file);

                       // Dinamičko računanje čitljive veličine (B, KB, MB, GB)
                       if ($bytes >= 1073741824) {
                           $size = round($bytes / 1073741824, 2) . ' GB';
                       } elseif ($bytes >= 1048576) {
                           $size = round($bytes / 1048576, 2) . ' MB';
                       } elseif ($bytes >= 1024) {
                           $size = round($bytes / 1024, 2) . ' KB';
                       } else {
                           $size = $bytes . ' B';
                       }

                       $backup_list[] = [
                           'name' => basename($file),
                           'size' => $size,
                           'date' => date('d.m.Y H:i:s', filemtime($file))
                       ];
                   }
               }
           }

           return $backup_list;
       }
       /**
        * Bezbedno preuzimanje izabranog ZIP bekapa sa servera
        * db::download_backup("shop_kompletna_baza_backup_2026-06-20_09-58.zip");
        */
       public static function download_backup(string $filename): void
       {
           // Bezbednosna provera: Uzimamo isključivo ime fajla, sprečavamo Directory Traversal (../)
           $clean_filename = basename($filename);
           $filepath = ROOT . DS . "arhive" . DS . $clean_filename;

           if (!empty($clean_filename) && file_exists($filepath)) {
               // Čišćenje izlaznog bafera da se spreči korupcija ZIP arhive
               if (ob_get_level()) {
                   ob_end_clean();
               }

               // Slanje odgovarajućih HTTP zaglavlja
               header('Content-Type: application/zip');
               header('Content-Disposition: attachment; filename="' . $clean_filename . '"');
               header('Content-Length: ' . filesize($filepath));
               header('Pragma: no-cache');
               header('Expires: 0');

               readfile($filepath);
               exit;
           } else {
               die("Greška: Zahtevani fajl ne postoji na serveru.");
           }
       }
       /**
      * Bezbedno brisanje izabranog ZIP bekapa sa diska servera
      * db::delete_backup("shop_kompletna_baza_backup_2026-06-20_09-58.zip");
      */
     public static function delete_backup(string $filename): bool
     {
         $clean_filename = basename($filename);
         $filepath = ROOT . DS . "arhive" . DS . $clean_filename;

         if (!empty($clean_filename) && file_exists($filepath)) {
             return unlink($filepath);
         }

         return false;
     }
     /**
      * Automatski DELETE na osnovu ID-ja
      * Primer: db::delete_record('kuponi', 12);
      */
     public static function delete_record(string $table, int $id): bool
     {
         $clean_table = str_replace(['`', "'"], '', trim($table));

         $query = "DELETE FROM `" . $clean_table . "` WHERE `id` = ? LIMIT 1";
         return self::execute($query, [$id]);
     }

     /**
      * Automatski brojanje redova sa bezbednom parametrizacijom
      * Primer: db::count('galerije', 'WHERE isclosed = ? AND status = ?', ['1', '0']);
      */
     public static function count(string $table, string $where = "", array $params = []): int
     {
         $clean_table = str_replace(['`', "'"], '', trim($table));

         $query = "SELECT COUNT(*) as ukupno FROM `" . $clean_table . "` " . $where;

         $res = self::select_single($query, $params);
         return (int)($res['ukupno'] ?? 0);
     }
     /**
     * Automatizovano spajanje dve tabele na osnovu zajedničkog ključa
     * Primer: db::select_join('artikli', 'kategorije', 'kategorija_id', 'WHERE t1.status = ?', ['1']);
     */
    public static function select_join(string $table1, string $table2, string $join_key, string $where = "", array $params = []): array
    {
        $t1 = str_replace(['`', "'"], '', trim($table1));
        $t2 = str_replace(['`', "'"], '', trim($table2));
        $key = str_replace(['`', "'"], '', trim($join_key));

        // t1 i t2 služe kao alijasi da ne dođe do kolizije kolona u WHERE delu
        $query = "SELECT t1.*, t2.name as " . $t2 . "_name
                  FROM `" . $t1 . "` t1
                  INNER JOIN `" . $t2 . "` t2 ON t1.`" . $key . "` = t2.`id` " . $where;

        return self::select_list($query, $params);
    }
    /**
 * Bezbedno čišćenje stringa otporno na dupli escape (Open Source Safe)
 */
public static function escape($value)
{
    if ($value === null || is_array($value) || is_object($value)) return $value;

    $db = self::init();

    // 1. DETEKCIJA: Ako string već sadrži sleševe ispred navodnika, ruter ga je već očistio
    // Radimo privremeni stripslashes da proverimo da li se string menja
    $stripped = stripslashes($value);
    if ($stripped !== $value && (strpos($value, "\'") !== false || strpos($value, '\"') !== false)) {
        // String je već eskejpovan u ruteru! Vraćamo ga tačno takvog kakav jeste.
        return $value;
    }

    // 2. Ako string nije očišćen u ruteru, čistimo ga ovde (PHP 4 do PHP 8+ kompatibilno)
    if (version_compare(PHP_VERSION, '5.0.0', '<')) {
        if (function_exists('mysql_real_escape_string')) {
            return mysql_real_escape_string($value, $db);
        }
        return addslashes($value);
    }

    return $db->real_escape_string($value);
}

    // --- LOGOVANJE ---

    private static function log_error($msg) {
        self::$erors=$msg;
        if (class_exists('Logger')) {
            Logger::msg(LOG_ERROR, $msg, __FILE__, __LINE__);
        }
    }

    private static function log_db_errors($error, $query) {
      self::$erors="";
        $message = "MySQL Error: $error | Query: $query";
        self::log_error($message);
    }

    public static function close() {
        if (self::$link) {
            if (version_compare(PHP_VERSION, '5.0.0', '<')) @mysql_close(self::$link);
            else self::$link->close();
            self::$link = null;
        }
    }
}

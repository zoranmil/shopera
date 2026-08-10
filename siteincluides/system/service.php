<?php
class Service
{
  public array $finalniIzlaz = [];

  public function sviulovi(mixed $data): mixed
  {
      // Ako nije niz (pogrešan unos), samo ga vrati nazad
      if (!is_array($data)) {
          return $data;
      }

      // 🎯 UNIVERZALNI USLOV: Detekcija paginacije bilo gde u URL-u (npr. "obuca/ostalo/page/2" ili "page/2")
      if (isset($data['url']) && is_string($data['url'])) {
          $urlClean = trim($data['url']);

          // Tražimo '/page/X' na kraju stringa ili čist 'page/X'
          if (preg_match('/(?:^|\/)page\/(\d+)$/i', $urlClean, $matches)) {
              $pageNumber = $matches[1]; // Izvlačimo broj stranice (npr. 2)

              // Uklanjamo '/page/X' iz URL-a da bismo dobili čist modul (npr. "obuca/ostalo")
              $modulName = preg_replace('/\/page\/\d+$/i', '', $urlClean);

              // Ako je URL bio samo "page/2", modul postaje prazan string, pa ga postavljamo na 'index'
              if ($modulName === '' || strtolower($modulName) === 'page/' . $pageNumber) {
                  $modulName = 'index';
              }

              return [
                  'akcija' => 'page',
                  'strana' => (string)$pageNumber,
                  'modul'  => $modulName // Sada je ovde dinamički "obuca/ostalo" ili "index"
              ];
          }
      }

      // Za sve ostale slučajeve: Šta uđe – to i vraća (netaknuto)
      return $data;
  }
    public function __construct(array $_post = [])
    {

        $page = 1;
    Logger::msg(LOG_ERROR, "Ulaz: " . json_encode( $_post), __FILE__, __LINE__);
        $_post =$this->sviulovi($_post);
        $urlCleanString = implode('/', $_post);
        // Track and extract page parameter safely
        if (isset($_post['strana'])) {
            $detectedPage = (int)$_post['strana'];
            if ($detectedPage > 1) {
                $page = $detectedPage;
                $urlCleanString = str_replace('page/' . $page, '', $urlCleanString);
            }
        }

        // Parse and clean URL segments
        $url = array_values(array_filter(
            explode('/', $urlCleanString),
            fn($seg) => trim($seg) !== ''
        ));
  Logger::msg(LOG_ERROR, "izlaz: " . json_encode( $url), __FILE__, __LINE__);
        // Handle empty URL (Home / Index page)
        if (empty($url) || strtolower($url[0]) === 'index') {

            $this->loadModule('IsIndex', $page, $url);
            return;
        }
        if (!empty($_post) &&  !empty($_post['modul']) &&  strtolower($_post['modul']) === 'index') {
          $this->loadModule('IsIndex', $page, $url);
            return;
        }


        // Convert all elements to lowercase at once for easy routing
        $urlLower = array_map('strtolower', $url);
        $totalSegments = count($urlLower);

        // PHP 8.4 dynamic routing lookup bypassing rigid match/switch
        $methodName = "handleCase{$totalSegments}";
        if (method_exists($this, $methodName)) {
            $this->$methodName($urlLower, $page);
        } else {
            // Optional: Handle URLs with 4+ segments
            Logger::msg(LOG_ERROR, "Unhandled URL depth: " . $totalSegments, __FILE__, __LINE__);
        }
    }

    private function loadModule(string $className, int $page, mixed $params = null, ?array $ostaliDelovi = null): bool
    {
        if (class_exists($className)) {
            // Instanciramo klasu (npr. new Category)
            $instancaModula = new $className($page, $params, $ostaliDelovi);

            // 🚀 USISAVANJE: Uzimamo podatke direktno iz objekta i spremamo ih u Service trezor!
            if (method_exists($instancaModula, 'getOdgovor')) {
                $this->finalniIzlaz = $instancaModula->getOdgovor();
            }
            return true;
        }
        return false;
    }

    // URL has 1 segment (e.g., ://domain.com)
    private function handleCase1(array $url, int $page): void
    {

        match ($url[0]) {
            'obuca' => $this->loadModule("Category", $page, $url),
          ///  'odeca' => $this->loadModule("ClothingCategory", $page, $url), // Example expansion
            default => $this->loadModule("PageNotFound", $page, $url)
        };
    }

    // URL has 2 segments (e.g., ://domain.com/muska)
    private function handleCase2(array $url, int $page): void
    {
        match ($url[0]) {
         'obuca' => $this->loadModule("SubCategory", $page, $url),
            default => null
        };
    }

    // URL has 3 segments (e.g., ://domain.com/muska/patike)
    private function handleCase3(array $url, int $page): void
    {
        // Your logic for 3 segments
    }
}

<script src="<?php echo SITE_ORG_URL; ?>assets/js/bootstrap.bundle.min.js"></script>

<!-- Učitavanje OpenShop AGPLv3 jezgri -->
<script src="<?php echo SITE_ORG_URL; ?>assets/js/os.js"></script>
<script src="<?php echo SITE_ORG_URL; ?>assets/js/openshop-notify.js?v=<?php echo rand(); ?>"></script>
<script src="<?php echo SITE_ORG_URL; ?>assets/specjs/os-core-engine.min.js?v=<?php echo rand(); ?>"></script><script>

// =========================================================================
// DEFINICIJA KLIJENTSKIH RUTA
// =========================================================================

const currentPath = window.SITE_ORG_URL;
  const paginationstring="page";
  const glavaStrana="<?php echo $page_data['page'] ?>";
// Registracija strana za paginaciju - Obe dele isti 'KatalogKontroler' u RAM-u!
// Paginacija (Poklapa se sa "page/1", "page/2" itd.)
window.OS_Router.addRoute(paginationstring, {
    updateName: function(params) {
        // 🚀 OVDE REAGUJEMO BEZ ČIŠĆENJA!
     console.log(`%c [Katalog] Uspešno pokrenut update za stranu ${params.strana}!`, "color: #28a745; font-weight: bold;");
    }
});
// Jedinstveni handler za  kretanje kroz istoriju brauzera
window.HistoryManager.setChangeHandler(async function(state) {
    console.log("[OS_System] Istorija aktivirana za: " + state.path);
    await window.OS_System.navigate(state.path, false);
});

</script>
    <script>
        window.SITE_ORG_URL ='<?php echo SITE_ORG_URL; ?>';
        window.VERSION = '<?php echo rand(); ?>';
        const page_Current="<?php echo $page_data['page'] ?>";
        window._P = (key) => key;
  </script>


    <?php include  ROOT.DS.'temlate/footer/layouts.php'; ?>

<script src="<?php echo SITE_ORG_URL; ?>assets/specjs/os-boot.js?v=<?php echo rand(); ?>"></script>
  </body>
  </html>

/**
 * OPENSHOP ADMIN MODULE MANAGER
 * IQ 185 Logic: "Siročad postaju gazde" (Fallback ruting)
 */
class AdminModuleManager {
    constructor(flatPluginsArray) {
        this.allPlugins = flatPluginsArray;
        this.menuTree = [];
        this.buildHierarchy();
    }

    /**
     * 🚀 HIRURŠKI PRESEK: Pretvara ravnu listu iz baze u stablo (Tree)
     */
    buildHierarchy() {
        const allowedIds = this.allPlugins.map(p => parseInt(p.id));
        const children = {};
        const roots = [];

        // 1. Grupisanje dece po roditeljima
        this.allPlugins.forEach(p => {
            const parentId = parseInt(p.parent_id);
            if (parentId > 0) {
                if (!children[parentId]) children[parentId] = [];
                children[parentId].push(p);
            }
        });

        // 2. Primena tvoje legendarne logike: "Ako roditelj nije dozvoljen, dete postaje Root"
        this.allPlugins.forEach(p => {
            const parentId = parseInt(p.parent_id);

            if (parentId === 0 || !allowedIds.includes(parentId)) {
                // Ovaj modul je ili pravi koren, ili mu je roditelj zabranjen
                p.sub_modules = children[p.id] || [];
                roots.push(p);
            }
        });

        this.menuTree = roots;
        console.log("%c[OS Admin] Menu Tree Constructed.", "color: #10b981; font-weight: bold;");
    }

    /**
     * Renderuje sidebar HTML koristeći tvoju "2-u-1" logiku
     */
    renderSidebar() {
        let html = "";
        this.menuTree.forEach(module => {
            if (module.sub_modules.length > 0) {
                html += this.template2in1(module);
            } else {
                html += this.templateSingle(module);
            }
        });
        OS('#side-menu').html(html);
    }

    templateSingle(m) {
        return `<li><a href="${m.plugin_dir}"><i class="os-icon"></i> ${m.title}</a></li>`;
    }

    template2in1(m) {
        let subHtml = m.sub_modules.map(sub => `<li><a href="${sub.plugin_dir}">${sub.title}</a></li>`).join('');
        return `<li>
            <a href="javascript:void(0)" class="has-arrow">${m.title}</a>
            <ul>${subHtml}</ul>
        </li>`;
    }
}

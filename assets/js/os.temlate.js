/**
 * OPENSHOP FRAMEWORK - TEMPLATE ENGINE v1.0
 * Hirurški render podataka u HTML (Zero-jQuery)
 */
 /**
  * OSTemplate v1.1.0
  * Lightweight template engine for dynamic HTML rendering.
  */
  /**
  * OSTemplateEngine v1.2.0
  * Atomic Component-based Rendering Engine
  */
 class OSTemplateEngine {
     constructor() {
         this.templates = {}; // Registar šablona (sekcija)
     }

     /**
      * Registruje šablon pod određenim imenom (npr. 'hero', 'product_grid')
      */
     addTemplate(name, html) {
         this.templates[name] = html;
     }

     /**
      * Renderuje jednu komponentu/sekciju sa podacima
      */
     renderSection(name, data) {
         let tpl = this.templates[name];
         if (!tpl) {
             console.warn(`Template "${name}" not found.`);
             return '';
         }

         let output = tpl;

         // 1. Handle Loops [[#key]]...[[/key]]
         for (let key in data) {
             if (Array.isArray(data[key])) {
                 const loopRegex = new RegExp('\\[\\[#' + key + '\\]\\]([\\s\\S]*?)\\[\\[\\/' + key + '\\]\\]', 'g');
                 output = output.replace(loopRegex, (match, subTemplate) => {
                     return data[key].map(item => this.renderRaw(subTemplate, item)).join('');
                 });
             }
         }

         // 2. Handle Simple Variables [[key]]
         return this.renderRaw(output, data);
     }

     /**
      * Pomoćna funkcija za zamenu prostih varijabli bez obzira na šablon
      */
     renderRaw(html, data) {
         let out = html;
         for (let key in data) {
             if (!Array.isArray(data[key])) {
                 let regex = new RegExp('\\[\\[' + key + '\\]\\]', 'g');
                 out = out.replace(regex, data[key] !== null && data[key] !== undefined ? data[key] : '');
             }
         }
         return out;
     }

     /**
      * GLAVNA FUNKCIJA: Renderuje celu stranicu na osnovu JSON strukture
      */
     renderPage(pageConfig) {
         // pageConfig je niz sekcija: [{ type: 'header', data: {...} }, { type: 'hero', data: {...} }]
         if (!Array.isArray(pageConfig)) return '';

         return pageConfig.map(section => {
             return this.renderSection(section.type, section.data);
         }).join('');
     }
 }
        class OSAtomicEngine {
            constructor() {
                this.templates = {};
            }

            addTemplate(name, html) {
                this.templates[name] = html;
            }
            /**
             * Briše sadržaj određene sekcije
             */
            clearSection(sectionName) {
                const container = document.querySelector(`[data-os-section="${sectionName}"]`);
                if (container) {
                    container.innerHTML = '';
                    this.activeSections.delete(sectionName);
                }
            }

            /**
             * Briše SVE sekcije (osim onih koje želiš da ostanu, npr. 'menu')
             */
            clearAll(except = []) {
                const allContainers = document.querySelectorAll('[data-os-section]');
                allContainers.forEach(container => {
                    const name = container.getAttribute('data-os-section');
                    if (!except.includes(name)) {
                        container.innerHTML = '';
                        this.activeSections.delete(name);
                    }
                });
            }

            async hydrate(sectionName, apiUrl, onComplete = null) {
                const container = document.querySelector(`[data-os-section="${sectionName}"]`);
                if (!container) return;

                // Opciono: Možeš staviti "loader" dok čekaš API
                // container.innerHTML = '<div class="loader"></div>';

                try {
                    const response = await fetch(apiUrl);
                    const data = await response.json();
                    const html = this.renderSection(sectionName, data);

                    container.innerHTML = html;
                    this.activeSections.add(sectionName);

                    if (onComplete) onComplete(container, data);
                } catch (err) {
                    console.error(`Greška:`, err);
                }
            }
            /**
             * GLAVNA LOGIKA: Povlači podatke i odmah renderuje u placeholder
             */
            async hydrate(sectionName, apiUrl, onComplete = null) {
                try {
                    const response = await fetch(apiUrl);
                    const data = await response.json();

                    // Renderujemo HTML koristeći postojeću renderSection logiku
                    const html = this.renderSection(sectionName, data);

                    // Pronalazimo placeholder i odmah ga punimo
                    const container = document.querySelector(`[data-os-section="${sectionName}"]`);
                    if (container) {
                        container.innerHTML = html;

                        // Ako imamo callback (npr. da upalimo Swiper)
                        if (onComplete) onComplete(container, data);
                    }
                } catch (err) {
                    console.error(`Greška pri učitavanju sekcije ${sectionName}:`, err);
                }
            }

            renderSection(name, data) {
                let tpl = this.templates[name];
                if (!tpl) return '';

                let output = tpl;
                // Loops [[#key]]
                for (let key in data) {
                    if (Array.isArray(data[key])) {
                        const loopRegex = new RegExp('\\[\\[#' + key + '\\]\\]([\\s\\S]*?)\\[\\[\\/' + key + '\\]\\]', 'g');
                        output = output.replace(loopRegex, (match, sub) => {
                            return data[key].map(item => this.renderRaw(sub, item)).join('');
                        });
                    }
                }
                return this.renderRaw(output, data);
            }

            renderRaw(html, data) {
                let out = html;
                for (let key in data) {
                    if (!Array.isArray(data[key])) {
                        let regex = new RegExp('\\[\\[#' + key + '\\]\\]', 'g'); // Podržava [[#ključ]] ili [[ključ]]
                        let regex2 = new RegExp('\\[\\[' + key + '\\]\\]', 'g');
                        out = out.replace(regex, data[key]).replace(regex2, data[key]);
                    }
                }
                return out;
            }
        }
/**
 * OPENSHOP FRAMEWORK - HISTORY & CONTENT MANAGER v1.5
 * Arhitektura: Zoran Milićević & Google AI Collaboration
 * Fokus: SPA Transplantacija, Script Tracking & UI Feedback
 */
 /**
  * OSHistory v1.2.0
  * Custom SPA Navigation Engine for OpenShop
  */
 class OSHistory {
     constructor() {
         this.activeScripts = []; // Registry of "live" scripts injected via AJAX
         this.isNavigating = false;
     }

     /**
      * MAIN NAVIGATION: Changes page content without a full reload
      */
     async navigate(url, updatePushState = true) {
         if (this.isNavigating) return;
         this.isNavigating = true;

         // 1. UI FEEDBACK: Let the user know the engine is working
         if (typeof OS.notify !== 'undefined') OS.notify.wait(_P('Loading...'));

         try {
             // 2. AJAX CALL: Requesting a JSON package from the PHP backend
             const data = await new Promise((resolve, reject) => {
                 OS.ajax({
                     url: url,
                     dataType: 'json',
                     headers: { 'X-Requested-With': 'XMLHttpRequest' },
                     success: resolve,
                     error: (xhr, status, err) => reject(err)
                 });
             });

             // 3. MEMORY PROTECTION: Clear old modules before injecting new ones
             this.cleanup();

             // 4. SURGICAL DOM REPLACEMENT: Swap only specific containers (sections)
             if (data.sections && typeof data.sections === 'object') {
                 for (let selector in data.sections) {
                     let el = document.querySelector(selector);
                     if (el) {
                         // Using OS().html() to trigger scripts within the new HTML
                         OS(el).html(data.sections[selector]);
                     }
                 }
             }

             // 5. HISTORY & TITLE: Sync the URL and metadata in the browser
             if (updatePushState) {
                 window.history.pushState({ path: url }, data.title || document.title, url);
             }
             if (data.title) document.title = data.title;

             // 6. MODULAR INJECTION: If PHP sends a new JS controller/module
             if (data.js && window.OS_Router) {
                 this.injectModule(data.js, data.customPath);
             }

             // Optional: Scroll to top after navigation
             window.scrollTo({ top: 0, behavior: 'smooth' });

             console.log(`%c[OS History] Success: ${url}`, "color: #10b981; font-weight: bold;");

         } catch (e) {
             console.error("[OS History] Critical Failure. Falling back to native reload.", e);
             // 🚀 SELF-HEALING: If SPA fails, revert to standard browser loading
             window.location.href = url;
         } finally {
             this.isNavigating = false;
             if (typeof OS.notify !== 'undefined') OS.notify.closeWait();
         }
     }

     /**
      * CLEANUP: Removes script tags to prevent Memory Leaks
      */
     cleanup() {
         this.activeScripts.forEach(scriptEl => {
             if (scriptEl && scriptEl.parentNode) {
                 scriptEl.parentNode.removeChild(scriptEl);
             }
         });
         this.activeScripts = [];

         // Bonus: Clear any global observers or timeouts here if necessary
         console.log("%c[OS History] Memory Purged.", "color: #ef4444;");
     }

     /**
      * INJECT: Injects a new module and re-initializes the Router
      */
     injectModule(fileName, customPath) {
         const cleanName = fileName.replace(/\.js$/i, '');

         // Path logic: PHP path first, fallback to admin directory
         const root = typeof window.APPL_DIR !== 'undefined' ? window.APPL_DIR : '';
         const path = customPath || (root + '/views/admin_modules/');

         window.OS_Router._loadScript(cleanName, path)
             .then(() => {
                 // Find the injected tag to register it for later cleanup
                 const s = document.querySelector(`script[src*="${cleanName}.js"]`);
                 if (s) this.activeScripts.push(s);

                 // Re-initialize router for the new context
                 window.OS_Router.reinit();
             })
             .catch(err => console.error("[OS History] Module injection failed:", err));
     }
 }

// Globalni export
window.OS_History = new OSHistory();

// 🚀 POPSTATE: Rešava Back/Forward dugme u browseru
window.onpopstate = function(e) {
    if (e.state && e.state.path) {
        window.OS_History.navigate(e.state.path, false);
    }
};

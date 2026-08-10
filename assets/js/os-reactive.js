/**
 * OS.Store v1.0.0
 * Lightweight reactive state management using Native Proxy.
 */

 OS.Store = function(initialData, options = {}) {
     const listeners = {};

     // 1. Definišemo funkciju za bind-ovanje
     const bindElements = function(container) {
         const root = OS(container);

         // One-way: data-os-bind
         root.find('[data-os-bind]').each(function() {
             const key = OS(this).attr('data-os-bind');
             if (!listeners[key]) listeners[key] = [];
             listeners[key].push({ el: this, type: 'text' });
         });

         // Two-way: data-os-model
         root.find('[data-os-model]').each(function() {
             const $el = OS(this);
             const key = $el.attr('data-os-model');
             if (!listeners[key]) listeners[key] = [];
             listeners[key].push({ el: this, type: 'value' });

             // Update proxy when input changes
             $el.on('input change', (e) => {
                 proxy[key] = e.target.value;
             });
         });
     };

     // 2. Kreiramo Proxy
     const proxy = new Proxy(initialData, {
         get(target, key) {
             // Ako tražimo bindElements, vrati funkciju
             if (key === 'bindElements') return bindElements;
             return target[key];
         },
         set(target, key, value) {
             target[key] = value;
             if (listeners[key]) {
                 listeners[key].forEach(item => {
                     const $item = OS(item.el);
                     if (item.type === 'value') {
                         if ($item.val() !== value) $item.val(value);
                     } else {
                         $item.html(value);
                     }
                 });
             }
             if (options.watch && options.watch[key]) options.watch[key](value, target);
             return true;
         }
     });

     return proxy;
 };

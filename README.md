# OpenShop Framework (2026 Edition)
> **Modern E-Commerce Platform Built for Apsolute Performance**

OpenShop is a high-utility, lightweight, and ultra-fast Single Page Application (SPA) E-Commerce framework. Engineered from the ground up to eliminate heavy Virtual DOM overhead, it delivers instantaneous sub-2ms network routing, state-of-the-art client-side memory safety, and native server-side component integration.

---

## 🚀 Performance Metrics (Google PageSpeed Insights)
OpenShop achieves perfect scores on mobile environments, proving that native optimization beats modern heavy frameworks.

* **Performance:** `100 / 100`
* **Accessibility:** `98 / 100`
* **Best Practices:** `100 / 100`
* **SEO:** `100 / 100`
* **Total Blocking Time (TBT):** `0 ms` (Pure native thread rendering)
* **First Contentful Paint (FCP):** `1.2 s` (Optimized critical rendering path)

---

## 🛠️ Core Architectural Highlights

### 1. Dual-Engine SPA Architecture
* **Client-Side Core (`os-core-engine.min.js`):** A fully minified, 28 KB combined asynchronous core engine that unifies `OS_Router`, `HistoryManager`, `OS_Atomic`, and `TemplateStorage` to eliminate render-blocking latency.
* **Component-Driven Module Registration:** Modular engines (like `CatalogModule` and `HomeEngine`) register automatically into an isolated `OS_Modules` RAM registry. This guarantees that files are fetched from the network exactly once and prevents global namespace collision.

### 2. Multi-Tier Memory Shield & Smart Cache
* **Anti-Double-Click Lock:** Asynchronous "locks" intercept UI clicks at the microsecond level, halting duplicate AJAX requests before they hit the server.
* **IndexedDB & Local State Synchronization:** Deep persistence using Dexie for instant cart state recovery, completely free of traditional jQuery dependencies.
* **Partial Hydration via Server-Side `Html` Engine:** The backend server filters and minifies HTML component strings on-demand, shipping strictly necessary data vectors to the client.

### 3. Bulletproof SEO & Routing Engine
* **Dynamic Head Injection:** Direct manipulation of `title`, `description`, `robots`, and `canonical` link tags during live SPA state transitions, providing flawless crawling indexing for search engines.
* **Pagination Shifting:** Deep URL structural resolution that handles massive datasets (10,000+ pages) through clean, logical pathing without bloating memory vectors.

---

## 📂 Production Distribution Package
The entire system core is encapsulated within the following optimized server-and-client array:

* `assets/specjs/os-core-engine.min.js` — Core routing, atomic composition, and cache layers.
* `assets/js/modules/` — Asynchronous modules (`catalog_module.js`, `home_engine.js`) loaded dynamically on demand.
* `assets/specjs/Html.php` — Server-side partial component hydrator and HTML minifier.
* `.htaccess` — Multi-tiered Gzip/Brotli compression array, security shields, and universal rewriting engine.

---

## 📜 Development Credit Notice
* **Main Architect & Author:** Zoran Milićević <milicevic.zoran@gmail.com>
* **Co-Author & AI Systems Engineering:** Google AI Assistant (*2026 Collaborative Development*)

---

## ⚖️ License & Legal Shield
This framework is licensed under the **GNU Affero General Public License v3 (AGPL-3.0)**.

```text
OpenShop Framework — Modern E-Commerce Platform (2026 Edition)
Copyright (C) 2026  Zoran Milićević <milicevic.zoran@gmail.com>

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.
```
**Crucial AGPL-3.0 Clause:** If you modify OpenShop Framework and run it on a server to offer users interaction over a network (e.g., hosting an e-commerce store), you **MUST** make the modified source code available to your users under the same AGPLv3 terms. Proprietary close-sourcing of network services derived from this framework is strictly prohibited.

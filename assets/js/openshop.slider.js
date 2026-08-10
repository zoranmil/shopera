/**
 * OPENSHOP SLIDER ENGINE v5.0
 * Arhitektura: Zoran Milićević & Google AI Collaboration
 * Karakteristike:
 * - loop: false podrška (bez praznog hoda)
 * - Mouse Drag & Touch Swipe unificiran sistem
 * - Memory-Safe event listeners
 * - OnMove State Emission
 */
 if (!window.OS_Modules) {
    window.OS_Modules = {};
}
if (!window.OS_Modules.Slider) {
window.OS_Modules.Slider =class OSSlider {
    constructor(el, options = {}) {
        this.container = OS(el);

        if (!this.container.length) return;

        this.slides = this.container.find('.os-slide-div');
        this.total = this.slides.length;
        this.currentIndex = 0;
        this.progressTimer = null;

        // Interna stanja za Drag
        this.isMouseDown = false;
        this.startX = 0;

        // 🎯 LOGIKA: loop: false (zadnji je zadnji), delay: brzina
        this.config = {
            loop: true,
            delay: 6000,
            swipeThreshold: 70,
            onMove: null,
            ...options
        };

        this.init();
    }

    init() {
        this.createDots();
        this.bindEvents();
        this.bindTouchEvents();
        this.bindMouseEvents();
        this.updateUI();
    }
    destroy() {
        console.log("[OSSlider -> Destroy] Gasim slajder, skidam osluškivače i oslobađam CPU/GPU.");

        // 1. Zaustavljamo aktivne animacije i progress bar tajmere momentalno
        this.stop();

        const el = this.container.get(0);
        if (el) {
            // 2. Hirurško uklanjanje inline stilova i kursora sa kontejnera
            this.container.css('cursor', '').off(); // .off() briše click, mouseenter, mouseleave iz bindEvents()

            // 3. Pošto su touch događaji vezani direktno preko addEventListener-a, čistimo ih kloniranjem čvora
            // Ovo je najbrži i najsigurniji SPA trik koji briše sve listener-e sa samog elementa bez čuvanja referenci
            const noviKlon = el.cloneNode(true);
            if (el.parentNode) {
                el.parentNode.replaceChild(noviKlon, el);
            }
        }

        // 4. Zaštitno nuliranje referenci u RAM-u da Garbage Collector obriše objekat
        this.container = null;
        this.slides = null;
        this.dots = null;
        this.config = null;
    }
    stop() {
        if (this.progressTimer) cancelAnimationFrame(this.progressTimer);
        // Resetujemo progres bar na nulu pri svakom stopu
        this.container.find('.os-slider-progress').css('width', '0%');
    }

    createDots() {
        const dotsWrap = this.container.find('.slider-dots');
        let html = '';
        for (let i = 0; i < this.total; i++) html += `<div class="dot" data-index="${i}"></div>`;
        dotsWrap.html(html);
        this.dots = dotsWrap.find('.dot');
    }

    updateUI() {
        this.stop();

        // 1. HIRURŠKI RESET STILOVA
        this.slides.each(function() {
            OS(this).find('.title, .desc, .sub-desc, .action-group, .content-box, img').css({
                opacity: '', transform: '', transition: '', filter: ''
            });
        });

        this.slides.removeClass('active');
        this.dots.removeClass('active');

        const activeSlide = OS(this.slides.get(this.currentIndex));
        activeSlide.addClass('active');

        if(this.dots.get(this.currentIndex)) {
            OS(this.dots.get(this.currentIndex)).addClass('active');
        }

        // 2. Pokretanje scene
        const sceneName = activeSlide.attr('data-os-scene');
        if (sceneName && window.OSSliderScenes[sceneName]) {
            window.OSSliderScenes[sceneName](activeSlide);
        }

        // 3. Emitovanje stanja (onMove & Trigger)
        const state = {
            index: this.currentIndex,
            total: this.total,
            element: activeSlide.get(0),
            scene: sceneName
        };

        if (typeof this.config.onMove === 'function') this.config.onMove(state);
        this.container.trigger('osSlider:changed', state);

        // 🚀 "ZID" LOGIKA: Ako nije loop, na poslednjem slajdu ne pokrećemo tajmer za sledeći
        if (!this.config.loop && this.currentIndex === this.total - 1) {
            return;
        }

        this.startProgressBar();
    }

    move(dir = 'next') {
        if (dir === 'next') {
            // Ako je loop false i stigli smo do kraja, "udari u zid"
            if (!this.config.loop && this.currentIndex === this.total - 1) return;
            this.currentIndex = (this.currentIndex + 1) % this.total;
        } else {
            // Ako je loop false i na početku smo, ne idi nazad
            if (!this.config.loop && this.currentIndex === 0) return;
            this.currentIndex = (this.currentIndex - 1 + this.total) % this.total;
        }
        this.updateUI();
    }

    startProgressBar() {
        const bar = this.container.find('.os-slider-progress');
        let start = null;
        this.stop();

        if (this.config.loop || this.currentIndex < this.total - 1) {
            const animate = (timestamp) => {
                if (!start) start = timestamp;
                const progress = timestamp - start;
                const pct = Math.min((progress / this.config.delay) * 100, 100);

                bar.css('width', pct + '%');

                if (pct < 100) {
                    this.progressTimer = requestAnimationFrame(animate);
                } else {
                    this.move('next');
                }
            };
            this.progressTimer = requestAnimationFrame(animate);
        }
    }

    bindMouseEvents() {
        const el = this.container.get(0);
        if (!el) return;

        const onMouseMove = (e) => {
            if (!this.isMouseDown) return;
            e.preventDefault();
        };

        const onMouseUp = (e) => {
            if (!this.isMouseDown) return;
            this.isMouseDown = false;
            this.container.css('cursor', 'grab');

            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);

            let diff = this.startX - e.clientX;
            if (Math.abs(diff) > this.config.swipeThreshold) {
                this.move(diff > 0 ? 'next' : 'prev');
            } else {
                this.startProgressBar();
            }
        };

        el.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;
            this.isMouseDown = true;
            this.startX = e.clientX;
            this.stop();
            this.container.css('cursor', 'grabbing');
            window.addEventListener('mousemove', onMouseMove);
            window.addEventListener('mouseup', onMouseUp);
        });
    }

    bindTouchEvents() {
        let xDown = null;
        const el = this.container.get(0);

        el.addEventListener('touchstart', (e) => {
            xDown = e.touches[0].clientX;
            this.stop();
        }, {passive: true});

        el.addEventListener('touchend', (e) => {
            if (!xDown) return;
            let xDiff = xDown - e.changedTouches[0].clientX;

            if (Math.abs(xDiff) > this.config.swipeThreshold) {
                this.move(xDiff > 0 ? 'next' : 'prev');
            } else {
                this.startProgressBar();
            }
            xDown = null;
        }, {passive: true});
    }

    bindEvents() {
        this.container.on('click', '.os-next', () => this.move('next'));
        this.container.on('click', '.os-prev', () => this.move('prev'));
        this.container.on('click', '.dot', (e) => {
            this.currentIndex = parseInt(OS(e.target).attr('data-index'));
            this.updateUI();
        });

        this.container.on('mouseenter', () => this.stop());
        this.container.on('mouseleave', () => {
            // Nastavi samo ako loop dozvoljava ili nismo na kraju
            if (this.config.loop || this.currentIndex < this.total - 1) {
                this.startProgressBar();
            }
        });
    }
}
OS.prototype.Slider = function(options) {
      return this.each(function() {
          new window.OS_Modules.Slider(this, options);
      });
  };
}

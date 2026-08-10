/**
 * OSUniGallery - Univerzalni OpenShop Plugin za Galerije proizvoda preko HTML-a
 */
class OSUniGallery {
    constructor(target, options = {}) {
        if (typeof target === 'string') {
            this.targetSelector = target;
        } else if (target instanceof HTMLElement) {
            if (!target.id) {
                target.id = 'os_uni_gallery_' + Math.random().toString(36).substr(2, 9);
            }
            this.targetSelector = '#' + target.id;
        }

        this.$target = null;
        this.currentActiveIndex = 0;

        this.settings = Object.assign({
            arrowsType: 1, // 1 = strelice dole, 2 = strelice na velikoj slici
            ids: [],
            images: [],
            org: [],
            popap: []
        }, options);

        this.swiperInstance = null;
        this.isActive = false;

        this.init();
    }

    init() {
        if (this.isActive) return;

        this.$target = document.querySelector(this.targetSelector);
        if (!this.$target) return;
        if (!this.settings.org || !this.settings.org.length) return;

        this.renderHTML();

        const thumbsElement = this.$target.querySelector('.swiper-thumbs-gallery');
        if (thumbsElement && typeof OSProductSwiper !== 'undefined') {
            const swiperConfig = {
                slidesPerView: 4,
                spaceBetween: 10,
                loop: false,
                autoplay: false
            };

            if (this.settings.arrowsType === 1) {
                swiperConfig.navigation = {
                    nextEl: `${this.targetSelector} .swiper-thumbs-gallery .os-gallery-btn-next`,
                    prevEl: `${this.targetSelector} .swiper-thumbs-gallery .os-gallery-btn-prev`,
                };
            }

            // Unutar Vaše init() metode u OSUniGallery.js fajlu:

          const thumbsElement = this.$target.querySelector('.swiper-thumbs-gallery');
          if (thumbsElement && typeof OSProductSwiper !== 'undefined') {

              // Prvo računamo širinu ekrana u trenutku učitavanja
              const windowWidth = window.innerWidth;
              let slidesCount = 4; // Podrazumevano za desktop

              // Pravimo jednostavan i stabilan breakpoint za mobilne ekrane
              if (windowWidth < 576) {
                  slidesCount = 2; // Na telefonima prikazujemo samo 2 sličice u redu (ostale idu u swipe)
              } else if (windowWidth < 768) {
                  slidesCount = 3; // Na tabletima prikazujemo 3 sličice
              }

              // Konfiguracija za Swiper karusel sa dinamičkim brojem slika
              const swiperConfig = {
                  slidesPerView: slidesCount,
                  spaceBetween: 10,
                  loop: false,
                  autoplay: false
              };

              if (this.settings.arrowsType === 1) {
                  swiperConfig.navigation = {
                      nextEl: `${this.targetSelector} .swiper-thumbs-gallery .os-gallery-btn-next`,
                      prevEl: `${this.targetSelector} .swiper-thumbs-gallery .os-gallery-btn-prev`,
                  };
              }

              this.swiperInstance = new OSProductSwiper(thumbsElement, swiperConfig);

              // Dinamički prilagođavamo i CSS širinu slajdova unutar wrapper-a na osnovu izračunatih slika
              const $slides = this.$target.querySelectorAll('.swiper-thumbs-gallery .swiper-slide');
              $slides.forEach(slide => {
                  slide.style.width = `calc(${100 / slidesCount}% - 8px)`;
              });
          }

        }

        const firstSlide = this.$target.querySelector('.swiper-slide');
        if (firstSlide) firstSlide.classList.add('swiper-slide-thumb-active');

        this.ensurePopupHTML();
        this.updateArrowsState();
        this.bindEvents();

        this.isActive = true;
    }

    renderHTML() {
        // FUNKCIJA ZA SIGURNO PRETVARANJE U NIZ (Ako je string sa zarezima, pravi niz)
        const normalizujUNiz = (podatak) => {
            if (!podatak) return [];
            if (Array.isArray(podatak)) return podatak;
            if (typeof podatak === 'string') {
                // Ako string sadrži zareze, raseci ga na tačnim mestima
                if (podatak.indexOf(',') !== -1) {
                    return podatak.split(',').map(item => item.trim());
                }
                return [podatak.trim()];
            }
            return [podatak];
        };

        // Sigurna konverzija svih ulaznih podataka u čiste nizove slika
        const ids = normalizujUNiz(this.settings.ids);
        const orgs = normalizujUNiz(this.settings.org);
        const images = this.settings.images ? normalizujUNiz(this.settings.images) : orgs;
        const popaps = this.settings.popap ? normalizujUNiz(this.settings.popap) : orgs;

        // Ako nemamo nijednu glavnu sliku nakon provere, stavljamo placeholder da kod ne pukne
        const initialOrg = orgs[0] || 'placeholder.jpg';
        const initialId = ids[0] || '';
        const initialPopup = popaps[0] || initialOrg;

        // Dinamičko generisanje donjih sličica kroz petlju (sada ide kroz 100% čist niz)
        let thumbSlidesHTML = '';
        for (let i = 0; i < orgs.length; i++) {
            const currentId = ids[i] || initialId;
            const thumbImg = images[i] || orgs[i];
            const orgImg = orgs[i];
            const popupImg = popaps[i] || orgImg;

            thumbSlidesHTML += `
                <div class="swiper-slide" style="flex-shrink: 0; width: calc(25% - 8px); margin-right: 10px;">
                    <a href="#" data-index="${i}" data-id="${currentId}" data-org="${orgImg}" data-popup="${popupImg}">
                        <img src="${thumbImg}" alt="Sličica ${i + 1}" style="width: 100%; display: block; cursor: pointer;">
                    </a>
                </div>
            `;
        }

        const mainArrowsHTML = this.settings.arrowsType === 2 ? `
            <div class="os-gallery-btn-prev">❮</div>
            <div class="os-gallery-btn-next">❯</div>
        ` : '';

        const thumbArrowsHTML = this.settings.arrowsType === 1 ? `
            <div class="os-gallery-btn-prev">❮</div>
            <div class="os-gallery-btn-next">❯</div>
        ` : '';

        // Sklapanje i upisivanje gotovog HTML-a u roditeljski kontejner
        this.$target.innerHTML = `
            <div class="os-uni-gallery-container">
                <div class="os-uni-main-display" data-id="${initialId}" data-popup="${initialPopup}" style="cursor: zoom-in;">
                    <img src="${initialOrg}" alt="Glavna slika" class="img-fluid">
                    ${mainArrowsHTML}
                </div>
                <div class="swiper swiper-thumbs-gallery ${this.settings.arrowsType === 1 ? 'has-arrows' : ''}" style="margin-top: 15px; overflow: hidden; width: 100%;">
                    <div class="swiper-wrapper" style="display: flex; flex-wrap: nowrap; transition-property: transform; transition-duration: 300ms;">
                        ${thumbSlidesHTML}
                    </div>
                    ${thumbArrowsHTML}
                </div>
            </div>
        `;
    }


    updateArrowsState() {
        const prevBtn = this.$target.querySelector('.os-gallery-btn-prev');
        const nextBtn = this.$target.querySelector('.os-gallery-btn-next');
        if (!prevBtn || !nextBtn) return;

        const total = this.settings.org.length;

        if (this.settings.arrowsType === 2) {
            this.currentActiveIndex === 0 ? prevBtn.classList.add('os-gallery-btn-disabled') : prevBtn.classList.remove('os-gallery-btn-disabled');
            this.currentActiveIndex >= total - 1 ? nextBtn.classList.add('os-gallery-btn-disabled') : nextBtn.classList.remove('os-gallery-btn-disabled');
        } else {
            const currentCarouselIndex = this.swiperInstance ? this.swiperInstance.currentIndex : 0;
            currentCarouselIndex === 0 ? prevBtn.classList.add('os-gallery-btn-disabled') : prevBtn.classList.remove('os-gallery-btn-disabled');
            currentCarouselIndex >= total - 4 ? nextBtn.classList.add('os-gallery-btn-disabled') : nextBtn.classList.remove('os-gallery-btn-disabled');
        }
    }

    setActiveImage(index) {
      const total = this.settings.org.length;
      if (index < 0 || index >= total) return;

      this.currentActiveIndex = index;

      const nextOrg = this.settings.org[index];
      const nextPopup = this.settings.popap[index] || nextOrg;
      const nextId = this.settings.ids[index] || '';

      const $mainContainer = OS(`${this.targetSelector} .os-uni-main-display`);
      const $mainImg = $mainContainer.find('img');

      // 1. Dodajemo klasu za animaciju (slika blago bledi)
      $mainImg.addClass('os-img-changing');

      // 2. Čekamo kratko da se animacija pokrene, pa menjamo atribute
      setTimeout(() => {
          $mainContainer.attr('data-id', nextId);
          $mainContainer.attr('data-popup', nextPopup);
          $mainImg.attr('src', nextOrg);

          // Uklanjamo klasu i slika se nežno vraća u pun sjaj
          $mainImg.removeClass('os-img-changing');
      }, 100);

      // Ostatak Vašeg koda za menjanje aktivne klase dole i pomeranje karusela...
      const $slides = OS(`${this.targetSelector} .swiper-slide`);
      $slides.removeClass('swiper-slide-thumb-active');
      $slides.eq(index).addClass('swiper-slide-thumb-active');

      if (this.swiperInstance) {
          const currentCarouselIndex = this.swiperInstance.currentIndex;
          if (index >= currentCarouselIndex + 4) {
              this.swiperInstance.goToSlide(index - 3);
          } else if (index < currentCarouselIndex) {
              this.swiperInstance.goToSlide(index);
          }
      }

      this.updateArrowsState();
  }


    bindEvents() {
        const self = this;

        OS().live('click', `${this.targetSelector} .swiper-thumbs-gallery .swiper-slide a`, function(e) {
            e.preventDefault();
            const index = parseInt(OS(this).attr('data-index'), 10);
            self.setActiveImage(index);
        });

        if (this.settings.arrowsType === 2) {
            OS().live('click', `${this.targetSelector} .os-uni-main-display .os-gallery-btn-next`, function(e) {
                e.stopPropagation();
                self.setActiveImage(self.currentActiveIndex + 1);
            });

            OS().live('click', `${this.targetSelector} .os-uni-main-display .os-gallery-btn-prev`, function(e) {
                e.stopPropagation();
                self.setActiveImage(self.currentActiveIndex - 1);
            });
        }

        if (this.settings.arrowsType === 1 && this.swiperInstance) {
            const originalGoTo = this.swiperInstance.goToSlide;
            this.swiperInstance.goToSlide = function(index, animate) {
                originalGoTo.call(this, index, animate);
                self.updateArrowsState();
            };
        }

        OS().live('click', `${this.targetSelector} .os-uni-main-display img`, function() {
            const popupSrc = OS(this).closest('.os-uni-main-display').attr('data-popup');
            OS('.os-uni-popup-img').attr('src', popupSrc);
            OS('#osUniAutoPopup').addClass('is-open');
        });

        OS().live('click', '.os-uni-popup-close', function() { OS('#osUniAutoPopup').removeClass('is-open'); });
        OS().live('click', '#osUniAutoPopup', function(e) { if (e.target === this) OS('#osUniAutoPopup').removeClass('is-open'); });
    }

    ensurePopupHTML() {
        if (!document.getElementById('osUniAutoPopup')) {
            document.body.insertAdjacentHTML('beforeend', `
                <div id="osUniAutoPopup" class="os-uni-popup">
                    <div class="os-uni-popup-content">
                        <button class="os-uni-popup-close">&times;</button>
                        <img class="os-uni-popup-img" src="" alt="Popup">
                    </div>
                </div>
            `);
        }
    }

    destroy() {
        if (!this.isActive) return;
        if (this.swiperInstance && typeof this.swiperInstance.destroy === 'function') {
            this.swiperInstance.destroy();
        }
        if (this.$target) this.$target.innerHTML = '';
        this.swiperInstance = null;
        this.isActive = false;
    }

    reinit(newOptions = {}) {
        this.destroy();
        this.currentActiveIndex = 0;
        this.settings = Object.assign(this.settings, newOptions);
        this.init();
    }
}
OS.prototype.OSUniGallery = function(options) {
    return this.each(function() { new OSUniGallery(this, options); });
};

const bannerSliderElement = document.querySelector('.banner-swiper');
const bannerPaginationElement = bannerSliderElement?.querySelector('.swiper-pagination');
const mobileBannerSliderElement = document.querySelector('.mobile-banner-swiper');
const desktopBannerBreakpoint = window.matchMedia('(min-width: 768px)');
let bannerSwiper = null;
let mobileBannerSwiper = null;

function updateBannerSliders() {
  if (!window.Swiper) return;

  if (desktopBannerBreakpoint.matches) {
    if (mobileBannerSwiper) {
      mobileBannerSwiper.destroy(true, true);
      mobileBannerSwiper = null;
    }

    if (bannerSliderElement && bannerPaginationElement && !bannerSwiper) {
      bannerSwiper = new window.Swiper(bannerSliderElement, {
        loop: true,
        slidesPerView: 1,
        spaceBetween: 20,
        speed: 600,
        autoHeight: true,
        grabCursor: true,
        allowTouchMove: true,
        threshold: 5,
        breakpoints: {
          768: {
            spaceBetween: 20,
          },
        },
        autoplay: {
          delay: 5000,
          disableOnInteraction: false,
        },
        pagination: {
          el: bannerPaginationElement,
          clickable: true,
          bulletElement: 'button',
          bulletClass: 'swiper-pagination-bullet',
          bulletActiveClass: 'swiper-pagination-bullet-active',
          renderBullet: (index, className) =>
            `<button class="${className}" type="button" aria-label="نمایش بنر ${index + 1}"></button>`,
        },
      });

      bannerSliderElement.addEventListener('click', (event) => {
        if (!bannerSwiper.allowClick || event.target.closest('.swiper-pagination')) return;

        const slideElement = event.target.closest('.swiper-slide');
        const destination = slideElement?.dataset.href;
        if (destination) window.location.assign(destination);
      });

      bannerSliderElement.querySelectorAll('img').forEach((image) => {
        const updateBannerHeight = () => bannerSwiper?.updateAutoHeight(0);

        image.addEventListener('load', updateBannerHeight);
        if (image.complete) updateBannerHeight();
      });
    }
  } else {
    if (bannerSwiper) {
      bannerSwiper.destroy(true, true);
      bannerSwiper = null;
    }

    if (mobileBannerSliderElement && !mobileBannerSwiper) {
      mobileBannerSwiper = new window.Swiper(mobileBannerSliderElement, {
        loop: true,
        slidesPerView: 1,
        spaceBetween: 12,
        speed: 600,
        autoHeight: true,
        grabCursor: true,
        threshold: 5,
        autoplay: {
          delay: 5000,
          disableOnInteraction: false,
        },
      });

      mobileBannerSliderElement.querySelectorAll('img').forEach((image) => {
        const updateMobileBannerHeight = () => mobileBannerSwiper?.updateAutoHeight(0);

        image.addEventListener('load', updateMobileBannerHeight);
        if (image.complete) updateMobileBannerHeight();
      });
    }
  }
}

updateBannerSliders();
desktopBannerBreakpoint.addEventListener('change', updateBannerSliders);

const amazingProductsSliderElement = document.querySelector('.amazing-products-swiper');
const amazingProductsDesktop = window.matchMedia('(min-width: 768px)');
let amazingProductsSwiper = null;

function updateAmazingProductsSlider() {
  if (!amazingProductsSliderElement || !window.Swiper) return;

  if (amazingProductsDesktop.matches && !amazingProductsSwiper) {
    amazingProductsSwiper = new window.Swiper(amazingProductsSliderElement, {
      direction: 'horizontal',
      slidesPerView: 'auto',
      slidesPerGroup: 1,
      spaceBetween: 12,
      speed: 400,
      loop: true,
      grabCursor: true,
      navigation: {
        prevEl: document.querySelector('.amazing-products-next'),
        nextEl: document.querySelector('.amazing-products-prev'),
      },
    });
  } else if (!amazingProductsDesktop.matches && amazingProductsSwiper) {
    amazingProductsSwiper.destroy(true, true);
    amazingProductsSwiper = null;
  }
}

updateAmazingProductsSlider();
amazingProductsDesktop.addEventListener('change', updateAmazingProductsSlider);

const brandSlider = document.querySelector('.brand-infinite-slider');
const brandSliderWrapper = brandSlider?.querySelector('.swiper-wrapper');

if (brandSlider && brandSliderWrapper && window.Swiper) {
  const originalBrandSlides = Array.from(brandSliderWrapper.children);
  const originalBrandSlideCount = originalBrandSlides.length;
  const desktopBrandSlider = window.matchMedia('(min-width: 768px)');
  const defaultBrandSpeed = 2200;
  const hoverBrandSpeed = 4500;
  const brandSpeedStep = 0.2;
  let currentBrandSpeed = defaultBrandSpeed;
  let targetBrandSpeed = defaultBrandSpeed;
  let configuredVisibleSlides = 0;
  let brandSwiper = null;

  const getBrandLayout = () => {
    const firstSlideWidth = originalBrandSlides[0]?.getBoundingClientRect().width ?? 0;
    const spaceBetween = desktopBrandSlider.matches ? 64 : 48;
    const visibleSlides = Math.ceil(
      (brandSlider.clientWidth + spaceBetween) / (firstSlideWidth + spaceBetween)
    );

    return { spaceBetween, visibleSlides: Math.max(1, visibleSlides) };
  };

  const addBrandSlideSequences = (requiredSlideCount) => {
    while (brandSliderWrapper.children.length < requiredSlideCount) {
      originalBrandSlides.forEach((slide) => {
        const duplicate = slide.cloneNode(true);
        duplicate.setAttribute('aria-hidden', 'true');
        brandSliderWrapper.appendChild(duplicate);
      });
    }
  };

  const syncBrandSwiper = () => {
    const { spaceBetween, visibleSlides } = getBrandLayout();
    if (!brandSlider.clientWidth || !originalBrandSlideCount) return;

    const requiredSlideCount = Math.max(
      originalBrandSlideCount * 2,
      visibleSlides * 3 + originalBrandSlideCount
    );

    if (!brandSwiper) {
      addBrandSlideSequences(requiredSlideCount);
      configuredVisibleSlides = visibleSlides;
      brandSwiper = new window.Swiper(brandSlider, {
        direction: 'horizontal',
        slidesPerView: 'auto',
        spaceBetween,
        speed: currentBrandSpeed,
        loop: true,
        loopAdditionalSlides: visibleSlides,
        loopAddBlankSlides: false,
        roundLengths: true,
        allowTouchMove: false,
        autoplay: {
          delay: 0,
          disableOnInteraction: false,
          pauseOnMouseEnter: false,
          waitForTransition: true,
        },
        breakpoints: {
          768: {
            spaceBetween: 64,
          },
        },
      });

      brandSwiper.on('transitionEnd', () => {
        currentBrandSpeed += (targetBrandSpeed - currentBrandSpeed) * brandSpeedStep;
        if (Math.abs(targetBrandSpeed - currentBrandSpeed) < 10) {
          currentBrandSpeed = targetBrandSpeed;
        }
        brandSwiper.params.speed = currentBrandSpeed;
      });
      return;
    }

    const needsMoreSlides = brandSliderWrapper.children.length < requiredSlideCount;
    const needsMoreLoopBuffer = visibleSlides > configuredVisibleSlides;
    if (!needsMoreSlides && !needsMoreLoopBuffer) return;

    const activeRealIndex = brandSwiper.realIndex;
    brandSwiper.loopDestroy();
    addBrandSlideSequences(requiredSlideCount);
    brandSwiper.params.spaceBetween = spaceBetween;
    brandSwiper.params.loopAdditionalSlides = visibleSlides;
    brandSwiper.params.speed = currentBrandSpeed;
    brandSwiper.loopCreate();
    brandSwiper.update();
    brandSwiper.slideToLoop(activeRealIndex, 0, false);
    configuredVisibleSlides = visibleSlides;
  };

  brandSlider.addEventListener('mouseenter', () => {
    targetBrandSpeed = hoverBrandSpeed;
  });
  brandSlider.addEventListener('mouseleave', () => {
    targetBrandSpeed = defaultBrandSpeed;
  });

  syncBrandSwiper();
  if ('ResizeObserver' in window) {
    const brandSwiperResizeObserver = new ResizeObserver(syncBrandSwiper);
    brandSwiperResizeObserver.observe(brandSlider);
  } else {
    window.addEventListener('resize', syncBrandSwiper);
  }
}

// Search popup initialization and shared desktop/mobile controls.
const searchOverlay = document.querySelector('[data-search-overlay]');
const searchDialog = searchOverlay?.querySelector('[data-search-dialog]');
const desktopSearchBox = document.querySelector('[data-desktop-search-box]');
const desktopSearchInput = searchOverlay?.querySelector('[data-desktop-search-input]');
const mobileSearchInput = searchOverlay?.querySelector('[data-mobile-search-input]');

if (searchOverlay && searchDialog && desktopSearchBox && desktopSearchInput && mobileSearchInput) {
  const searchBreakpoint = window.matchMedia('(min-width: 1024px)');
  const searchTriggers = Array.from(document.querySelectorAll('[data-search-trigger]'));
  const searchBackdrop = searchOverlay.querySelector('[data-search-backdrop]');
  const mobileSearchClose = searchOverlay.querySelector('[data-mobile-search-close]');
  const desktopSuggestions = searchOverlay.querySelector('[data-desktop-search-suggestions]');
  const desktopResults = searchOverlay.querySelector('[data-desktop-search-results]');
  const mobileResults = searchOverlay.querySelector('[data-mobile-search-results]');
  const recentSearches = searchOverlay.querySelector('[data-recent-searches]');
  const mobileSearchContent = searchOverlay.querySelector('[data-mobile-search-content]');
  let searchIsOpen = false;
  let lastSearchTrigger = null;

  // Switch between suggestion and result states without changing the popup layout.
  const updateDesktopSearchState = () => {
    const hasQuery = desktopSearchInput.value.trim().length > 0;
    desktopSuggestions.classList.toggle('hidden', hasQuery);
    desktopResults.classList.toggle('hidden', !hasQuery);
  };

  const updateMobileSearchState = () => {
    mobileResults.classList.toggle('hidden', mobileSearchInput.value.trim().length === 0);
  };

  const setExpandedState = (expanded) => {
    searchTriggers.forEach((trigger) => {
      trigger.setAttribute('aria-expanded', String(expanded));
    });
  };

  // Animate the triggering header control out while the matching search view enters.
  const setTriggerVisibility = (visible) => {
    const activeHeaderSearch = searchBreakpoint.matches
      ? desktopSearchBox
      : searchTriggers.find((trigger) => trigger.dataset.searchTrigger === 'mobile');

    [desktopSearchBox, ...searchTriggers].forEach((trigger) => {
      if (!trigger) return;
      const shouldHide = !visible && trigger === activeHeaderSearch;
      trigger.classList.toggle('pointer-events-none', shouldHide);
      trigger.classList.toggle('opacity-0', shouldHide);
      trigger.classList.toggle('-translate-y-2', shouldHide);
      trigger.classList.toggle('scale-95', shouldHide);
      trigger.inert = shouldHide;
    });
  };

  // Open the responsive search dialog, lock background scrolling, and focus desktop search.
  const openSearch = (trigger) => {
    if (searchIsOpen) return;
    searchIsOpen = true;
    lastSearchTrigger = trigger;
    searchOverlay.inert = false;
    searchOverlay.setAttribute('aria-hidden', 'false');
    searchOverlay.classList.remove('pointer-events-none', 'opacity-0');
    searchOverlay.classList.add('pointer-events-auto', 'opacity-100');
    searchDialog.classList.remove('translate-x-3', 'translate-y-2', 'scale-[0.98]', 'opacity-0');
    searchDialog.classList.add('translate-x-0', 'translate-y-0', 'scale-100', 'opacity-100');
    searchBackdrop?.classList.remove('opacity-0');
    searchBackdrop?.classList.add('opacity-100');
    document.body.classList.add('overflow-hidden');
    setExpandedState(true);
    setTriggerVisibility(false);

    if (searchBreakpoint.matches) {
      updateDesktopSearchState();
      window.requestAnimationFrame(() => {
        if (searchIsOpen && searchBreakpoint.matches) {
          desktopSearchInput.focus({ preventScroll: true });
        }
      });
    } else {
      updateMobileSearchState();
      window.requestAnimationFrame(() => {
        if (searchIsOpen && !searchBreakpoint.matches) {
          mobileSearchClose?.focus({ preventScroll: true });
        }
      });
    }
  };

  // Close the dialog with matching exit motion and restore focus to a visible trigger.
  const closeSearch = (restoreFocus = true) => {
    if (!searchIsOpen) return;
    searchIsOpen = false;
    searchOverlay.inert = true;
    searchOverlay.setAttribute('aria-hidden', 'true');
    searchOverlay.classList.add('pointer-events-none', 'opacity-0');
    searchOverlay.classList.remove('pointer-events-auto', 'opacity-100');
    searchDialog.classList.add('translate-x-3', 'translate-y-2', 'scale-[0.98]', 'opacity-0');
    searchDialog.classList.remove('translate-x-0', 'translate-y-0', 'scale-100', 'opacity-100');
    searchBackdrop?.classList.add('opacity-0');
    searchBackdrop?.classList.remove('opacity-100');
    document.body.classList.remove('overflow-hidden');
    setExpandedState(false);
    setTriggerVisibility(true);

    if (restoreFocus) {
      window.requestAnimationFrame(() => {
        const visibleTrigger = searchBreakpoint.matches
          ? desktopSearchBox?.querySelector('[data-search-trigger="desktop"]')
          : searchTriggers.find((trigger) => trigger.dataset.searchTrigger === 'mobile');
        (visibleTrigger || lastSearchTrigger)?.focus({ preventScroll: true });
      });
    }
  };

  // Delegate trigger, close, suggestion-chip, and recent-search-clear interactions.
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-search-trigger]');
    if (trigger) {
      event.preventDefault();
      openSearch(trigger);
      return;
    }

    if (event.target.closest('[data-search-close]')) {
      closeSearch();
      return;
    }

    if (event.target === searchBackdrop) {
      closeSearch();
      return;
    }

    const searchTermButton = event.target.closest('[data-search-term]');
    if (searchTermButton) {
      const isMobileSearch = Boolean(searchTermButton.closest('[data-mobile-search-content]'));
      const input = isMobileSearch ? mobileSearchInput : desktopSearchInput;
      input.value = searchTermButton.dataset.searchTerm;
      if (isMobileSearch) {
        updateMobileSearchState();
        input.focus({ preventScroll: true });
      } else {
        updateDesktopSearchState();
        input.focus({ preventScroll: true });
      }
      return;
    }

    if (event.target.closest('[data-clear-recent]')) {
      recentSearches?.classList.add('hidden');
    }
  });

  // Keep form submission local; this component presents suggestions and existing product results.
  searchOverlay.querySelectorAll('form').forEach((form) => {
    form.addEventListener('submit', (event) => event.preventDefault());
  });

  desktopSearchInput.addEventListener('input', updateDesktopSearchState);
  mobileSearchInput.addEventListener('input', updateMobileSearchState);

  // Keep keyboard focus cycling inside the currently visible part of the modal dialog.
  searchDialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusableItems = Array.from(
      searchDialog.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href]')
    ).filter((element) => element.getClientRects().length > 0);
    if (focusableItems.length === 0) return;

    const firstItem = focusableItems[0];
    const lastItem = focusableItems[focusableItems.length - 1];
    if (event.shiftKey && document.activeElement === firstItem) {
      event.preventDefault();
      lastItem.focus();
    } else if (!event.shiftKey && document.activeElement === lastItem) {
      event.preventDefault();
      firstItem.focus();
    }
  });

  // Escape closes the popup even if focus is briefly on the originating trigger.
  document.addEventListener('keydown', (event) => {
    if (searchIsOpen && event.key === 'Escape') {
      event.preventDefault();
      closeSearch();
    }
  });

  // If the viewport crosses the desktop breakpoint while open, keep focus in the visible search UI.
  searchBreakpoint.addEventListener('change', () => {
    if (!searchIsOpen) return;
    setTriggerVisibility(false);
    if (searchBreakpoint.matches) {
      updateDesktopSearchState();
      window.requestAnimationFrame(() => desktopSearchInput.focus({ preventScroll: true }));
    } else {
      updateMobileSearchState();
      window.requestAnimationFrame(() => mobileSearchClose?.focus({ preventScroll: true }));
    }
  });
}

const megaOverlay = document.querySelector('[data-mega-overlay]');
const megaPanel = megaOverlay?.querySelector('[data-mega-panel]');
const desktopMegaTrigger = document.querySelector('[data-desktop-mega-trigger]');

if (megaOverlay && megaPanel && desktopMegaTrigger) {
  const menuCategories = [
    {
      key: 'gift-sets',
      mobileLabel: 'ست‌های آرایشی هدیه',
      desktopLabel: 'پیشنهاد ویژه',
      groups: [
        { label: 'ست‌های هدیه', links: ['ست مراقبت پوست', 'ست آرایشی', 'پک هدیه'] },
        { label: 'پیشنهاد ویژه', links: ['پرفروش‌ها', 'تخفیف روز', 'محصولات جدید'] },
      ],
    },
    {
      key: 'makeup',
      mobileLabel: 'لوازم آرایشی و کرم',
      desktopLabel: 'مراقبت پوست',
      groups: [
        { label: 'آرایش ابرو', links: ['ریمل ابرو', 'سایه ابرو', 'پماد ابرو'] },
        { label: 'آرایش صورت', links: ['کرم پودر', 'کانسیلر', 'رژگونه', 'پرایمر'] },
        { label: 'آرایش چشم', links: ['ریمل', 'خط چشم', 'سایه چشم', 'مداد چشم'] },
        { label: 'براش آرایشی', links: ['براش صورت', 'براش چشم', 'پد آرایشی'] },
      ],
    },
    {
      key: 'fragrance',
      mobileLabel: 'عطر',
      desktopLabel: 'عطر',
      groups: [
        { label: 'عطر و ادکلن', links: ['عطر زنانه', 'عطر مردانه', 'ادکلن'] },
        { label: 'خوشبوکننده', links: ['بادی اسپلش', 'اسپری بدن', 'مام و دئودورانت'] },
      ],
    },
    {
      key: 'hair',
      mobileLabel: 'محصولات مو',
      desktopLabel: 'محصولات مو',
      groups: [
        { label: 'مراقبت مو', links: ['شامپو', 'نرم‌کننده', 'ماسک مو', 'سرم مو'] },
        { label: 'حالت‌دهنده مو', links: ['واکس مو', 'ژل مو', 'اسپری مو'] },
      ],
    },
    {
      key: 'skincare',
      mobileLabel: 'مراقبت پوستی',
      desktopLabel: 'دستگاه‌های زیبایی',
      groups: [
        { label: 'مراقبت پوست', links: ['آبرسان', 'مرطوب‌کننده', 'ضدآفتاب', 'سرم پوست'] },
        { label: 'پاکسازی پوست', links: ['ژل شستشو', 'تونر', 'میسلار واتر'] },
      ],
    },
    {
      key: 'hygiene',
      mobileLabel: 'لوازم بهداشتی',
      desktopLabel: 'اقلام مصرفی',
      groups: [
        { label: 'بهداشت فردی', links: ['شوینده بدن', 'دستمال مرطوب', 'بهداشت دهان'] },
        { label: 'مراقبت روزانه', links: ['کرم دست', 'کرم پا', 'ضدعفونی‌کننده'] },
      ],
    },
    {
      key: 'health-tools',
      mobileLabel: 'ابزار سلامت',
      desktopLabel: 'تجهیزات کلینیکی',
      groups: [
        { label: 'ابزار سلامت', links: ['تب‌سنج', 'فشارسنج', 'دستگاه بخور'] },
        { label: 'تجهیزات زیبایی', links: ['پاکسازی پوست', 'ماساژور', 'دستگاه نوردرمانی'] },
      ],
    },
    {
      key: 'nails',
      mobileLabel: 'محصولات ناخن و دست',
      desktopLabel: 'دستگاه‌های زیبایی',
      groups: [
        { label: 'مراقبت ناخن', links: ['لاک', 'لاک‌پاک‌کن', 'تقویت‌کننده ناخن'] },
        { label: 'ابزار ناخن', links: ['سوهان', 'ناخن‌گیر', 'ابزار مانیکور'] },
      ],
    },
    {
      key: 'beauty-tools',
      mobileLabel: 'ابزار آرایشی',
      desktopLabel: 'لوازم آرایشی و کرم',
      groups: [
        { label: 'ابزار آرایشی', links: ['براش', 'پد آرایشی', 'آینه'] },
        { label: 'لوازم جانبی', links: ['کیف آرایش', 'موچین', 'فرمژه'] },
      ],
    },
  ];

  const desktopCategoryList = megaOverlay.querySelector('[data-desktop-category-list]');
  const mobileCategoryList = megaOverlay.querySelector('[data-mobile-category-list]');
  const desktopSubmenu = megaOverlay.querySelector('[data-desktop-submenu-content]');
  const mobileSubmenu = megaOverlay.querySelector('[data-mobile-submenu-content]');
  const megaBackdrop = megaOverlay.querySelector('[data-mega-backdrop]');
  const mobileMegaClose = megaOverlay.querySelector('[data-mega-close]');
  const desktopViewport = window.matchMedia('(min-width: 1024px)');
  let activeCategory = 'makeup';
  let activeMobileGroup = 0;
  let isOpen = false;
  let returnFocusTo = null;
  let pageWasScrollLocked = false;
  let positionFrame = 0;

  const updateDesktopPanelPosition = () => {
    positionFrame = 0;
    if (!desktopViewport.matches) {
      megaPanel.style.removeProperty('top');
      megaPanel.style.removeProperty('right');
      megaPanel.style.removeProperty('left');
      megaPanel.style.removeProperty('width');
      return;
    }

    const triggerRect = desktopMegaTrigger.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const panelWidth = Math.min(
      1050,
      Math.max(0, viewportWidth - 40),
      Math.max(0, triggerRect.right - 20)
    );
    const maxRight = Math.max(20, viewportWidth - panelWidth - 20);
    const anchoredRight = viewportWidth - triggerRect.right;
    const right = Math.min(maxRight, Math.max(0, anchoredRight));
    const verticalGap = -2;

    megaPanel.style.left = 'auto';
    megaPanel.style.right = `${right}px`;
    megaPanel.style.width = `${panelWidth}px`;
    megaPanel.style.top = `${triggerRect.bottom + verticalGap}px`;
  };

  const scheduleDesktopPanelPosition = () => {
    if (!isOpen || positionFrame) return;
    positionFrame = window.requestAnimationFrame(updateDesktopPanelPosition);
  };

  window.addEventListener('resize', scheduleDesktopPanelPosition);
  window.addEventListener('scroll', scheduleDesktopPanelPosition, true);
  window.visualViewport?.addEventListener('resize', scheduleDesktopPanelPosition);

  const currentCategory = () =>
    menuCategories.find((category) => category.key === activeCategory) || menuCategories[1];

  const createCategoryIcon = () => '<img src="/assets/icons/brush.svg" />';

  const renderCategoryLists = () => {
    desktopCategoryList.innerHTML = menuCategories
      .map(
        (category) => `
          <button class="flex min-h-12 w-full items-center gap-2 rounded-xl px-3 text-right text-[13px] text-[#6E6E6F] transition-colors duration-200 hover:bg-white hover:text-[#00AB7E] focus-visible:ring-2 focus-visible:ring-[#00AB7E] ${category.key === activeCategory ? 'bg-white font-semibold text-primary shadow-[0_4px_16px_#0000000F]' : ''}" type="button" data-menu-category="${category.key}" aria-pressed="${category.key === activeCategory}">
            ${createCategoryIcon()}<span>${category.desktopLabel}</span>
          </button>`
      )
      .join('');

    mobileCategoryList.innerHTML = menuCategories
      .map(
        (category) => `
          <button class="flex min-h-12 w-full items-center rounded-xl px-2 text-right text-sm leading-7 text-[#6E6E6F] transition-colors duration-200 hover:bg-white hover:text-[#00AB7E] focus-visible:ring-2 focus-visible:ring-[#00AB7E] ${category.key === activeCategory ? 'bg-white font-semibold text-primary shadow-[0_4px_16px_#0000000F]' : ''}" type="button" data-menu-category="${category.key}" aria-pressed="${category.key === activeCategory}">
            <span class="min-w-0 flex-1">${category.mobileLabel}</span>
          </button>`
      )
      .join('');
  };

  const renderDesktopSubmenu = () => {
    const category = currentCategory();
    desktopSubmenu.innerHTML = `
      <div class="mb-6 flex items-center gap-2 text-lg font-normal text-[#00AB7E]">
        <span>همه محصولات ${category.mobileLabel}</span>
        <img src="/assets/icons/arrow-left-brand-rounded.svg" /> 
      </div>
      <div class="grid grid-cols-4 gap-x-5 gap-y-6">
        ${category.groups
          .map(
            (group) => `
              <section aria-label="${group.label}">
                <h3 class="mb-3.25 text-[14px] font-semibold text-primary">${group.label}</h3>
        <ul class="space-y-4 text-[13px] text-[#6E6E6F]">
                  ${group.links.map((link) => `<li><a class="inline-block transition-colors duration-200 hover:text-[#00AB7E] focus-visible:text-[#00AB7E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AB7E]" href="/pages/all-product.html?category=${category.key}">${link}</a></li>`).join('')}
                </ul>
              </section>`
          )
          .join('')}
      </div>`;
  };

  // Mobile groups use one open accordion at a time; all rows remain touch-sized.
  const renderMobileSubmenu = () => {
    const category = currentCategory();
    mobileSubmenu.innerHTML = `
      <div class="mb-3 flex items-center gap-1.5 text-sm font-normal text-[#009B72]">
        <span>همه محصولات ${category.mobileLabel}</span>
        <img src="/assets/icons/arrow-left-brand.svg" />
        </div>
      <div class="divide-y divide-[#E5E5E5]">
        ${category.groups
          .map(
            (group, index) => `
              <section class="py-1">
                <button class="flex min-h-10 w-full items-center justify-between text-right text-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#00AB7E] motion-reduce:transition-none ${activeMobileGroup === index ? 'font-semibold text-primary' : 'text-[#474647]'}" type="button" data-subgroup-toggle="${index}" aria-expanded="${activeMobileGroup === index}">
                  <span>${group.label}</span>
                  <img src="/assets/icons/arrow-up-round.svg" />
                  </button>
                <ul class="space-y-5 mt-4 overflow-hidden text-sm text-[#6E6E6F] transition-[max-height,opacity] duration-200 motion-reduce:transition-none ${activeMobileGroup === index ? 'max-h-48 pb-2 opacity-100' : 'max-h-0 opacity-0'}" ${activeMobileGroup === index ? '' : 'inert'}>
                  ${group.links.map((link) => `<li><a class="inline-block py-0.5 focus-visible:text-[#00AB7E] focus-visible:outline-none" href="/pages/all-product.html?category=${category.key}">${link}</a></li>`).join('')}
                </ul>
              </section>`
          )
          .join('')}
      </div>`;
  };

  const renderMenu = () => {
    renderCategoryLists();
    renderDesktopSubmenu();
    renderMobileSubmenu();
  };

  const setTriggerExpanded = (expanded) => {
    desktopMegaTrigger.setAttribute('aria-expanded', String(expanded));
    document
      .querySelector('[data-open-mega-menu]')
      ?.setAttribute('aria-expanded', String(expanded));
  };

  // Open the shared panel, lock page scroll on touch layouts, and move focus on explicit actions.
  const openMegaMenu = (trigger, shouldFocus = true) => {
    if (isOpen) return;

    isOpen = true;
    returnFocusTo = trigger || desktopMegaTrigger;
    activeCategory = 'makeup';
    activeMobileGroup = 0;
    renderMenu();
    pageWasScrollLocked = document.body.classList.contains('overflow-hidden');
    megaOverlay.inert = false;
    megaOverlay.setAttribute('aria-hidden', 'false');
    megaOverlay.classList.remove('pointer-events-none', 'invisible', 'opacity-0');
    megaOverlay.classList.add('pointer-events-auto', 'opacity-100');
    megaPanel.classList.remove('translate-y-2', 'opacity-0');
    megaPanel.classList.add('translate-y-0', 'opacity-100');
    megaBackdrop?.classList.remove('opacity-0');
    megaBackdrop?.classList.add('opacity-100');
    setTriggerExpanded(true);
    document.body.classList.add('overflow-hidden');
    updateDesktopPanelPosition();
    window.dispatchEvent(new CustomEvent('site:mega-menu-open'));

    if (shouldFocus) {
      window.requestAnimationFrame(() => {
        if (!isOpen) return;
        const focusTarget = desktopViewport.matches
          ? desktopCategoryList.querySelector('button')
          : mobileMegaClose;
        focusTarget?.focus({ preventScroll: true });
      });
    }
  };

  // Start the exit transition immediately, then hide and inert the panel when it finishes.
  const closeMegaMenu = (restoreFocus = true) => {
    if (!isOpen) return;
    isOpen = false;
    megaOverlay.setAttribute('aria-hidden', 'true');
    megaOverlay.inert = true;
    megaOverlay.classList.add('pointer-events-none', 'opacity-0');
    megaOverlay.classList.remove('pointer-events-auto', 'opacity-100');
    megaPanel.classList.add('translate-y-2', 'opacity-0');
    megaPanel.classList.remove('translate-y-0', 'opacity-100');
    megaBackdrop?.classList.add('opacity-0');
    megaBackdrop?.classList.remove('opacity-100');
    setTriggerExpanded(false);
    const searchIsOpen =
      document.querySelector('[data-search-overlay]')?.getAttribute('aria-hidden') === 'false';
    if (!pageWasScrollLocked && !searchIsOpen) document.body.classList.remove('overflow-hidden');
    window.dispatchEvent(new CustomEvent('site:mega-menu-close'));

    if (restoreFocus) {
      window.requestAnimationFrame(() =>
        (returnFocusTo?.isConnected ? returnFocusTo : desktopMegaTrigger)?.focus({
          preventScroll: true,
        })
      );
    }
  };

  megaOverlay.addEventListener('transitionend', (event) => {
    if (!isOpen && event.target === megaOverlay && event.propertyName === 'opacity') {
      megaOverlay.classList.add('invisible');
      megaOverlay.inert = true;
    }
  });

  desktopMegaTrigger.addEventListener('click', () => {
    if (isOpen) closeMegaMenu();
    else openMegaMenu(desktopMegaTrigger);
  });

  // The global mobile category button uses this event to open the same menu as the header.
  window.addEventListener('site:open-mega-menu', (event) => {
    const trigger = event.detail?.trigger || document.querySelector('[data-open-mega-menu]');
    if (isOpen && returnFocusTo === trigger) closeMegaMenu();
    else if (isOpen) closeMegaMenu(false);
    else openMegaMenu(trigger);
  });

  megaOverlay.addEventListener('click', (event) => {
    if (event.target.closest('[data-mega-close]') || event.target === megaBackdrop) {
      closeMegaMenu();
      return;
    }

    const categoryButton = event.target.closest('[data-menu-category]');
    if (categoryButton) {
      const categoryListSelector = desktopViewport.matches
        ? '[data-desktop-category-list]'
        : '[data-mobile-category-list]';
      const activeSubmenu = desktopViewport.matches ? desktopSubmenu : mobileSubmenu;
      activeSubmenu.classList.add('opacity-0');
      activeCategory = categoryButton.dataset.menuCategory;
      activeMobileGroup = 0;
      renderMenu();
      window.requestAnimationFrame(() => activeSubmenu.classList.remove('opacity-0'));
      megaOverlay
        .querySelector(`${categoryListSelector} [data-menu-category="${activeCategory}"]`)
        ?.focus({ preventScroll: true });
      return;
    }

    const groupButton = event.target.closest('[data-subgroup-toggle]');
    if (groupButton) {
      const nextGroup = Number(groupButton.dataset.subgroupToggle);
      activeMobileGroup = activeMobileGroup === nextGroup ? -1 : nextGroup;
      renderMobileSubmenu();
      mobileSubmenu
        .querySelector(`[data-subgroup-toggle="${nextGroup}"]`)
        ?.focus({ preventScroll: true });
      return;
    }
  });

  megaOverlay.querySelector('[data-mega-search-form]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const searchQuery = event.currentTarget.querySelector('input')?.value.trim();
    closeMegaMenu(false);
    const searchTrigger = document.querySelector('[data-search-trigger="mobile"]');
    const searchInput = document.querySelector('[data-mobile-search-input]');
    if (searchQuery && searchInput) searchInput.value = searchQuery;
    searchTrigger?.click();
  });

  document.addEventListener('click', (event) => {
    if (
      isOpen &&
      !event.target.closest('[data-mega-panel]') &&
      !event.target.closest('[data-desktop-mega-trigger]') &&
      !event.target.closest('[data-open-mega-menu]')
    ) {
      closeMegaMenu(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMegaMenu();
      return;
    }
    if (event.key !== 'Tab') return;

    const focusable = Array.from(
      megaPanel.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href]')
    ).filter((element) => element.getClientRects().length > 0 && !element.closest('[inert]'));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  desktopViewport.addEventListener('change', () => {
    if (!isOpen) return;
    activeCategory = 'makeup';
    activeMobileGroup = 0;
    renderMenu();
    window.requestAnimationFrame(() => {
      (desktopViewport.matches
        ? desktopCategoryList.querySelector('button')
        : mobileMegaClose
      )?.focus({ preventScroll: true });
    });
  });

  renderMenu();
}

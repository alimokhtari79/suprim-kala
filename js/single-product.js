const productGalleryElement = document.querySelector('.product-gallery');
const productGalleryDesktop = window.matchMedia('(min-width: 768px)');
const productGalleryThumbnails = Array.from(
  productGalleryElement?.querySelectorAll('[data-product-gallery-thumbnail]') ?? []
);
const productGalleryMainImage = productGalleryElement?.querySelector(
  '[data-product-main-image] img'
);

document.querySelectorAll('.js-favorite-btn').forEach((button) => {
  button.addEventListener('click', () => {
    const isActive = button.classList.toggle('is-active');
    const icon = button.querySelector('img');

    icon.src = isActive ? '/assets/icons/heart-feiald.svg' : '/assets/icons/heart.svg';

    button.setAttribute('aria-pressed', String(isActive));

    button.setAttribute(
      'aria-label',
      isActive ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'
    );
  });
});

document.querySelectorAll('.js-cart-action').forEach((container) => {
  const addButton = container.querySelector('.js-add-to-cart');
  const quantityControl = container.querySelector('.js-quantity-control');
  const quantityValue = container.querySelector('.js-quantity-value');
  const increaseButton = container.querySelector('.js-increase');
  const decreaseButton = container.querySelector('.js-decrease');

  let quantity = 1;

  const updateQuantity = () => {
    quantityValue.textContent = new Intl.NumberFormat('fa-IR').format(quantity);
  };

  addButton.addEventListener('click', () => {
    addButton.classList.add('hidden');
    quantityControl.classList.remove('hidden');
    quantityControl.classList.add('flex');

    updateQuantity();
  });

  increaseButton.addEventListener('click', () => {
    quantity++;
    updateQuantity();
  });

  decreaseButton.addEventListener('click', () => {
    if (quantity > 1) {
      quantity--;
      updateQuantity();
    } else {
      quantityControl.classList.add('hidden');
      quantityControl.classList.remove('flex');
      addButton.classList.remove('hidden');
    }
  });
});

const updateProductGallerySelection = (selectedThumbnail) => {
  productGalleryThumbnails.forEach((thumbnail) => {
    const selected = thumbnail === selectedThumbnail;
    const image = thumbnail.querySelector('img');
    thumbnail.dataset.selected = String(selected);
    thumbnail.setAttribute('aria-pressed', String(selected));
    thumbnail.setAttribute('aria-label', `انتخاب ${image?.alt ?? 'تصویر محصول'}`);
    image?.classList.toggle('md:blur-[1px]', !selected);
    image?.classList.toggle('md:blur-0', selected);

    if (selected && image && productGalleryMainImage) {
      productGalleryMainImage.src = image.src;
      productGalleryMainImage.alt = image.alt;
    }
  });
};

const syncProductGalleryThumbnailControls = () => {
  productGalleryThumbnails.forEach((thumbnail) => {
    if (productGalleryDesktop.matches) {
      thumbnail.setAttribute('role', 'button');
      thumbnail.setAttribute('tabindex', '0');
    } else {
      thumbnail.removeAttribute('role');
      thumbnail.removeAttribute('tabindex');
      thumbnail.removeAttribute('aria-pressed');
      thumbnail.removeAttribute('aria-label');
    }
  });
};

const initiallySelectedThumbnail =
  productGalleryThumbnails.find((thumbnail) => thumbnail.dataset.selected === 'true') ??
  productGalleryThumbnails.at(-1);

if (initiallySelectedThumbnail) updateProductGallerySelection(initiallySelectedThumbnail);
syncProductGalleryThumbnailControls();

productGalleryThumbnails.forEach((thumbnail) => {
  thumbnail.addEventListener('click', () => {
    if (productGalleryDesktop.matches) updateProductGallerySelection(thumbnail);
  });
  thumbnail.addEventListener('keydown', (event) => {
    if (!productGalleryDesktop.matches || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    updateProductGallerySelection(thumbnail);
  });
});

if (productGalleryElement && window.Swiper) {
  const productGalleryWrapper = productGalleryElement.querySelector('.product-gallery-wrapper');
  const productGallerySlides = Array.from(productGalleryWrapper?.children ?? []);
  let productGallerySwiper = null;

  const syncProductGallery = () => {
    if (productGalleryDesktop.matches && productGallerySwiper) {
      productGallerySwiper.destroy(true, true);
      productGallerySwiper = null;
      productGalleryWrapper.classList.add('product-gallery-wrapper');
      productGallerySlides.forEach((slide) => slide.classList.add('product-gallery-slide'));
      return;
    }

    if (!productGalleryDesktop.matches && !productGallerySwiper) {
      productGallerySwiper = new window.Swiper(productGalleryElement, {
        slidesPerView: 1,
        slidesPerGroup: 1,
        wrapperClass: 'product-gallery-wrapper',
        slideClass: 'product-gallery-slide',
        speed: 400,
        loop: false,
        grabCursor: true,
        allowTouchMove: true,
        pagination: {
          el: productGalleryElement.querySelector('.product-gallery-pagination'),
          clickable: true,
          bulletClass:
            'swiper-pagination-bullet !mx-0.5 !size-[5px] !rounded-full !bg-[#d9d9d9] !opacity-100',
          bulletActiveClass:
            'swiper-pagination-bullet-active !mx-0.5 !size-[5px] !rounded-full !bg-[#171719] !opacity-100',
        },
      });
    }
  };

  syncProductGallery();
  productGalleryDesktop.addEventListener('change', () => {
    syncProductGallery();
    syncProductGalleryThumbnailControls();
  });
} else {
  productGalleryDesktop.addEventListener('change', syncProductGalleryThumbnailControls);
}

const productActionDialogs = Array.from(document.querySelectorAll('dialog[data-product-modal]'));
const productActionOpeners = Array.from(document.querySelectorAll('[data-product-modal-open]'));
const productNotifyDialog = document.getElementById('product-notify-modal');
const productNotifyForm = productNotifyDialog?.querySelector('[data-product-notify-form]');
const productNotifyPhone = productNotifyForm?.querySelector('input[name="phone"]');
const productNotifyStatus = productNotifyDialog?.querySelector('[data-product-modal-status]');
const productShareDialog = document.getElementById('product-share-modal');
const productShareUrl = productShareDialog?.querySelector('[data-product-share-url]');
const productShareStatus = productShareDialog?.querySelector('[data-product-modal-status]');
let activeProductActionDialog = null;
let productActionOpener = null;
let productActionBodyOverflow = '';
let productActionHtmlOverflow = '';
let productActionScrollLocked = false;
let productActionCloseTimer = 0;

const setProductModalStatus = (status, message = '', state = '') => {
  if (!status) return;
  status.textContent = message;
  status.hidden = !message;
  status.classList.toggle('hidden', !message);
  status.classList.toggle('text-[#b42318]', state === 'error');
  status.classList.toggle('text-[#16845b]', state === 'success');
};

const lockProductActionScroll = () => {
  if (window.innerWidth > 767 || productActionScrollLocked) return;
  productActionBodyOverflow = document.body.style.overflow;
  productActionHtmlOverflow = document.documentElement.style.overflow;
  document.body.style.overflow = 'hidden';
  document.documentElement.style.overflow = 'hidden';
  productActionScrollLocked = true;
};

const unlockProductActionScroll = () => {
  if (!productActionScrollLocked) return;
  document.body.style.overflow = productActionBodyOverflow;
  document.documentElement.style.overflow = productActionHtmlOverflow;
  productActionScrollLocked = false;
};

const finishProductActionClose = (dialog) => {
  window.clearTimeout(productActionCloseTimer);
  productActionCloseTimer = 0;
  if (dialog.open) dialog.close();
  delete dialog.dataset.state;
  unlockProductActionScroll();
  activeProductActionDialog = null;
  if (productActionOpener?.isConnected) productActionOpener.focus({ preventScroll: true });
  productActionOpener = null;
};

const closeProductActionDialog = (dialog = activeProductActionDialog) => {
  if (!dialog?.open || dialog.dataset.state === 'closing') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finishProductActionClose(dialog);
    return;
  }
  dialog.dataset.state = 'closing';
  productActionCloseTimer = window.setTimeout(() => finishProductActionClose(dialog), 240);
};

const openProductActionDialog = (dialog, opener) => {
  if (!dialog || activeProductActionDialog || dialog.open) return;
  activeProductActionDialog = dialog;
  productActionOpener = opener;
  lockProductActionScroll();
  if (dialog === productShareDialog) {
    productShareUrl.value = window.location.href;
    setProductModalStatus(productShareStatus);
  } else {
    productNotifyForm.reset();
    productNotifyPhone.setCustomValidity('');
    setProductModalStatus(productNotifyStatus);
  }
  dialog.showModal();
  dialog.dataset.state = 'opening';
  window.requestAnimationFrame(() => {
    if (dialog.open && dialog.dataset.state === 'opening') dialog.dataset.state = 'open';
  });
  dialog.querySelector('h2[tabindex="-1"]')?.focus({ preventScroll: true });
};

productActionOpeners.forEach((opener) => {
  opener.addEventListener('click', () => {
    const dialog = document.getElementById(`product-${opener.dataset.productModalOpen}-modal`);
    openProductActionDialog(dialog, opener);
  });
});

productActionDialogs.forEach((dialog) => {
  dialog.querySelector('[data-product-modal-close]')?.addEventListener('click', () => {
    closeProductActionDialog(dialog);
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeProductActionDialog(dialog);
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    ) {
      closeProductActionDialog(dialog);
    }
  });
  dialog.addEventListener('transitionend', (event) => {
    if (
      event.target === dialog &&
      event.propertyName === 'opacity' &&
      dialog.dataset.state === 'closing'
    ) {
      finishProductActionClose(dialog);
    }
  });
});

const normalizePhoneNumber = (value) =>
  value
    .replace(/[۰-۹٠-٩]/g, (digit) => {
      const code = digit.charCodeAt(0);
      return String(code >= 1776 ? code - 1776 : code - 1632);
    })
    .replace(/[\s().-]/g, '');

const isValidPhoneNumber = (value) =>
  /^(?:09\d{9}|\+?[1-9]\d{7,14}|00[1-9]\d{6,14})$/.test(normalizePhoneNumber(value));

if (productNotifyForm && productNotifyPhone) {
  const validateNotifyPhone = () => {
    productNotifyPhone.setCustomValidity(
      isValidPhoneNumber(productNotifyPhone.value) ? '' : 'لطفاً شماره تماس معتبر وارد کنید.'
    );
  };

  productNotifyPhone.addEventListener('input', () => {
    validateNotifyPhone();
    if (!productNotifyStatus.hidden) setProductModalStatus(productNotifyStatus);
  });

  productNotifyForm.addEventListener('submit', (event) => {
    event.preventDefault();
    validateNotifyPhone();
    if (!productNotifyForm.reportValidity()) {
      setProductModalStatus(productNotifyStatus, 'شماره تماس واردشده معتبر نیست.', 'error');
      return;
    }

    setProductModalStatus(
      productNotifyStatus,
      'سامانهٔ اطلاع‌رسانی موجودی به این صفحه متصل نیست؛ درخواست ثبت نشد.',
      'error'
    );
  });
}

if (productShareDialog && productShareUrl) {
  const copyProductUrl = async () => {
    let copied = false;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(productShareUrl.value);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        productShareUrl.focus();
        productShareUrl.select();
        productShareUrl.setSelectionRange(0, productShareUrl.value.length);
        copied = typeof document.execCommand === 'function' && document.execCommand('copy');
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setProductModalStatus(productShareStatus, 'لینک محصول کپی شد.', 'success');
    } else {
      setProductModalStatus(
        productShareStatus,
        'کپی لینک انجام نشد؛ لینک را انتخاب و به‌صورت دستی کپی کنید.',
        'error'
      );
    }
  };

  productShareDialog
    .querySelector('[data-product-copy]')
    ?.addEventListener('click', copyProductUrl);
}

const productSheetMobile = window.matchMedia('(max-width: 767px)');
const productSheets = Array.from(document.querySelectorAll('.product-mobile-sheet'));
const productSheetSources = {
  about: document.querySelector('#about-product-description'),
  details: document.querySelector('#product-content-grid'),
  reviews: document.querySelector('#reviews'),
};
const productSheetDialogIds = {
  about: 'about-product-sheet',
  details: 'product-details-sheet',
  reviews: 'product-reviews-sheet',
};
const productSheetTriggers = Array.from(document.querySelectorAll('[data-mobile-sheet-target]'));
const productSheetTriggerDefaults = new Map(
  productSheetTriggers.map((trigger) => [trigger, trigger.getAttribute('aria-controls')])
);
let activeProductSheet = null;
let productSheetOpener = null;
let productSheetPreviousExpanded = null;
let productSheetCloseTimer = 0;
let productSheetScrollState = null;

const populateProductSheet = (type) => {
  const content = document.querySelector(`[data-product-sheet-content="${type}"]`);
  const source = productSheetSources[type];
  if (!content || !source) return;

  content.replaceChildren();

  if (type === 'about') {
    const paragraph = document.createElement('p');
    paragraph.textContent = source.textContent.trim();

    const imageSource = document.querySelector('.product-gallery-wrapper figure img');
    const image = imageSource?.cloneNode();
    if (image) {
      image.className = 'h-full max-h-[180px] max-w-full object-contain';
      image.loading = 'lazy';
      const figure = document.createElement('figure');
      figure.className =
        'flex h-[200px] items-center justify-center overflow-hidden rounded-[20px] bg-[#f7f7f7]';
      figure.append(image);
      content.append(paragraph, figure, paragraph.cloneNode(true));
    } else {
      content.append(paragraph);
    }
    return;
  }

  if (type === 'details') {
    const rows = Array.from(source.querySelectorAll('[data-product-item]')).map((item) => {
      const [label, value] = item.querySelectorAll('span');
      const row = document.createElement('div');
      row.className =
        'flex items-start justify-between gap-5 border-b border-[#f0eef4] py-4 last:border-b-0';

      const term = document.createElement('dt');
      term.className = 'shrink-0 text-right text-sm text-[#777]';
      term.textContent = label?.textContent.trim() ?? '';

      const description = document.createElement('dd');
      description.className = 'text-left text-sm leading-7 text-primary';
      description.textContent = value?.textContent.trim() ?? '';

      row.append(term, description);
      return row;
    });
    const list = document.createElement('dl');
    list.className = 'divide-y divide-[#f0eef4]';
    list.append(...rows);
    content.append(list);
    return;
  }

  const heading = source.querySelector('aside > h2');
  const score = source.querySelector('aside > div > [data-mobile-sheet-target="reviews"]');
  const reviewPanel = source.querySelector(':scope > div');
  const summary = document.createElement('header');
  summary.className = 'text-right';
  if (heading) {
    const title = heading.cloneNode(true);
    title.className = 'text-base font-semibold';
    title.removeAttribute('role');
    title.removeAttribute('tabindex');
    title.removeAttribute('data-mobile-sheet-target');
    title.removeAttribute('aria-haspopup');
    title.removeAttribute('aria-controls');
    summary.append(title);
  }
  if (score) {
    const scoreCopy = score.cloneNode(true);
    scoreCopy.className = 'mt-3 flex items-center justify-between gap-3';
    scoreCopy.removeAttribute('role');
    scoreCopy.removeAttribute('tabindex');
    scoreCopy.removeAttribute('data-mobile-sheet-target');
    scoreCopy.removeAttribute('aria-haspopup');
    scoreCopy.removeAttribute('aria-controls');
    summary.append(scoreCopy);
  }
  if (reviewPanel) {
    const panelCopy = reviewPanel.cloneNode(true);
    panelCopy.classList.remove('mt-5');

    panelCopy.classList.remove('items-start', 'overflow-x-auto', 'max-md:gap-2');
    panelCopy.classList.add('w-full', 'min-w-0', 'flex-col', 'gap-3');

    const [summaryCard, sorting, reviewList, pagination] = Array.from(panelCopy.children);
    summaryCard?.classList.remove('min-w-83.25', 'bg-[#e9eefa]');
    summaryCard?.classList.add('w-full', 'min-w-0', 'bg-[#F7F7F7]');

    if (sorting) {
      sorting.className = 'flex w-full flex-col gap-3 border-t border-[#E5E5E5] pt-4 text-sm';

      const sortOptions = sorting.querySelector(':scope > div');
      sortOptions?.classList.remove('items-center', 'md:gap-2');
      sortOptions?.classList.add('flex-col', 'items-start', 'gap-2');

      const sortButtons = sortOptions?.children[1];
      sortButtons?.classList.remove('items-center', 'gap-2');
      sortButtons?.classList.add('flex-wrap', 'gap-x-4', 'gap-y-2');

      const activeSort = sortButtons
        ? Array.from(sortButtons.querySelectorAll('button')).find((button) =>
            button.classList.contains('text-[#009B72]')
          )
        : null;
      activeSort?.classList.remove('text-[#009B72]');
      activeSort?.classList.add('font-semibold', 'text-[#00AB7E]');
    }

    reviewList?.classList.add('w-full', 'min-w-0', 'space-y-3');
    reviewList?.querySelectorAll(':scope > article').forEach((card) => {
      card.classList.remove('min-w-83.25');
      card.classList.add('w-full', 'min-w-0');
    });

    if (pagination) {
      pagination.className = 'mx-auto mt-4 flex w-full justify-center gap-2';
      pagination.querySelectorAll('button').forEach((button, index) => {
        button.className =
          index === 0
            ? 'flex size-9 items-center justify-center rounded-lg bg-[#00AB7E] font-semibold text-white'
            : 'flex size-9 items-center justify-center rounded-lg border border-[#E5E5E5] text-[#121113] transition-colors hover:border-[#008D69] hover:text-[#008D69] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00AB7E]';
      });
    }

    content.append(summary, panelCopy);
  } else {
    content.append(summary);
  }
};

const syncProductSheetTriggers = () => {
  productSheetTriggers.forEach((trigger) => {
    const type = trigger.dataset.mobileSheetTarget;
    const desktopControls = productSheetTriggerDefaults.get(trigger);
    if (productSheetMobile.matches) {
      trigger.setAttribute('aria-controls', productSheetDialogIds[type]);
      trigger.setAttribute('aria-haspopup', 'dialog');
      if (trigger.tagName !== 'BUTTON') {
        trigger.setAttribute('role', 'button');
        trigger.setAttribute('tabindex', '0');
      }
      return;
    }

    if (desktopControls) trigger.setAttribute('aria-controls', desktopControls);
    else trigger.removeAttribute('aria-controls');
    trigger.removeAttribute('aria-haspopup');
    if (trigger.tagName !== 'BUTTON') {
      trigger.removeAttribute('role');
      trigger.removeAttribute('tabindex');
    }
  });
};

syncProductSheetTriggers();

const lockProductSheetScroll = () => {
  productSheetScrollState = {
    body: document.body.style.overflow,
    html: document.documentElement.style.overflow,
  };
  document.body.style.overflow = 'hidden';
  document.documentElement.style.overflow = 'hidden';
};

const unlockProductSheetScroll = () => {
  if (!productSheetScrollState) return;
  document.body.style.overflow = productSheetScrollState.body;
  document.documentElement.style.overflow = productSheetScrollState.html;
  productSheetScrollState = null;
};

const finishProductSheetClose = (dialog) => {
  window.clearTimeout(productSheetCloseTimer);
  productSheetCloseTimer = 0;
  if (dialog.open) dialog.close();
  delete dialog.dataset.state;
  unlockProductSheetScroll();
  activeProductSheet = null;
  if (productSheetOpener) {
    if (productSheetPreviousExpanded === null) productSheetOpener.removeAttribute('aria-expanded');
    else productSheetOpener.setAttribute('aria-expanded', productSheetPreviousExpanded);
  }
  productSheetPreviousExpanded = null;
  if (productSheetOpener?.isConnected) productSheetOpener.focus({ preventScroll: true });
  productSheetOpener = null;
};

const closeProductSheet = (dialog = activeProductSheet) => {
  if (!dialog?.open || dialog.dataset.state === 'closing') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finishProductSheetClose(dialog);
    return;
  }
  dialog.dataset.state = 'closing';
  productSheetCloseTimer = window.setTimeout(() => finishProductSheetClose(dialog), 320);
};

const openProductSheet = (type, opener) => {
  if (!productSheetMobile.matches || activeProductSheet) return;
  const dialog = document.querySelector(
    `#${
      type === 'about'
        ? 'about-product-sheet'
        : type === 'details'
          ? 'product-details-sheet'
          : 'product-reviews-sheet'
    }`
  );
  if (!dialog) return;

  populateProductSheet(type);
  activeProductSheet = dialog;
  productSheetOpener = opener;
  productSheetPreviousExpanded = opener.getAttribute('aria-expanded');
  opener.setAttribute('aria-expanded', 'true');
  lockProductSheetScroll();
  dialog.showModal();
  dialog.dataset.state = 'opening';
  window.requestAnimationFrame(() => {
    if (dialog.open && dialog.dataset.state === 'opening') dialog.dataset.state = 'open';
  });
  dialog.querySelector('[data-product-sheet-close]')?.focus({ preventScroll: true });
};

productSheets.forEach((dialog) => {
  dialog.querySelector('[data-product-sheet-close]')?.addEventListener('click', () => {
    closeProductSheet(dialog);
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeProductSheet(dialog);
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    ) {
      closeProductSheet(dialog);
    }
  });
  dialog.addEventListener('transitionend', (event) => {
    if (
      event.target === dialog &&
      event.propertyName === 'transform' &&
      dialog.dataset.state === 'closing'
    ) {
      finishProductSheetClose(dialog);
    }
  });
});

productSheetMobile.addEventListener('change', () => {
  if (!productSheetMobile.matches && activeProductSheet) {
    finishProductSheetClose(activeProductSheet);
  }
  syncProductSheetTriggers();
});

document.querySelectorAll('[data-expand-toggle]').forEach((toggle) => {
  const contentId = productSheetTriggerDefaults.get(toggle) || toggle.getAttribute('aria-controls');
  const content = contentId ? document.getElementById(contentId) : null;
  const label = toggle.querySelector('[data-expand-label]');

  if (!content || !label) return;

  const setExpandedState = (expanded) => {
    toggle.setAttribute('aria-expanded', String(expanded));
    content.dataset.expanded = String(expanded);
    content.setAttribute('aria-hidden', String(!expanded));
    content.inert = !expanded;
    label.textContent = expanded ? 'مشاهده کمتر' : 'مشاهده بیشتر';
  };

  setExpandedState(toggle.getAttribute('aria-expanded') === 'true');
  toggle.addEventListener('click', () => {
    if (productSheetMobile.matches && toggle.dataset.mobileSheetTarget) {
      openProductSheet(toggle.dataset.mobileSheetTarget, toggle);
      return;
    }
    setExpandedState(toggle.getAttribute('aria-expanded') !== 'true');
  });
});

document.querySelectorAll('[data-mobile-sheet-target="reviews"]').forEach((opener) => {
  opener.addEventListener('click', () => openProductSheet('reviews', opener));
  opener.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openProductSheet('reviews', opener);
  });
});

const productContentToggle = document.querySelector('[data-product-content-toggle]');
const productContentGrid = document.getElementById('product-content-grid');

if (productContentToggle && productContentGrid) {
  const productContentLabel = productContentToggle.querySelector('[data-product-content-label]');
  const productContentItems = Array.from(
    productContentGrid.querySelectorAll('[data-product-item]')
  );
  const productContentMobile = window.matchMedia('(max-width: 767px)');

  const updateProductContent = (expanded) => {
    productContentToggle.setAttribute('aria-expanded', String(expanded));
    productContentGrid.dataset.expanded = String(expanded);
    productContentLabel.textContent = expanded ? 'مشاهده کمتر' : 'مشاهده بیشتر';

    productContentItems.forEach((item) => {
      const hidden =
        !expanded &&
        (item.hasAttribute('data-expanded-only') ||
          (productContentMobile.matches && item.hasAttribute('data-mobile-extra')));

      item.classList.toggle('invisible', hidden);
      item.classList.add('flex');
      item.setAttribute('aria-hidden', String(hidden));
      item.inert = hidden;
    });
  };

  updateProductContent(false);
  productContentToggle.addEventListener('click', () => {
    if (productSheetMobile.matches && productContentToggle.dataset.mobileSheetTarget) {
      openProductSheet(productContentToggle.dataset.mobileSheetTarget, productContentToggle);
      return;
    }
    updateProductContent(productContentToggle.getAttribute('aria-expanded') !== 'true');
  });
  productContentMobile.addEventListener('change', () => {
    updateProductContent(productContentToggle.getAttribute('aria-expanded') === 'true');
  });
}

const reviewVoteSelections = new Map();
const reviewVoteCountFormatter = new Intl.NumberFormat('fa-IR');

document.addEventListener('click', (event) => {
  const voteButton = event.target.closest('[data-review-vote]');
  const reviewCard = voteButton?.closest('[data-review-card]');
  const reviewId = reviewCard?.dataset.reviewCard;
  if (!voteButton || !reviewCard || !reviewId) return;

  const selectedVote = reviewVoteSelections.get(reviewId) ?? '';
  const nextVote =
    selectedVote === voteButton.dataset.reviewVote ? '' : voteButton.dataset.reviewVote;

  if (nextVote) reviewVoteSelections.set(reviewId, nextVote);
  else reviewVoteSelections.delete(reviewId);

  document.querySelectorAll('[data-review-card]').forEach((card) => {
    if (card.dataset.reviewCard !== reviewId) return;
    card.dataset.selectedVote = nextVote;

    card.querySelectorAll('[data-review-vote]').forEach((button) => {
      const voteType = button.dataset.reviewVote;
      const isSelected = voteType === nextVote;
      const isLike = voteType === 'like';
      button.setAttribute('aria-pressed', String(isSelected));
      button.classList.toggle('text-primary', !isSelected);
      button.classList.toggle('text-[#00AB7E]', isSelected && isLike);
      button.classList.toggle('text-[#E12929]', isSelected && !isLike);
      const icon = button.querySelector('[data-review-vote-icon]');
      icon?.classList.toggle('fill-current', isSelected);
      icon?.classList.toggle('fill-none', !isSelected);

      const count = button.querySelector('[data-review-vote-count]');
      if (count) {
        const baseCount = Number(count.dataset.baseCount ?? 0);
        count.textContent = reviewVoteCountFormatter.format(baseCount + Number(isSelected));
      }
    });
  });
});

const productReviewDialog = document.getElementById('product-review-modal');

if (productReviewDialog && typeof productReviewDialog.showModal === 'function') {
  const reviewForm = document.getElementById('product-review-form');
  const reviewName = document.getElementById('review-name');
  const reviewEmail = document.getElementById('review-email');
  const reviewMessage = document.getElementById('review-message');
  const reviewStatus = document.getElementById('product-review-status');
  const reviewOpeners = Array.from(document.querySelectorAll('[data-review-open]'));
  const reviewCancel = productReviewDialog.querySelector('[data-review-cancel]');
  const mobileReviewDialog = window.matchMedia('(max-width: 767px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reviewOpener = null;
  let previousBodyOverflow = '';
  let previousHtmlOverflow = '';
  let scrollLocked = false;
  let reviewCloseTimer = 0;

  const updateReviewRatings = () => {
    productReviewDialog.querySelectorAll('[data-rating-group]').forEach((group) => {
      const caption = group.closest('fieldset')?.querySelector('legend')?.textContent.trim() ?? '';
      const selected = Number(group.querySelector('input[type="radio"]:checked')?.value ?? 0);
      group.querySelectorAll('input[type="radio"]').forEach((radio) => {
        radio.setAttribute('aria-label', `${caption}: ${radio.value} از ۵`);
      });
      group.querySelectorAll('[data-rating-star]').forEach((star) => {
        const active = Number(star.dataset.ratingStar) <= selected;
        star.classList.toggle('text-[#FFB028]', active);
        star.classList.toggle('text-[#DCDDDF]', !active);
      });
    });
  };

  const setReviewStatus = (message) => {
    reviewStatus.textContent = message;
    reviewStatus.hidden = !message;
    reviewStatus.classList.toggle('hidden', !message);
  };

  const lockReviewScroll = () => {
    if (!mobileReviewDialog.matches || scrollLocked) return;
    previousBodyOverflow = document.body.style.overflow;
    previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    scrollLocked = true;
  };

  const unlockReviewScroll = () => {
    if (!scrollLocked) return;
    document.body.style.overflow = previousBodyOverflow;
    document.documentElement.style.overflow = previousHtmlOverflow;
    scrollLocked = false;
  };

  const restoreReviewFocus = () => {
    if (reviewOpener?.isConnected) reviewOpener.focus({ preventScroll: true });
    reviewOpener = null;
  };

  const openReviewDialog = (opener) => {
    if (productReviewDialog.open) return;
    reviewOpener = opener;
    reviewForm.reset();
    validateReviewFields();
    setReviewStatus('');
    updateReviewRatings();
    lockReviewScroll();
    productReviewDialog.showModal();
    productReviewDialog.dataset.state = 'opening';
    reviewName.focus({ preventScroll: true });

    if (reducedMotion.matches) {
      productReviewDialog.dataset.state = 'open';
    } else {
      window.requestAnimationFrame(() => {
        if (productReviewDialog.open && productReviewDialog.dataset.state === 'opening') {
          productReviewDialog.dataset.state = 'open';
        }
      });
    }
  };

  const finishReviewClose = () => {
    window.clearTimeout(reviewCloseTimer);
    reviewCloseTimer = 0;
    if (productReviewDialog.open) productReviewDialog.close();
    delete productReviewDialog.dataset.state;
    unlockReviewScroll();
    restoreReviewFocus();
  };

  const closeReviewDialog = () => {
    if (!productReviewDialog.open || productReviewDialog.dataset.state === 'closing') return;
    if (reducedMotion.matches) {
      finishReviewClose();
      return;
    }

    productReviewDialog.dataset.state = 'closing';
    reviewCloseTimer = window.setTimeout(finishReviewClose, 260);
  };

  reviewOpeners.forEach((opener) => {
    opener.addEventListener('click', () => openReviewDialog(opener));
  });
  reviewCancel?.addEventListener('click', closeReviewDialog);
  productReviewDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeReviewDialog();
  });
  productReviewDialog.addEventListener('click', (event) => {
    if (event.target !== productReviewDialog) return;
    const bounds = productReviewDialog.getBoundingClientRect();
    const outside =
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom;
    if (outside) closeReviewDialog();
  });
  productReviewDialog.addEventListener('transitionend', (event) => {
    if (
      event.target === productReviewDialog &&
      event.propertyName === 'opacity' &&
      productReviewDialog.dataset.state === 'closing'
    ) {
      finishReviewClose();
    }
  });
  productReviewDialog.addEventListener('change', (event) => {
    if (event.target.matches('input[type="radio"][name^="product-"]')) updateReviewRatings();
  });

  const validateReviewFields = () => {
    reviewName.setCustomValidity(
      reviewName.value.trim() ? '' : 'لطفاً نام و نام خانوادگی خود را وارد کنید.'
    );
    reviewEmail.setCustomValidity(
      reviewEmail.value && reviewEmail.validity.typeMismatch
        ? 'لطفاً یک نشانی ایمیل معتبر وارد کنید.'
        : ''
    );
    reviewMessage.setCustomValidity(
      reviewMessage.value.trim() ? '' : 'لطفاً متن دیدگاه خود را بنویسید.'
    );
  };

  [reviewName, reviewEmail, reviewMessage].forEach((field) => {
    field.addEventListener('input', () => {
      validateReviewFields();
      if (!reviewStatus.hidden) setReviewStatus('');
    });
  });

  reviewForm.addEventListener('submit', (event) => {
    event.preventDefault();
    validateReviewFields();

    if (!reviewForm.reportValidity()) {
      setReviewStatus('لطفاً فیلدهای مشخص‌شده را بررسی کنید.');
      return;
    }

    setReviewStatus(
      'فرم معتبر است؛ این صفحه به سامانهٔ ثبت دیدگاه متصل نیست و نظر شما ارسال نشده است.'
    );
  });
}

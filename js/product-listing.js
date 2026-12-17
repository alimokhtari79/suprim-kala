const productSection = document.querySelector('#products');
const productGrid = productSection?.querySelector('[data-product-grid]');
const filterPanel = productSection?.querySelector('.product-filter-panel');
const filterDialog = document.querySelector('#mobile-product-filter');
const sortDialog = document.querySelector('#mobile-product-sort');
const filterContent = filterDialog?.querySelector('[data-mobile-filter-content]');
const filterTrigger = document.querySelector('[data-open-product-filter]');
const sortTrigger = document.querySelector('[data-open-product-sort]');
const productSearch = document.querySelector('[data-product-search]');
const productCount = productSection?.querySelector('[data-product-count]');
const emptyState = productSection?.querySelector('[data-products-empty]');
const sortButtons = Array.from(document.querySelectorAll('[data-sort]'));
const mobileViewport = window.matchMedia('(max-width: 767px)');
const filterPlaceholder = document.createComment('product filter panel position');
const originalProducts = Array.from(productGrid?.querySelectorAll('article') ?? []);
const productFacetKeys = {
  brand: 'brand',
  category: 'category',
  color: 'color',
  manufacturer: 'manufacturer',
  freeShipping: 'freeShipping',
  nearExpiration: 'nearExpiration',
};

let filterOpener = null;
let sortOpener = null;
let filterDraft = null;
let activeSort = 'newest';

const toEnglishDigits = (value) =>
  String(value).replace(/[۰-۹]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit));

const toPersianDigits = (value) => String(value).replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[digit]);
const parsePrice = (value) => Number(toEnglishDigits(value).replace(/[^\d]/g, '')) || 0;

const getProductPrice = (card) => {
  const currentPrice = card.querySelector('[class*="text-[#00AB7E]"]');
  return parsePrice(currentPrice?.textContent ?? '');
};

const getProductTitle = (card) => card.querySelector('.line-clamp-1')?.textContent.trim() ?? '';

const initializeProductData = () => {
  originalProducts.forEach((card, index) => {
    card.dataset.originalOrder = String(index);
    card.dataset.price = String(getProductPrice(card));
    card.dataset.title = getProductTitle(card);
    if (!card.dataset.category) card.dataset.category = getProductTitle(card);
  });

  const categoryOptions = document.querySelector('[data-category-options]');
  if (!categoryOptions) return;
  const categories = [
    ...new Set(originalProducts.map((card) => card.dataset.category).filter(Boolean)),
  ];
  categories.forEach((category, index) => {
    const label = document.createElement('label');
    label.className = 'product-check-row';
    const text = document.createElement('span');
    text.className = 'product-check-text';
    text.textContent = category;
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = 'category';
    input.value = category;
    input.dataset.productFilter = 'category';
    input.id = `product-category-${index}`;
    const box = document.createElement('span');
    box.className = 'product-check-box';
    box.setAttribute('aria-hidden', 'true');
    label.append(text, input, box);
    categoryOptions.append(label);
  });
  if (!categories.length) {
    const empty = document.createElement('p');
    empty.className = 'product-category-empty';
    empty.textContent = 'دسته‌بندی‌ای برای محصولات ثبت نشده است.';
    categoryOptions.append(empty);
  }
};

const getSelectedFacetValues = (key) =>
  Array.from(document.querySelectorAll(`[data-product-filter="${key}"]:checked`)).map((input) =>
    input.value.trim().toLocaleLowerCase('fa')
  );

const sortProductCards = (sort) => {
  activeSort = sort;
  sortButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.sort === sort));
  });
  const selectedLabel = sortButtons.find((button) => button.dataset.sort === sort)?.textContent.trim();
  const triggerLabel = sortTrigger?.querySelector('[data-sort-label]');
  if (triggerLabel && selectedLabel) triggerLabel.textContent = `مرتب‌سازی: ${selectedLabel}`;
  const cards = [...originalProducts];
  if (sort === 'low') cards.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
  if (sort === 'high') cards.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));
  if (sort === 'newest' || sort === 'relevant') {
    cards.sort((a, b) => Number(a.dataset.originalOrder) - Number(b.dataset.originalOrder));
  }
  cards.forEach((card) => productGrid?.append(card));
};

const cardMatchesFacet = (card, key, selectedValues) => {
  if (!selectedValues.length) return true;
  const attributeName = productFacetKeys[key];
  const rawValue = card.dataset[attributeName];
  const values = String(rawValue ?? '')
    .split(/[|,]/)
    .map((value) => value.trim().toLocaleLowerCase('fa'))
    .filter(Boolean);
  return selectedValues.some((value) => values.includes(value));
};

const applyProductFilters = () => {
  if (!productGrid) return;
  const query = toEnglishDigits(productSearch?.value.trim().toLocaleLowerCase('fa') ?? '');
  const activeGroups = ['brand', 'category', 'color', 'manufacturer'];
  const selectedByGroup = Object.fromEntries(
    activeGroups.map((key) => [key, getSelectedFacetValues(key)])
  );
  const minPriceInput = document.querySelector('[data-price-input="min"]');
  const maxPriceInput = document.querySelector('[data-price-input="max"]');
  const hasPriceLimit = Boolean(minPriceInput?.dataset.dirty || maxPriceInput?.dataset.dirty);
  const minPrice = parsePrice(minPriceInput?.value ?? '0');
  const maxPrice = parsePrice(maxPriceInput?.value ?? '120000000');
  const requireFreeShipping = Boolean(
    document.querySelector('[data-product-filter="freeShipping"]:checked')
  );
  const requireNearExpiration = Boolean(
    document.querySelector('[data-product-filter="nearExpiration"]:checked')
  );
  let visibleCount = 0;

  originalProducts.forEach((card) => {
    const searchableText = toEnglishDigits(
      `${card.dataset.title} ${card.textContent}`.toLocaleLowerCase('fa')
    );
    const matchesSearch = !query || searchableText.includes(query);
    const matchesFacets = activeGroups.every((key) =>
      cardMatchesFacet(card, key, selectedByGroup[key])
    );
    const price = Number(card.dataset.price) || 0;
    const matchesPrice = !hasPriceLimit || (price >= minPrice && price <= maxPrice);
    const matchesFreeShipping = !requireFreeShipping || card.dataset.freeShipping === 'true';
    const matchesExpiration = !requireNearExpiration || card.dataset.nearExpiration === 'true';
    card.hidden = !(
      matchesSearch &&
      matchesFacets &&
      matchesPrice &&
      matchesFreeShipping &&
      matchesExpiration
    );
    if (!card.hidden) visibleCount += 1;
  });

  if (productCount) productCount.textContent = toPersianDigits(visibleCount);
  if (emptyState) emptyState.hidden = visibleCount !== 0;
};

const getFilterSnapshot = () => ({
  checks: Array.from(document.querySelectorAll('[data-product-filter]')).map((input) => [
    input,
    input.checked,
  ]),
  prices: Array.from(document.querySelectorAll('[data-price-input]')).map((input) => [
    input,
    input.value,
    input.dataset.dirty,
  ]),
  ranges: Array.from(document.querySelectorAll('[data-price-range]')).map((input) => [
    input,
    input.value,
    input.dataset.dirty,
  ]),
  search: productSearch?.value ?? '',
  categorySearch: document.querySelector('[data-category-search]')?.value ?? '',
});

const restoreFilterSnapshot = () => {
  if (!filterDraft) return;
  filterDraft.checks.forEach(([input, checked]) => {
    if (input.isConnected) input.checked = checked;
  });
  filterDraft.prices.forEach(([input, value, dirty]) => {
    if (!input.isConnected) return;
    input.value = value;
    if (dirty === undefined) delete input.dataset.dirty;
    else input.dataset.dirty = dirty;
  });
  filterDraft.ranges.forEach(([input, value, dirty]) => {
    if (!input.isConnected) return;
    input.value = value;
    if (dirty === undefined) delete input.dataset.dirty;
    else input.dataset.dirty = dirty;
  });
  if (productSearch) productSearch.value = filterDraft.search;
  const categorySearch = document.querySelector('[data-category-search]');
  if (categorySearch) categorySearch.value = filterDraft.categorySearch;
  filterDraft = null;
  updateCategoryOptions();
};

const updateCategoryOptions = () => {
  const query =
    document.querySelector('[data-category-search]')?.value.trim().toLocaleLowerCase('fa') ?? '';
  document.querySelectorAll('[data-category-options] .product-check-row').forEach((row) => {
    row.hidden = !row
      .querySelector('.product-check-text')
      ?.textContent.toLocaleLowerCase('fa')
      .includes(query);
  });
};

const setPricePair = (field, value) => {
  const kind = field.dataset.priceInput || field.dataset.priceRange;
  const input = document.querySelector(`[data-price-input="${kind}"]`);
  const range = document.querySelector(`[data-price-range="${kind}"]`);
  const otherKind = kind === 'min' ? 'max' : 'min';
  const otherInput = document.querySelector(`[data-price-input="${otherKind}"]`);
  const otherRange = document.querySelector(`[data-price-range="${otherKind}"]`);
  const numericValue = Math.max(0, Math.min(120000000, parsePrice(value)));
  const otherValue = parsePrice(otherInput?.value ?? (otherKind === 'max' ? '120000000' : '0'));
  const boundedValue =
    kind === 'min' ? Math.min(numericValue, otherValue) : Math.max(numericValue, otherValue);
  if (input) {
    input.value = toPersianDigits(boundedValue.toLocaleString('en-US'));
    input.dataset.dirty = 'true';
  }
  if (range) {
    range.value = String(boundedValue);
    range.dataset.dirty = 'true';
    range.setAttribute(
      'aria-valuetext',
      `${toPersianDigits(boundedValue.toLocaleString('en-US'))} تومان`
    );
  }
  if (otherRange && otherInput) {
    otherRange.value = String(otherValue);
    otherRange.setAttribute(
      'aria-valuetext',
      `${toPersianDigits(otherValue.toLocaleString('en-US'))} تومان`
    );
  }
};

const clearFilterValues = () => {
  document.querySelectorAll('[data-product-filter]').forEach((input) => {
    input.checked = false;
  });
  document.querySelectorAll('[data-price-input]').forEach((input) => {
    input.value = input.dataset.priceInput === 'min' ? '۱,۲۰۰,۰۰۰' : '۱۲۰,۰۰۰,۰۰۰';
    delete input.dataset.dirty;
  });
  document.querySelectorAll('[data-price-range]').forEach((input) => {
    input.value = input.dataset.priceRange === 'min' ? '0' : '120000000';
    delete input.dataset.dirty;
  });
  document.querySelectorAll('[data-category-search]').forEach((input) => {
    input.value = '';
  });
  if (productSearch) productSearch.value = '';
  updateCategoryOptions();
};

const moveFilterPanelToDialog = () => {
  if (!filterPanel || !filterContent || filterPlaceholder.parentNode) return;
  filterPanel.before(filterPlaceholder);
  filterPanel.classList.add('is-mobile-modal-panel');
  filterContent.append(filterPanel);
};

const restoreFilterPanel = () => {
  if (!filterPlaceholder.parentNode || !filterPanel) return;
  filterPanel.classList.remove('is-mobile-modal-panel');
  filterPlaceholder.before(filterPanel);
  filterPlaceholder.remove();
};

const openDialog = (dialog, opener) => {
  if (!mobileViewport.matches || !dialog || dialog.open) return;
  if (dialog === filterDialog) {
    filterDraft = getFilterSnapshot();
    moveFilterPanelToDialog();
    filterOpener = opener;
  } else {
    sortOpener = opener;
  }
  opener?.setAttribute('aria-expanded', 'true');
  dialog.showModal();
  dialog.querySelector('[data-close-product-dialog]')?.focus({ preventScroll: true });
};

const closeDialog = (dialog, applyDraft = false) => {
  if (!dialog?.open) return;
  if (dialog === filterDialog) {
    if (applyDraft) {
      applyProductFilters();
      filterDraft = null;
    } else {
      restoreFilterSnapshot();
    }
  }
  dialog.close();
};

initializeProductData();
sortProductCards(activeSort);
applyProductFilters();

filterTrigger?.addEventListener('click', () => openDialog(filterDialog, filterTrigger));
sortTrigger?.addEventListener('click', () => openDialog(filterDialog, sortTrigger));

document.addEventListener('click', (event) => {
  const closeButton = event.target.closest('[data-close-product-dialog]');
  if (closeButton) {
    closeDialog(closeButton.closest('dialog'));
    return;
  }

  const clearButton = event.target.closest('[data-clear-products], [data-mobile-clear-filters]');
  if (clearButton) {
    clearFilterValues();
    if (!filterDialog?.open) applyProductFilters();
    return;
  }

  const sortButton = event.target.closest('[data-sort]');
  if (sortButton && !sortButton.disabled) {
    sortProductCards(sortButton.dataset.sort);
    applyProductFilters();
    if (sortDialog?.open) closeDialog(sortDialog);
  }
});

document.addEventListener('click', (event) => {
  const disclosure = event.target.closest('[data-filter-disclosure]');
  if (!disclosure) return;
  const options = document.getElementById(disclosure.getAttribute('aria-controls'));
  const expanded = disclosure.getAttribute('aria-expanded') === 'true';
  disclosure.setAttribute('aria-expanded', String(!expanded));
  if (options) options.hidden = expanded;
});

document.addEventListener('input', (event) => {
  if (event.target.matches('[data-product-search]')) applyProductFilters();
  if (event.target.matches('[data-category-search]')) updateCategoryOptions();
  if (event.target.matches('[data-price-input], [data-price-range]')) {
    setPricePair(event.target, event.target.value);
    if (!filterDialog?.open) applyProductFilters();
  }
});

document.addEventListener('change', (event) => {
  if (event.target.matches('[data-product-filter]') && !filterDialog?.open) {
    applyProductFilters();
  }
});

document.querySelector('[data-apply-product-filters]')?.addEventListener('click', () => {
  closeDialog(filterDialog, true);
});

filterDialog?.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeDialog(filterDialog);
});
sortDialog?.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeDialog(sortDialog);
});

for (const dialog of [filterDialog, sortDialog]) {
  dialog?.addEventListener('close', () => {
    const isFilterDialog = dialog === filterDialog;
    if (isFilterDialog) restoreFilterPanel();
    const opener = isFilterDialog ? filterOpener : sortOpener;
    opener?.setAttribute('aria-expanded', 'false');
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  });
}

mobileViewport.addEventListener('change', (event) => {
  if (event.matches) return;
  if (filterDialog?.open) closeDialog(filterDialog);
  if (sortDialog?.open) closeDialog(sortDialog);
  restoreFilterPanel();
});

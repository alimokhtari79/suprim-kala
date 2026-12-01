const cartOverlay = document.querySelector('[data-cart-overlay]');
const cartDialog = cartOverlay?.querySelector('[data-cart-dialog]');

if (cartOverlay && cartDialog) {
  const cartTriggers = Array.from(document.querySelectorAll('[data-cart-trigger]'));
  const cartItems = cartOverlay.querySelector('[data-cart-items]');
  const countLabel = cartOverlay.querySelector('[data-cart-item-count]');
  const totalLabel = cartOverlay.querySelector('[data-cart-total]');
  const originalTotalLabel = cartOverlay.querySelector('[data-cart-original-total]');
  let lastCartTrigger = null;

  const formatPersianNumber = (value) => new Intl.NumberFormat('fa-IR').format(value);

  const updateCartSummary = () => {
    const items = Array.from(cartItems.querySelectorAll('[data-cart-item]'));
    const itemCount = items.reduce(
      (total, item) => total + Number(item.querySelector('[data-quantity-value]')?.dataset.quantity ?? 0),
      0
    );
    const total = itemCount * 600000;

    countLabel.textContent = formatPersianNumber(itemCount);
    totalLabel.textContent = formatPersianNumber(total);
    originalTotalLabel.textContent = formatPersianNumber(itemCount * 680000);
    document.querySelectorAll('[data-cart-trigger-count]').forEach((label) => {
      label.textContent = formatPersianNumber(itemCount);
    });

    if (items.length === 0) {
      cartItems.innerHTML = '<p class="cart-empty">سبد خرید شما خالی است.</p>';
    }
  };

  const openCart = (trigger) => {
    lastCartTrigger = trigger ?? document.activeElement;
    cartOverlay.inert = false;
    cartOverlay.setAttribute('aria-hidden', 'false');
    cartOverlay.classList.add('is-open');
    document.body.classList.add('overflow-hidden');
    cartTriggers.forEach((button) => button.setAttribute('aria-expanded', 'true'));
    requestAnimationFrame(() => cartDialog.focus());
  };

  const closeCart = () => {
    if (!cartOverlay.classList.contains('is-open')) return;
    cartOverlay.classList.remove('is-open');
    cartOverlay.setAttribute('aria-hidden', 'true');
    cartOverlay.inert = true;
    document.body.classList.remove('overflow-hidden');
    cartTriggers.forEach((button) => button.setAttribute('aria-expanded', 'false'));
    lastCartTrigger?.focus?.();
  };

  cartTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openCart(trigger));
  });

  // The mobile navigation is inserted at runtime by site-navigation.js.
  document.addEventListener('click', (event) => {
    const mobileCartLink = event.target.closest('[data-bottom-navigation-item="cart"]');
    if (!mobileCartLink) return;
    event.preventDefault();
    openCart(mobileCartLink);
  });

  cartOverlay.addEventListener('click', (event) => {
    if (event.target.closest('[data-cart-close]')) closeCart();

    const quantityButton = event.target.closest('[data-quantity-change]');
    if (!quantityButton) return;

    const item = quantityButton.closest('[data-cart-item]');
    const quantityLabel = item?.querySelector('[data-quantity-value]');
    if (!item || !quantityLabel) return;

    const nextQuantity = Number(quantityLabel.dataset.quantity) + Number(quantityButton.dataset.quantityChange);
    if (nextQuantity <= 0) {
      item.remove();
    } else {
      quantityLabel.dataset.quantity = String(nextQuantity);
      quantityLabel.textContent = formatPersianNumber(nextQuantity);
    }
    updateCartSummary();
  });

  cartOverlay.querySelector('[data-cart-checkout]')?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('site:checkout-request'));
    closeCart();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeCart();

    if (event.key !== 'Tab' || !cartOverlay.classList.contains('is-open')) return;
    const focusableElements = Array.from(
      cartDialog.querySelectorAll('button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])')
    );
    const first = focusableElements[0];
    const last = focusableElements.at(-1);

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  });

  cartItems.querySelectorAll('[data-quantity-value]').forEach((quantityLabel) => {
    quantityLabel.dataset.quantity = '1';
  });
  updateCartSummary();
}

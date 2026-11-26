// Add the same fixed mobile navigation to every static page without duplicating its markup.
const sitePath = window.location.pathname;
const isSiteHome = sitePath === '/' || sitePath.endsWith('/index.html');
const desktopHeaderNavigation = document.querySelector('[data-header-navigation]');

if (desktopHeaderNavigation) {
  const desktopHeaderViewport = window.matchMedia('(min-width: 1024px)');
  const scrollDirectionThreshold = 8;
  let headerScrollReference = window.scrollY;

  const showDesktopHeaderNavigation = () => {
    desktopHeaderNavigation.classList.remove(
      '-translate-y-full',
      'pointer-events-none',
      'opacity-0'
    );
    desktopHeaderNavigation.setAttribute('aria-hidden', 'false');
  };

  const hideDesktopHeaderNavigation = () => {
    desktopHeaderNavigation.classList.add('-translate-y-full', 'pointer-events-none', 'opacity-0');
    desktopHeaderNavigation.setAttribute('aria-hidden', 'true');
  };

  window.addEventListener(
    'scroll',
    () => {
      const currentScroll = Math.max(window.scrollY, 0);

      if (!desktopHeaderViewport.matches || currentScroll <= scrollDirectionThreshold) {
        showDesktopHeaderNavigation();
        headerScrollReference = currentScroll;
        return;
      }

      const scrollDelta = currentScroll - headerScrollReference;
      if (scrollDelta >= scrollDirectionThreshold) {
        hideDesktopHeaderNavigation();
        headerScrollReference = currentScroll;
      } else if (scrollDelta <= -scrollDirectionThreshold) {
        showDesktopHeaderNavigation();
        headerScrollReference = currentScroll;
      }
    },
    { passive: true }
  );

  desktopHeaderViewport.addEventListener('change', () => {
    showDesktopHeaderNavigation();
    headerScrollReference = Math.max(window.scrollY, 0);
  });
}

const mobileNavigation = document.createElement('nav');

mobileNavigation.className =
  'fixed inset-x-4 bottom-[max(12px,env(safe-area-inset-bottom))] z-[80] mx-auto flex h-17.5 max-w-[420px] items-center justify-around rounded-xl border border-[#0000000D] bg-white px-2 shadow-[0_4px_20px_#00000010] backdrop-blur-sm lg:hidden';
mobileNavigation.setAttribute('aria-label', 'ناوبری موبایل');
mobileNavigation.dataset.globalBottomNavigation = '';

mobileNavigation.innerHTML = `
  <a class="flex  min-w-[58px] flex-col items-center justify-center gap-2 rounded-lg px-2 py-1 text-[#969596] transition-colors duration-200 hover:text-[#00AB7E] focus-visible:ring-2 focus-visible:ring-[#00AB7E]" href="/" data-bottom-navigation-item="home" aria-label="خانه">
    <img src="/assets/icons/home-icon.svg" />
    <span class="text-xs leading-3">خانه</span>
  </a>
  ${
    isSiteHome
      ? `
  <button class="flex min-w-[58px] flex-col items-center justify-center gap-2 rounded-lg px-2 py-1 text-[#969596] transition-colors duration-200 hover:text-[#00AB7E] focus-visible:ring-2 focus-visible:ring-[#00AB7E]" type="button" data-bottom-navigation-item="categories" data-open-mega-menu aria-label="دسته‌بندی‌ها" aria-controls="category-mega-menu" aria-expanded="false">
    <img src="/assets/icons/menu-square.svg" />
    <span class="text-xs leading-3">دسته‌بندی‌ها</span>
  </button>`
      : `
  <a class="flex min-w-[58px] flex-col items-center justify-center gap-2 rounded-lg px-2 py-1 text-[#969596] transition-colors duration-200 hover:text-[#00AB7E] focus-visible:ring-2 focus-visible:ring-[#00AB7E]" href="/pages/all-product.html" data-bottom-navigation-item="categories" aria-label="دسته‌بندی‌ها">
    <svg class="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="2" y="2" width="8" height="8" rx="2"/><rect x="14" y="2" width="8" height="8" rx="2"/><rect x="2" y="14" width="8" height="8" rx="2"/><rect x="14" y="14" width="8" height="8" rx="2"/></svg>
    <span class="text-xs leading-3">دسته‌بندی‌ها</span>
  </a>`
  }
  <a class="flex min-w-[58px] flex-col items-center justify-center gap-2 rounded-lg px-2 py-1  transition-colors duration-200 hover:text-[#00AB7E] focus-visible:ring-2 focus-visible:ring-[#00AB7E]" href="#cart" data-bottom-navigation-item="cart" aria-label="سبد خرید">
    <img class="" src="/assets/icons/shopping-basket-01.svg" alt="" />
    <span class="text-xs leading-3">سبد خرید</span>
  </a>
  <a class="flex min-w-[58px] flex-col items-center justify-center gap-2 rounded-lg px-2 py-1 text-[#969596] transition-colors duration-200 hover:text-[#00AB7E] focus-visible:ring-2 focus-visible:ring-[#00AB7E]" href="#account" data-bottom-navigation-item="account" aria-label="پروفایل">
    <img class="" src="/assets/icons/user-circle.svg" alt="" />
    <span class="text-xs leading-3">پروفایل</span>
  </a>
`;

document.body.append(mobileNavigation);

// Keep the selected destination distinct from hover and synchronize it with the open menu.
const setBottomNavigationActiveItem = (itemName) => {
  mobileNavigation.querySelectorAll('[data-bottom-navigation-item]').forEach((item) => {
    const isActive = item.dataset.bottomNavigationItem === itemName;
    item.classList.toggle('text-[#00AB7E]', isActive);
    item.classList.toggle('text-[#969596]', !isActive);
    if (isActive) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
};

setBottomNavigationActiveItem(isSiteHome ? 'home' : 'categories');

mobileNavigation.querySelector('[data-open-mega-menu]')?.addEventListener('click', (event) => {
  setBottomNavigationActiveItem('categories');
  window.dispatchEvent(
    new CustomEvent('site:open-mega-menu', { detail: { trigger: event.currentTarget } })
  );
});

window.addEventListener('site:mega-menu-open', () => setBottomNavigationActiveItem('categories'));
window.addEventListener('site:mega-menu-close', () => {
  setBottomNavigationActiveItem(isSiteHome ? 'home' : 'categories');
});

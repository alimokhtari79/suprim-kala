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
  <div class="flex min-w-[58px] flex-col items-center justify-center gap-2 rounded-lg px-2 py-1 text-[#969596]">
    <svg class="size-6 shrink-0" aria-hidden="true" width="24" height="24" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M20.1673 10.6035C20.1673 15.4464 16.0627 19.373 11.0007 19.373C10.4054 19.3737 9.81196 19.3187 9.22728 19.2089C8.80645 19.1299 8.59603 19.0904 8.44914 19.1128C8.30224 19.1352 8.09407 19.2459 7.67772 19.4673C6.49994 20.0937 5.12661 20.3149 3.80584 20.0692C4.30783 19.4518 4.65067 18.7109 4.80195 17.9167C4.89361 17.4309 4.66648 16.959 4.3263 16.6135C2.78121 15.0446 1.83398 12.9303 1.83398 10.6035C1.83398 5.76059 5.93862 1.83398 11.0007 1.83398C16.0627 1.83398 20.1673 5.76059 20.1673 10.6035Z" stroke-width="1.5" stroke-linejoin="round" stroke="currentColor"/>
<path d="M10.9965 11H11.0048M14.6591 11H14.6673M7.33398 11H7.34221" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor"/>
</svg>
    <span class="text-xs leading-3 whitespace-nowrap">چت آنلاین</span>
  </div>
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

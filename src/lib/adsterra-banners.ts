type Banner = { key: string; width: number; height: number };
export type BannerPlacement = 'primary' | 'footer' | 'sidebar-short' | 'sidebar-box' | 'sidebar-tall';

const nativeBannerKey = 'cd7e5000ddba21c2239aec856692479e';

const banners = {
  desktop: { key: '94265ca6a4c272338ddae43683a56f99', width: 728, height: 90 },
  compact: { key: 'f8e039fc40aafe2de8157e70bb4db037', width: 468, height: 60 },
  mobile: { key: 'd3dbe93708e2f6af61a0f0e1c9882b52', width: 320, height: 50 },
  rectangle: { key: 'f5653aa62643e9bec7a34c9a64756b28', width: 300, height: 250 },
  shortSkyscraper: { key: 'db82a7a10a4eb57855506c2dfd26a926', width: 160, height: 300 },
  skyscraper: { key: '3cd586bceaa0f0fe34906c1f42b067f0', width: 160, height: 600 }
} satisfies Record<string, Banner>;

const wideLayout = {
  primary: banners.desktop,
  footer: banners.compact,
  'sidebar-short': banners.shortSkyscraper,
  'sidebar-box': banners.rectangle,
  'sidebar-tall': banners.skyscraper
} satisfies Record<BannerPlacement, Banner>;

const narrowLayout = {
  primary: banners.mobile,
  footer: banners.rectangle,
  'sidebar-short': undefined,
  'sidebar-box': undefined,
  'sidebar-tall': undefined
} satisfies Record<BannerPlacement, Banner | undefined>;

function isProductionSite(): boolean {
  return ['recall-radar.app', 'www.recall-radar.app'].includes(location.hostname);
}

export function initNativeAd(): void {
  if (!isProductionSite()) return;
  const slot = document.querySelector<HTMLElement>('[data-native-ad][hidden]');
  const frame = slot?.querySelector<HTMLElement>('[data-native-ad-frame]');
  if (!slot || !frame) return;

  frame.id = 'container-' + nativeBannerKey;
  slot.hidden = false;
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return;
    observer.disconnect();

    const script = document.createElement('script');
    script.dataset.cfasync = 'false';
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.src = 'https://bauval.org/21/' + nativeBannerKey;
    script.addEventListener('error', () => { slot.hidden = true; }, { once: true });
    slot.append(script);
  }, { rootMargin: '300px 0px' });
  observer.observe(slot);
}

export function initFooterAd(): void {
  if (!document.querySelector('[data-native-ad]')) return;
  const slot = document.querySelector<HTMLElement>('[data-ad-placement="footer"]');
  const close = slot?.querySelector<HTMLButtonElement>('.page-ad-close');
  if (!slot || !close) return;

  const dismissalKey = 'recall-radar:dismissed-footer-ad';
  const dockViewport = matchMedia('(min-width: 800px) and (min-height: 500px)');
  let dismissed = false;
  try { dismissed = sessionStorage.getItem(dismissalKey) === '1'; } catch { /* Storage may be disabled. */ }

  if (dismissed && dockViewport.matches) {
    slot.dataset.adDismissed = '';
    slot.hidden = true;
    return;
  }
  if (dismissed) return;

  slot.classList.add('is-docked');
  close.addEventListener('click', () => {
    slot.dataset.adDismissed = '';
    slot.hidden = true;
    try { sessionStorage.setItem(dismissalKey, '1'); } catch { /* Dismissal still applies to this page. */ }
  }, { once: true });
}

function loadBanner(slot: HTMLElement, frame: HTMLElement, banner: Banner): Promise<void> {
  return new Promise((resolve) => {
    if (slot.hidden) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.dataset.cfasync = 'false';
    script.src = 'https://bauval.org/22/' + banner.key;
    script.addEventListener('load', () => resolve(), { once: true });
    script.addEventListener('error', () => {
      slot.hidden = true;
      resolve();
    }, { once: true });

    // Adsterra reads window.atOptions as the external script executes.
    Reflect.set(window, 'atOptions', { ...banner, format: 'iframe', params: {} });
    frame.append(script);
  });
}

export function initBannerAds(): void {
  if (!isProductionSite()) return;

  const layout = matchMedia('(min-width: 800px)').matches ? wideLayout : narrowLayout;
  const pending = new Map<HTMLElement, { frame: HTMLElement; banner: Banner }>();
  let queue = Promise.resolve();

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const slot = entry.target as HTMLElement;
      const ad = pending.get(slot);
      if (!ad) continue;
      observer.unobserve(slot);
      pending.delete(slot);
      queue = queue.then(() => loadBanner(slot, ad.frame, ad.banner));
    }
  }, { rootMargin: '200px 0px' });

  for (const slot of document.querySelectorAll<HTMLElement>('[data-live-ad]')) {
    if (slot.hasAttribute('data-ad-dismissed')) continue;
    const placement = slot.dataset.adPlacement as BannerPlacement;
    const banner = layout[placement];
    const frame = slot.querySelector<HTMLElement>('[data-ad-frame]');
    if (!banner || !frame) continue;

    slot.hidden = false;
    if (frame.clientWidth < banner.width) {
      slot.hidden = true;
      continue;
    }
    pending.set(slot, { frame, banner });
    observer.observe(slot);
  }
}

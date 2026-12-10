type Banner = { key: string; width: number; height: number };
type Placement = 'primary' | 'middle' | 'footer';

const banners = {
  desktop: { key: '94265ca6a4c272338ddae43683a56f99', width: 728, height: 90 },
  compact: { key: 'f8e039fc40aafe2de8157e70bb4db037', width: 468, height: 60 },
  mobile: { key: 'd3dbe93708e2f6af61a0f0e1c9882b52', width: 320, height: 50 },
  rectangle: { key: 'f5653aa62643e9bec7a34c9a64756b28', width: 300, height: 250 }
} satisfies Record<string, Banner>;

const wideLayout = {
  primary: banners.desktop,
  middle: banners.compact,
  footer: banners.mobile
} satisfies Record<Placement, Banner>;

const narrowLayout = {
  primary: banners.mobile,
  middle: undefined,
  footer: banners.rectangle
} satisfies Record<Placement, Banner | undefined>;

function loadBanner(slot: HTMLElement, frame: HTMLElement, banner: Banner): Promise<void> {
  return new Promise((resolve) => {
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
  if (!['recall-radar.app', 'www.recall-radar.app'].includes(location.hostname)) return;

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
    const placement = slot.dataset.adPlacement as Placement;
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

import approvedBrandLogos from '../../data/processed/brand-logos.json' with { type: 'json' };

type BrandWatchIdentity = {
  slug: string;
  name: string;
  logoSource?: string;
  logoOnDark?: boolean;
};

// The slugs match existing brand pages. Source references identify the artwork saved in public/brand-logos.
export const featuredBrandWatches: BrandWatchIdentity[] = [
  { slug: 'ford', name: 'Ford', logoSource: 'https://commons.wikimedia.org/wiki/File:Ford_logo_flat.svg' },
  { slug: 'toyota', name: 'Toyota', logoSource: 'https://commons.wikimedia.org/wiki/File:Toyota_EU.svg' },
  { slug: 'ikea-pty', name: 'IKEA', logoSource: 'https://www.ikea.com/global/assets/logos/brand/ikea.svg' },
  { slug: 'walmart', name: 'Walmart', logoSource: 'https://corporate.walmart.com/content/dam/corporate/site-images/WMT-Spark-New-SparkYellow-RGB.svg' },
  { slug: 'bmw', name: 'BMW', logoSource: 'https://commons.wikimedia.org/wiki/File:BMW_logo_(white_%2B_grey_background_circle).svg' },
  { slug: 'honda', name: 'Honda', logoSource: 'https://commons.wikimedia.org/wiki/File:Honda_logo.svg' },
  { slug: 'tesco', name: 'Tesco', logoSource: 'https://commons.wikimedia.org/wiki/File:Tesco_2026_logo.svg' },
  { slug: 'carrefour', name: 'Carrefour', logoSource: 'https://www.carrefour.com/themes/custom/c4com/favicon.ico' },
  { slug: 'aldi', name: 'ALDI', logoSource: 'https://www.aldi.us/' },
  { slug: 'nestle', name: 'Nestlé', logoSource: 'https://commons.wikimedia.org/wiki/File:Nestl%C3%A9_textlogo.svg' },
  { slug: 'anker-innovations', name: 'Anker', logoSource: 'https://commons.wikimedia.org/wiki/File:Anker_logo.svg' },
  { slug: 'capri-sun-uk', name: 'Capri-Sun', logoSource: 'https://www.capri-sun.com/', logoOnDark: true }
];

export type VerifiedBrandLogo = { name: string; pageUrl: string; imageUrl: string };

export function getVerifiedBrandLogo(slug: string, name: string): string | undefined {
  const reviewed = (approvedBrandLogos as Record<string, VerifiedBrandLogo>)[slug];
  if (reviewed?.name.normalize('NFKC').toLowerCase() === name.normalize('NFKC').toLowerCase()) {
    return `/brand-logos/${slug}.webp`;
  }
}

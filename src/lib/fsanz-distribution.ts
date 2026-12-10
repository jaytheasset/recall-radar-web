export function fsanzDistribution(distribution: string, legacy: string): string {
  if (distribution) return distribution;
  if (/click to expand/i.test(legacy)) return '';
  return /\b(?:available|sold|distributed|purchased|stocked|supplied)\b/i.test(legacy) ? legacy : '';
}

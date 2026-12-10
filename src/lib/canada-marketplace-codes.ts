type MarketplaceProduct = { sellerSku: string; asin: string; colour: string };

export function getCanadaMarketplaceProducts(raw: unknown): MarketplaceProduct[] {
  const detail = (raw as { Detail?: { affectedProducts?: unknown } } | undefined)?.Detail;
  const rows = detail?.affectedProducts;
  if (!Array.isArray(rows)) return [];

  return rows.flatMap((row) => {
    const fields = (row as { fields?: Record<string, unknown> } | null)?.fields;
    const sellerSku = productField(fields?.msku);
    const asin = productField(fields?.asin);
    const colour = productField(fields?.colour) || productField(fields?.color);
    return sellerSku || asin ? [{ sellerSku, asin, colour }] : [];
  });
}

function productField(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

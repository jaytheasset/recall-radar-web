import { createHash } from 'node:crypto';
import { siteRecalls } from './recall-data';
import { getRecallImageForContext } from './recall-images';
import { cleanRecallDisplayText, formatRecallAction, getRecallActionSummary } from './recall-display-text';
import { getRecallDefaultActionFallback } from './recall-sources';

const checkerRecalls = siteRecalls.map((recall) => {
  const cardImage = getRecallImageForContext(recall, 'list');

  return {
    id: recall.id,
    source: recall.source,
    sourceLabel: recall.sourceLabel,
    sourceUrl: recall.sourceUrl,
    title: recall.title,
    brandNames: recall.brandNames,
    displayBrandNames: recall.displayBrandNames,
    primaryBrand: recall.primaryBrand,
    primaryBrandRawName: recall.primaryBrandRawName,
    primaryBrandSlug: recall.primaryBrandSlug,
    productNames: recall.productNames,
    primaryProductName: recall.primaryProductName,
    verifiedIdentifiers: recall.verifiedIdentifiers,
    category: recall.category,
    rawCategory: recall.rawCategory,
    categoryLabel: recall.categoryLabel,
    taxonomyProductFamily: recall.taxonomyProductFamily,
    taxonomyProductFamilyLabel: recall.taxonomyProductFamilyLabel,
    taxonomyProductType: recall.taxonomyProductType,
    taxonomyProductTypeLabel: recall.taxonomyProductTypeLabel,
    taxonomyHazardType: recall.taxonomyHazardType,
    taxonomyHazardTypeLabel: recall.taxonomyHazardTypeLabel,
    taxonomyHazardTags: recall.taxonomyHazardTags,
    taxonomyRecallDomain: recall.taxonomyRecallDomain,
    taxonomyRecallDomainLabel: recall.taxonomyRecallDomainLabel,
    taxonomyAudience: recall.taxonomyAudience,
    taxonomyAudienceLabels: recall.taxonomyAudienceLabels,
    taxonomyConfidence: recall.taxonomyConfidence,
    taxonomyNeedsReview: recall.taxonomyNeedsReview,
    taxonomyReason: recall.taxonomyReason,
    taxonomyQualityFlags: recall.taxonomyQualityFlags,
    hazard: recall.hazard,
    remedy: getRecallActionSummary(formatRecallAction(recall.remedy).text, getRecallDefaultActionFallback(recall.source)),
    recallDate: recall.recallDate,
    affectedUnits: recall.affectedUnits,
    description: cleanRecallDisplayText(recall.description),
    slug: recall.slug,
    detailPath: recall.detailPath,
    classification: recall.classification,
    reason: recall.reason,
    distributionPattern: recall.distributionPattern,
    productQuantity: recall.productQuantity,
    recallNumber: recall.recallNumber,
    status: recall.status,
    primaryImageUrl: recall.primaryImageUrl,
    primaryImageThumbnailUrl: recall.primaryImageThumbnailUrl,
    primaryImageAlt: recall.primaryImageAlt,
    cardImageUrl: cardImage.url,
    cardImageAlt: cardImage.alt
  };
});

const maxChunkBytes = 1_500_000;
export const checkerDataChunks = new Map<string, string>();
export const checkerDataBySource: Record<string, string[]> = {};

const recallsBySource = new Map<string, string[]>();
for (const recall of checkerRecalls) {
  const rows = recallsBySource.get(recall.source) ?? [];
  rows.push(JSON.stringify(recall));
  recallsBySource.set(recall.source, rows);
}

function storeChunk(rows: string[]): string {
  const body = '[' + rows.join(',') + ']';
  const id = createHash('sha256').update(body).digest('hex').slice(0, 24);
  checkerDataChunks.set(id, body);
  return '/search-data/' + id + '.json';
}

for (const [source, rows] of recallsBySource) {
  const paths: string[] = [];
  let chunk: string[] = [];
  let bytes = 2;
  for (const row of rows) {
    const rowBytes = Buffer.byteLength(row) + 1;
    if (rowBytes + 2 > maxChunkBytes) throw new Error('A checker record exceeds the search data size limit');
    if (bytes + rowBytes > maxChunkBytes) {
      paths.push(storeChunk(chunk));
      chunk = [];
      bytes = 2;
    }
    chunk.push(row);
    bytes += rowBytes;
  }
  paths.push(storeChunk(chunk));
  checkerDataBySource[source] = paths;
}

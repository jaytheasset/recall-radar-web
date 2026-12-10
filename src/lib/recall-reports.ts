import { getCollection, type CollectionEntry } from 'astro:content';
import { siteRecalls } from './recall-data';

export type RecallReport = CollectionEntry<'reports'>;

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });

export async function getRecallReports(): Promise<RecallReport[]> {
  const reports = await getCollection('reports');
  return reports.sort((a, b) => reportDate(b).date.localeCompare(reportDate(a).date) || a.id.localeCompare(b.id));
}

export function reportPath(report: RecallReport): string {
  return '/reports/' + report.id + '/';
}

export function reportDate(report: RecallReport): { date: string; label: string } {
  const date = report.data.publishedOn ?? report.data.reviewedOn;
  const status = report.data.publishedOn ? 'Published' : 'Reviewed';
  return { date, label: status + ' ' + dateFormat.format(new Date(date)) };
}

export function getReportLabelPhoto(report: RecallReport) {
  const photo = report.data.labelPhoto;
  if (!photo) return undefined;
  const recall = siteRecalls.find(({ id }) => id === photo.recallId);
  const matches = recall?.images.filter(({ caption, alt }) =>
    caption === photo.caption || caption?.startsWith(photo.caption + '. ') || (!caption && alt === photo.caption));
  const image = matches?.length === 1 ? matches[0] : undefined;
  return image?.url && recall ? { url: image.url, alt: photo.alt, caption: photo.caption, sourceUrl: recall.sourceUrl } : undefined;
}

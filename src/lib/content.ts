/**
 * Shared queries over the `news` and `jobs` content collections.
 *
 * Two rules encoded here, both from the content-gap register:
 *  - Only `published === true` entries are ever shown to the public. Sample
 *    entries (`_sample: true`, shipped `published: false`) validate the schema
 *    and templates without appearing on the live site.
 *  - `/media` is hidden from navigation until at least one news post is
 *    published (G4 — "the section launches when genuine content is supplied").
 *    `hasPublishedNews()` is the single source of truth for that gate, consumed
 *    by Header/Footer/MobileNav so the rule lives in exactly one place.
 */
import { getCollection, type CollectionEntry } from 'astro:content';

export type NewsEntry = CollectionEntry<'news'>;
export type JobEntry = CollectionEntry<'jobs'>;

/** Published news, newest first. */
export async function getPublishedNews(): Promise<NewsEntry[]> {
  const all = await getCollection('news', ({ data }) => data.published === true);
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Published jobs, soonest closing date first (undated last). */
export async function getPublishedJobs(): Promise<JobEntry[]> {
  const all = await getCollection('jobs', ({ data }) => data.published === true);
  return all.sort((a, b) => {
    const at = a.data.closingDate?.getTime() ?? Infinity;
    const bt = b.data.closingDate?.getTime() ?? Infinity;
    return at - bt;
  });
}

/** True when at least one news post is published — gates the /media nav link. */
export async function hasPublishedNews(): Promise<boolean> {
  return (await getPublishedNews()).length > 0;
}

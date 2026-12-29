import { revalidateTag, unstable_cache } from 'next/cache';

/**
 * Remembers answers from the Google script between page views, shared by all server instances.
 * - An answer up to a minute old is used as it is.
 * - An older one is still shown at once, while a new one is fetched in the background.
 * - One older than `maxAgeMs` is never shown: we wait for Google.
 * - Any save, or a changed revision number, clears everything.
 * Answers are stored per action, role and email, so nobody sees another person's data.
 */
const TAG = 'crm-data';
const REFRESH_SECONDS = 60;

export async function rememberedRead<T>(keyParts: string[], maxAgeMs: number, load: () => Promise<T>): Promise<T | undefined> {
  let started = false;
  try {
    const entry = await unstable_cache(
      async () => {
        started = true;
        return { value: await load(), savedAt: Date.now() };
      },
      ['crm-read-v1', ...keyParts],
      { revalidate: REFRESH_SECONDS, tags: [TAG] }
    )();
    if (Date.now() - entry.savedAt <= maxAgeMs) return entry.value;
  } catch (err) {
    if (started) throw err; // Google itself failed
    return undefined; // no shared store here (unit tests): the caller reads directly
  }
  forgetReads();
  return load();
}

export function forgetReads() {
  try {
    revalidateTag(TAG);
  } catch {
    // Not allowed while a page is being drawn, and there is no store in unit tests.
  }
}

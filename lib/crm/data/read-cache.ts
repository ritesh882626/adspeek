import { revalidateTag, unstable_cache } from 'next/cache';

/**
 * Remembers answers from the Google script between page views, shared by all server instances.
 * - An answer up to a minute old is used as it is.
 * - An older one is still shown at once, while a new one is fetched in the background.
 * - One older than `maxAgeMs` is never shown: we wait for Google.
 * - Any save, or a changed revision number, clears everything.
 * Answers are stored per email, so nobody sees another person's data.
 */
const TAG = 'crm-data';
const REFRESH_SECONDS = 60;

export interface Remembered<T> {
  value: T;
  savedAt: number;
}

// Several parts of a page may ask at the same moment: they share one trip to Google.
const onTheWay = new Map<string, Promise<unknown>>();

function shareTrip<T>(key: string, load: () => Promise<T>): Promise<T> {
  const running = onTheWay.get(key) as Promise<T> | undefined;
  if (running) return running;
  const trip = load().finally(() => {
    if (onTheWay.get(key) === trip) onTheWay.delete(key);
  });
  onTheWay.set(key, trip);
  return trip;
}

export async function rememberedRead<T>(
  keyParts: string[],
  maxAgeMs: number | ((value: T) => number),
  load: () => Promise<T>
): Promise<Remembered<T> | undefined> {
  const key = JSON.stringify(keyParts);
  const loadNow = () => shareTrip(key, async () => ({ value: await load(), savedAt: Date.now() }));
  let started = false;
  try {
    const entry = await unstable_cache(
      () => {
        started = true;
        return loadNow();
      },
      ['crm-read-v2', ...keyParts],
      { revalidate: REFRESH_SECONDS, tags: [TAG] }
    )();
    const maxAge = typeof maxAgeMs === 'function' ? maxAgeMs(entry.value) : maxAgeMs;
    if (Date.now() - entry.savedAt <= maxAge) return entry;
  } catch (err) {
    if (started) throw err; // Google itself failed
    return undefined; // no shared store here (unit tests): the caller reads directly
  }
  return loadNow();
}

export function forgetReads() {
  onTheWay.clear();
  try {
    revalidateTag(TAG);
  } catch {
    // Not allowed while a page is being drawn, and there is no store in unit tests.
  }
}

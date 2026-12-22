// Server-only module: do not import in client components
import { catalogueSchema, CatalogueData, FALLBACK_CATALOGUE } from './catalogue-types';

let lastGoodCatalogue: CatalogueData | null = null;

export type CatalogueWithMeta = {
  catalogue: CatalogueData;
  isFallback: boolean;
};

export async function getCatalogueWithMeta(): Promise<CatalogueWithMeta> {
  const appsScriptUrl = process.env.APPS_SCRIPT_URL;
  const appsScriptToken = process.env.APPS_SCRIPT_TOKEN;

  if (!appsScriptUrl || !appsScriptToken) {
    console.warn('[catalogue] using fallback (missing APPS_SCRIPT_URL or APPS_SCRIPT_TOKEN)');
    return { catalogue: lastGoodCatalogue ?? FALLBACK_CATALOGUE, isFallback: true };
  }

  try {
    const url = new URL(appsScriptUrl);
    url.searchParams.set('action', 'catalogue');
    url.searchParams.set('token', appsScriptToken);

    const res = await fetch(url.toString(), {
      method: 'GET',
      redirect: 'follow',
      next: { revalidate: 60, tags: ['quote-catalogue'] },
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      console.warn(`[catalogue] using fallback (HTTP ${res.status})`);
      return { catalogue: lastGoodCatalogue ?? FALLBACK_CATALOGUE, isFallback: true };
    }

    const raw = await res.json();
    const parsed = catalogueSchema.safeParse(raw);
    if (!parsed.success) {
      console.warn('[catalogue] using fallback (invalid schema)');
      return { catalogue: lastGoodCatalogue ?? FALLBACK_CATALOGUE, isFallback: true };
    }

    lastGoodCatalogue = parsed.data;
    return { catalogue: parsed.data, isFallback: false };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`[catalogue] using fallback (${msg})`);
    return { catalogue: lastGoodCatalogue ?? FALLBACK_CATALOGUE, isFallback: true };
  }
}

export async function getCatalogue(): Promise<CatalogueData> {
  const { catalogue } = await getCatalogueWithMeta();
  return catalogue;
}

// Shared Cricbuzz (RapidAPI) proxy logic.
// Used by the Vercel function api/cricbuzz.ts and by the Vite dev server,
// so the RapidAPI key stays on the server and never reaches the browser.
// Files starting with "_" in api/ are not deployed as routes by Vercel.

export interface ProxyResult {
  status: number;
  body: string;
  cacheSeconds: number;
}

// Only these requests are forwarded, so the proxy can't be used as an open RapidAPI relay.
function buildPath(query: Record<string, string | undefined>): { path: string; cacheSeconds: number } | null {
  const id = query.id ?? '';
  const isId = /^\d{1,10}$/.test(id);

  switch (query.type) {
    case 'scorecard':
      return isId ? { path: `/mcenter/v1/${id}/scard`, cacheSeconds: 30 } : null;
    case 'info':
      return isId ? { path: `/mcenter/v1/${id}`, cacheSeconds: 30 } : null;
    case 'live':
      return { path: '/matches/v1/live', cacheSeconds: 30 };
    case 'series':
      return isId ? { path: `/series/v1/${id}`, cacheSeconds: 3600 } : null;
    default:
      return null;
  }
}

export async function proxyCricbuzz(
  query: Record<string, string | undefined>,
  env: { key?: string; host?: string },
): Promise<ProxyResult> {
  const json = (status: number, data: unknown): ProxyResult => ({ status, body: JSON.stringify(data), cacheSeconds: 0 });

  const route = buildPath(query);
  if (!route) return json(400, { error: 'Unsupported request' });
  if (!env.key) return json(500, { error: 'RAPIDAPI_KEY not configured' });

  const host = env.host || 'cricbuzz-cricket2.p.rapidapi.com';
  try {
    const res = await fetch(`https://${host}${route.path}`, {
      headers: { 'x-rapidapi-host': host, 'x-rapidapi-key': env.key },
    });
    const body = await res.text();
    return { status: res.status, body, cacheSeconds: res.ok ? route.cacheSeconds : 0 };
  } catch {
    return json(502, { error: 'Upstream request failed' });
  }
}

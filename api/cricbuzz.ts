// Vercel Serverless Function — Cricbuzz proxy.
// GET /api/cricbuzz?type=scorecard&id=<matchId>
// The RapidAPI key is read from server-side env vars and never sent to the browser.

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { proxyCricbuzz } from './_cricbuzz.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const query: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(req.query ?? {})) query[k] = Array.isArray(v) ? v[0] : v;

  const result = await proxyCricbuzz(query, {
    key: process.env.RAPIDAPI_KEY,
    host: process.env.RAPIDAPI_HOST,
  });

  // Let Vercel's edge cache absorb repeat requests so many users don't each hit RapidAPI.
  if (result.cacheSeconds > 0) {
    res.setHeader('Cache-Control', `public, s-maxage=${result.cacheSeconds}, stale-while-revalidate=${result.cacheSeconds}`);
  } else {
    res.setHeader('Cache-Control', 'no-store');
  }
  res.setHeader('Content-Type', 'application/json');
  return res.status(result.status).send(result.body);
}

/**
 * ═══════════════════════════════════════════════════════════════════
 *  CO3ER DEVELOPMENT  ·  api/projects.js  ·  v3.0
 *  Vercel Serverless Function — GET /api/projects
 *
 *  Returns project list from data/projects.json.
 *  Supports filtering, sorting, and optional fields.
 *  Results are cached at the CDN edge for 60s.
 *
 *  Query params:
 *    ?type=web          filter by type slug
 *    ?featured=true     only featured projects
 *    ?limit=4           max number of results
 *    ?fields=id,title   comma-separated field filter
 *    ?sort=date         sort by 'date' (newest first) or 'title'
 * ═══════════════════════════════════════════════════════════════════
 */

const { readFileSync } = require('fs');
const { join } = require('path');

/* ─────────────────────────────────────────────────
   CACHE: in-memory per instance
───────────────────────────────────────────────── */
let _cache     = null;
let _cacheTime = 0;
const CACHE_TTL_MS = 30_000; // 30 seconds

function loadProjects() {
  const now = Date.now();
  if (_cache && now - _cacheTime < CACHE_TTL_MS) {
    return _cache;
  }

  const filePath = join(process.cwd(), 'data', 'projects.json');
  const raw      = readFileSync(filePath, 'utf8');
  _cache         = JSON.parse(raw);
  _cacheTime     = now;

  // Basic schema validation
  if (!Array.isArray(_cache)) {
    throw new Error('projects.json must be an array');
  }

  _cache.forEach((p, i) => {
    if (!p.id)    throw new Error(`Project[${i}] missing "id"`);
    if (!p.title) throw new Error(`Project[${i}] missing "title"`);
  });

  return _cache;
}

/* ─────────────────────────────────────────────────
   QUERY HELPERS
───────────────────────────────────────────────── */
function parseQuery(query) {
  return {
    type:     query.type     || null,
    featured: query.featured === 'true',
    limit:    query.limit    ? parseInt(query.limit, 10) : null,
    fields:   query.fields   ? query.fields.split(',').map(f => f.trim()) : null,
    sort:     query.sort     || 'date',
  };
}

function filterProjects(projects, { type, featured }) {
  return projects.filter(p => {
    if (type && p.type_slug !== type) return false;
    if (featured && !p.featured) return false;
    return true;
  });
}

function sortProjects(projects, sort) {
  const sorted = [...projects];
  if (sort === 'title') {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    // Default: sort by date descending (newest first)
    sorted.sort((a, b) => {
      const da = new Date(a.date || 0);
      const db = new Date(b.date || 0);
      return db - da;
    });
  }
  return sorted;
}

function pickFields(projects, fields) {
  if (!fields || !fields.length) return projects;
  return projects.map(p => {
    const obj = {};
    fields.forEach(f => { if (p[f] !== undefined) obj[f] = p[f]; });
    return obj;
  });
}

/* ─────────────────────────────────────────────────
   CORS HEADERS
───────────────────────────────────────────────── */
const CORS_HEADERS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'X-Content-Type-Options':       'nosniff',
  'X-Frame-Options':              'DENY',
};

/* ─────────────────────────────────────────────────
   MAIN HANDLER
───────────────────────────────────────────────── */
module.exports = function handler(req, res) {
  // Preflight
  if (req.method === 'OPTIONS') {
    return res.status(204).set(CORS_HEADERS).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const allProjects = loadProjects();
    const opts        = parseQuery(req.query || {});

    let result = filterProjects(allProjects, opts);
    result     = sortProjects(result, opts.sort);

    if (opts.limit && opts.limit > 0) {
      result = result.slice(0, opts.limit);
    }

    result = pickFields(result, opts.fields);

    // Set cache headers
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    Object.entries(CORS_HEADERS).forEach(([k, v]) => res.setHeader(k, v));

    return res.status(200).json({
      ok:    true,
      count: result.length,
      data:  result,
    });
  } catch (err) {
    console.error('[projects] error:', err.message);
    return res.status(500).json({ error: 'Failed to load projects.' });
  }
}

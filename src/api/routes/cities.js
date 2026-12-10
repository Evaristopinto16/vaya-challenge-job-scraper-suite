import { query } from '../../db/pool.js';

// Cache em memória para não bater na API a cada pedido
const coordsCache = new Map();

/**
 * Geocodifica uma cidade usando o Nominatim (OpenStreetMap).
 * Retorna [longitude, latitude] ou null se não encontrar.
 */
async function getCoordinates(cityName) {
  if (coordsCache.has(cityName)) return coordsCache.get(cityName);

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cityName)}&format=json&limit=1`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'ZeroCunha/1.0 (contact@zerocunha.com)' },
    });
    if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`);

    const data = await res.json();
    if (data.length === 0) return null;

    const coords = [parseFloat(data[0].lon), parseFloat(data[0].lat)];
    coordsCache.set(cityName, coords);
    return coords;
  } catch (err) {
    console.error(`[cities] erro ao geocodificar "${cityName}":`, err.message);
    return null;
  }
}

export default async function citiesRoutes(app) {
  app.get('/', async (req) => {
    // 1. Busca as cidades com mais vagas no Neon
    const { rows } = await query(`
      SELECT location AS city, count(*)::int AS jobs
      FROM jobs
      WHERE status = 'open' AND location IS NOT NULL AND location != ''
      GROUP BY location
      ORDER BY jobs DESC
      LIMIT 15
    `);

    // 2. Geocodifica cada cidade (com cache e delay para respeitar o rate limit)
    const cities = [];
    for (const row of rows) {
      const coords = await getCoordinates(row.city);
      if (coords) {
        cities.push({ city: row.city, jobs: row.jobs, coordinates: coords });
      }
      // Delay de 1.1s para respeitar o rate limit do Nominatim (1 req/seg)
      await new Promise(r => setTimeout(r, 1100));
    }

    return { data: cities };
  });
}
import { query } from '../../db/pool.js';

async function getCoordinates(cityName) {
  // 1. Verifica se já está na base de dados (cache persistente)
  const cached = await query(
    `SELECT longitude, latitude FROM city_coords WHERE city = $1`,
    [cityName]
  );
  if (cached.rows.length > 0) {
    const { longitude, latitude } = cached.rows[0];
    return [longitude, latitude];
  }

  // 2. Se não estiver, chama o Nominatim (só uma vez por cidade)
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cityName)}&format=json&limit=1`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'ZeroCunha/1.0 (contact@zerocunha.com)' },
    });
    if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`);

    const data = await res.json();
    if (data.length === 0) return null;

    const lon = parseFloat(data[0].lon);
    const lat = parseFloat(data[0].lat);

    // 3. Guarda na base de dados para a próxima vez
    await query(
      `INSERT INTO city_coords (city, longitude, latitude)
       VALUES ($1, $2, $3)
       ON CONFLICT (city) DO UPDATE SET
         longitude = EXCLUDED.longitude,
         latitude = EXCLUDED.latitude,
         updated_at = now()`,
      [cityName, lon, lat]
    );

    return [lon, lat];
  } catch (err) {
    console.error(`[cities] erro ao geocodificar "${cityName}":`, err.message);
    return null;
  }
}

export default async function citiesRoutes(app) {
  app.get('/', async (req) => {
    const { rows } = await query(`
      SELECT location AS city, count(*)::int AS jobs
      FROM jobs
      WHERE status = 'open' AND location IS NOT NULL AND location != ''
      GROUP BY location
      ORDER BY jobs DESC
      LIMIT 15
    `);

    const cities = [];
    for (const row of rows) {
      const coords = await getCoordinates(row.city);
      if (coords) {
        cities.push({ city: row.city, jobs: row.jobs, coordinates: coords });
      }
      // Delay só se for necessário chamar o Nominatim (se já estiver em cache, não precisa)
      await new Promise(r => setTimeout(r, 1100));
    }

    return { data: cities };
  });
}
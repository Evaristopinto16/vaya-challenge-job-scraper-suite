export default async function geoRoutes(app) {
  app.get('/', async (req, reply) => {
    // Desativa a cache (evita o 304)
    reply.header('Cache-Control', 'no-store, no-cache, must-revalidate');
    reply.header('Pragma', 'no-cache');
    reply.header('Expires', '0');

    const ip = req.query.ip || req.ip;

    // Se for localhost/privado, devolve null
    if (!ip || ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || ip.startsWith('10.')) {
      return { city: null, country: null, country_code: null, source: 'localhost' };
    }

    try {
      const res = await fetch(`https://ipapi.co/${ip}/json/`, {
        headers: { 'User-Agent': 'ZeroCunha/1.0' },
      });
      if (!res.ok) throw new Error(`ipapi HTTP ${res.status}`);

      const data = await res.json();
      return {
        city: data.city || null,
        country: data.country_name || null,
        country_code: data.country_code || null,
        source: 'ipapi',
      };
    } catch (err) {
      console.error('[geo] erro:', err.message);
      return { city: null, country: null, country_code: null, source: 'error' };
    }
  });
}
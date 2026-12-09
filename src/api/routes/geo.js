import { query } from '../../db/pool.js';

export default async function geoRoutes(app) {
  app.get('/', async (req) => {
    // 1. Obtém o IP do visitante (Fastify já resolve o IP real se trustProxy estiver configurado)
    const ip = req.ip;

    // 2. Se for localhost (desenvolvimento), devolve um fallback
    if (ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.')) {
      return { country: 'AO', city: 'Luanda', source: 'fallback' };
    }

    try {
      // 3. Usa o ipapi.co para obter a localização
      const res = await fetch(`https://ipapi.co/${ip}/json/`, {
        headers: { 'User-Agent': 'ZeroCunha/1.0' },
      });

      if (!res.ok) throw new Error('ipapi falhou');

      const data = await res.json();
      return {
        country: data.country_code || null,
        city: data.city || null,
        source: 'ipapi',
      };
    } catch (err) {
      // 4. Fallback: se a API falhar, devolve Angola (ou null)
      console.error('[geo] erro:', err.message);
      return { country: 'AO', city: 'Luanda', source: 'fallback' };
    }
  });
}
import * as cheerio from 'cheerio';
import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';
import { getBrowser } from '../../pipeline/browser.js';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

export class SepeConnector extends BaseConnector {
  get platform() {
    return 'sepe';
  }

  async fetchHtml(url) {
    const browser = await getBrowser();
    const page = await browser.newPage({ userAgent: UA });
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      // Espera os cards aparecerem (o texto "ofertas abertas" é um bom indicador)
      await page.waitForFunction(() => document.body.innerText.includes('ofertas abertas'), { timeout: 30000 }).catch(() => {});
      return await page.content();
    } finally {
      await page.close();
    }
  }

  async listJobs(source) {
    const listUrl = 'https://sepe.gov.ao/emprego';
    const html = await this.fetchHtml(listUrl);
    const $ = cheerio.load(html);
    const jobs = [];

    // 1. Extrai os cards de vagas
    // Cada card tem a estrutura: h3 (título), p (instituição), p (concurso), p (vagas), ... link
    const cards = $('div.bg-white.rounded-lg.p-4.sm\\:p-6.shadow-sm.border-l.border-r.border-b.border-gray-200');

    console.log(`[sepe] ${cards.length} cards encontrados`);

    cards.each((_, card) => {
      const $card = $(card);

      // Título (especialidade)
      const title = $card.find('h3').first().text().trim();
      if (!title) return;

      // Instituição (ex.: MINISTÉRIO DA SAÚDE)
      const company = $card.find('p.text-sm.sm\\:text-base.font-semibold.text-gray-800').first().text().trim() || 'SEPE';

      // Concurso (ex.: CONCURSO PÚBLICO...)
      const concurso = $card.find('p.text-xs.sm\\:text-sm.font-semibold.text-gray-600').first().text().trim() || '';

      // Vagas (ex.: "15 vagas")
      const vagasText = $card.find('p span.font-medium.text-gray-900').first().text().trim() || '1 vaga';
      const vagasMatch = vagasText.match(/(\d+)/);
      const vagas = vagasMatch ? vagasMatch[1] : '1';

      // Localização (ex.: "Luanda")
      const location = $card.find('span.text-gray-700.truncate').first().text().trim() || null;

      // Data limite (ex.: "Candidaturas até 09/12/2026")
      const dateText = $card.find('span.text-gray-700').filter((_, el) => $(el).text().includes('Candidaturas até')).text().trim();
      const dateMatch = dateText.match(/(\d{2}\/\d{2}\/\d{4})/);
      const deadline = dateMatch ? dateMatch[1] : null;

      // Link para o detalhe
      const link = $card.find('a[href*="/emprego/"]').attr('href');
      const sourceUrl = link ? new URL(link, listUrl).toString() : listUrl;

      // Descrição: concatena o concurso + vagas + escolaridade (se disponível)
      const escolaridade = $card.find('span.text-gray-700').filter((_, el) => $(el).text().includes('Escolaridade')).text().trim() || '';
      const description = [concurso, `${vagas} vagas`, escolaridade, deadline ? `Candidaturas até ${deadline}` : ''].filter(Boolean).join(' · ');

      jobs.push(RawJobSchema.parse({
        sourcePlatform: 'sepe',
        sourceUrl,
        applyUrl: sourceUrl,
        title,
        company,
        description,
        location,
        salaryRaw: null,
        employmentType: null,
        remote: null,
        postedAt: null,
      }));
    });

    console.log(`[sepe] ${jobs.length} vagas extraídas`);

    // Limita se o source tiver maxJobs
    if (source.maxJobs && jobs.length > source.maxJobs) {
      return jobs.slice(0, source.maxJobs);
    }

    return jobs;
  }
}
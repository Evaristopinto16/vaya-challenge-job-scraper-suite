import * as cheerio from 'cheerio';
import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';
import { getBrowser } from '../../pipeline/browser.js';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

export class SepeConnector extends BaseConnector {
  get platform() {
    return 'sepe';
  }

  /**
   * Extrai as vagas de uma página de listagem já renderizada.
   * @param {string} html
   * @param {string} baseUrl
   * @returns {Array} vagas normalizadas
   */
  parseHtml(html, baseUrl) {
    const $ = cheerio.load(html);
    const jobs = [];

    // Cada card tem: h3 (título), p (instituição), p (concurso), p (vagas), link
    const cards = $('div.bg-white.rounded-lg.p-4.sm\\:p-6.shadow-sm.border-l.border-r.border-b.border-gray-200');

    cards.each((_, card) => {
      const $card = $(card);

      const title = $card.find('h3').first().text().trim();
      if (!title) return;

      const company = $card.find('p.text-sm.sm\\:text-base.font-semibold.text-gray-800').first().text().trim() || 'SEPE';
      const concurso = $card.find('p.text-xs.sm\\:text-sm.font-semibold.text-gray-600').first().text().trim() || '';

      const vagasText = $card.find('p span.font-medium.text-gray-900').first().text().trim() || '1 vaga';
      const vagasMatch = vagasText.match(/(\d+)/);
      const vagas = vagasMatch ? vagasMatch[1] : '1';

      const location = $card.find('span.text-gray-700.truncate').first().text().trim() || null;

      const dateText = $card.find('span.text-gray-700').filter((_, el) => $(el).text().includes('Candidaturas até')).text().trim();
      const dateMatch = dateText.match(/(\d{2}\/\d{2}\/\d{4})/);
      const deadline = dateMatch ? dateMatch[1] : null;

      const link = $card.find('a[href*="/emprego/"]').attr('href');
      const sourceUrl = link ? new URL(link, baseUrl).toString() : baseUrl;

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

    return jobs;
  }

  /**
   * Abre a página com Playwright e navega por todas as páginas,
   * clicando no botão "Seguinte".
   * @param {string} baseUrl
   * @param {number} maxPages limite de segurança
   * @returns {Promise<Array>} lista de vagas (sem duplicados)
   */
  async fetchAllPages(baseUrl, maxPages = 30) {
    const browser = await getBrowser();
    const page = await browser.newPage({ userAgent: UA });
    const allJobs = [];
    const seenUrls = new Set();

    try {
      await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });

      // Espera os primeiros cards aparecerem
      await page.waitForFunction(
        () => document.body.innerText.includes('ofertas abertas'),
        { timeout: 30000 }
      ).catch(() => {});

      let currentPage = 1;

      while (currentPage <= maxPages) {
        console.log(`[sepe] a processar página ${currentPage}`);

        const html = await page.content();
        const jobs = this.parseHtml(html, baseUrl);

        for (const job of jobs) {
          if (!seenUrls.has(job.sourceUrl)) {
            seenUrls.add(job.sourceUrl);
            allJobs.push(job);
          }
        }

        // Procura o botão "Seguinte"
        const nextBtn = await page.$('button[aria-label="Página seguinte"]');
        if (!nextBtn) {
          console.log('[sepe] botão "Seguinte" não encontrado. Fim da paginação.');
          break;
        }

        // Verifica se está desativado
        const isDisabled = await nextBtn.evaluate((el) => el.disabled);
        if (isDisabled) {
          console.log('[sepe] botão "Seguinte" desativado. Fim da paginação.');
          break;
        }

        // Clica e espera o conteúdo mudar (pelo menos 1 card novo)
        const beforeText = await page.evaluate(() => document.body.innerText.length);
        await nextBtn.click();
        await page.waitForTimeout(2000);

        // Aguarda até o texto da página mudar (evita apanhar a página anterior)
        await page.waitForFunction(
          (prevLen) => document.body.innerText.length !== prevLen,
          { timeout: 10000 },
          beforeText
        ).catch(() => {});

        currentPage++;
      }
    } finally {
      await page.close();
    }

    return allJobs;
  }

  async listJobs(source) {
    const baseUrl = 'https://sepe.gov.ao/emprego';
    const maxPages = source.maxPages || 30;
    const jobs = await this.fetchAllPages(baseUrl, maxPages);

    console.log(`[sepe] total de ${jobs.length} vagas extraídas`);

    if (source.maxJobs && jobs.length > source.maxJobs) {
      return jobs.slice(0, source.maxJobs);
    }

    return jobs;
  }
}
import * as cheerio from 'cheerio';
import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';
import { getBrowser } from '../../pipeline/browser.js';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

export class JobsWordPressNetConnector extends BaseConnector {
  get platform() {
    return 'jobs-wordpress-net';
  }

  async fetchHtml(url, browser) {
    const page = await browser.newPage({ userAgent: UA });
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      // Espera os cards (listagem) ou o conteúdo da vaga (detalhe)
      await page.waitForSelector('.job-card, article, .job-detail', { timeout: 15000 }).catch(() => {});
      return await page.content();
    } finally {
      await page.close();
    }
  }

  /**
   * Extrai a lista de vagas da página de listagem.
   */
  parseListing(html, source) {
    const $ = cheerio.load(html);
    const jobs = [];

    $('.job-card').each((_, el) => {
      const $el = $(el);

      let link = $el.attr('href')
        || $el.find('.job-card__title a').attr('href')
        || $el.find('a').first().attr('href')
        || $el.attr('data-href')
        || $el.find('[data-href]').attr('data-href');

      if (!link) return;

      const title = $el.find('.job-card__title').text().trim();
      const company = $el.find('.job-card__company').text().trim() || source.companyName;
      const meta = $el.find('.job-card__meta').text().replace(/\s+/g, ' ').trim();
      const dateText = $el.find('.job-card__date').text().trim();

      jobs.push({
        sourcePlatform: 'jobs-wordpress-net',
        sourceUrl: new URL(link, source.url).toString(),
        applyUrl: new URL(link, source.url).toString(),
        title: title || 'Sem título',
        company,
        description: '',
        location: meta || null,
        salaryRaw: null,
        employmentType: null,
        remote: meta.toLowerCase().includes('remote') ? true : null,
        postedAt: dateText ? new Date(dateText) : null,
      });
    });

    return jobs;
  }

  /**
   * Extrai a descrição de uma página individual de vaga.
   */
  parseDetail(html) {
    const $ = cheerio.load(html);

    // Tenta vários seletores comuns de tema WP Jobs
    const candidates = [
      '.job-detail__description',
      '.job-description',
      '.job-listing-description',
      'article .entry-content',
      'article',
      'main',
    ];

    for (const sel of candidates) {
      const text = $(sel).first().text().replace(/\s+/g, ' ').trim();
      if (text && text.length > 50) {
        return text.slice(0, 5000);
      }
    }

    return '';
  }

  async listJobs(source) {
    const browser = await getBrowser();

    // 1. Listagem
    const listingHtml = await this.fetchHtml(source.url, browser);
    const jobs = this.parseListing(listingHtml, source);

    console.log(`[jobs-wordpress-net] ${jobs.length} vagas na listagem`);

    // 2. Detalhe de cada vaga (sequencial, com delay para não bloquear)
    const detailed = [];
    for (const job of jobs) {
      try {
        const detailHtml = await this.fetchHtml(job.sourceUrl, browser);
        const description = this.parseDetail(detailHtml);
        detailed.push({ ...job, description });
        console.log(`[jobs-wordpress-net] descrição de "${job.title}": ${description.length} chars`);
      } catch (err) {
        console.warn(`[jobs-wordpress-net] falha no detalhe de ${job.sourceUrl}: ${err.message}`);
        detailed.push(job); // mantém sem descrição
      }
      // Delay de 500ms entre pedidos
      await new Promise((r) => setTimeout(r, 500));
    }

    return detailed.map((j) => RawJobSchema.parse(j));
  }
}
import * as cheerio from 'cheerio';
import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';

export class JobsWordPressNetConnector extends BaseConnector {
  get platform() {
    return 'jobs-wordpress-net';
  }

  // Busca o HTML (rede). Separado para poder mockar no teste.
  async fetchHtml(source) {
    const res = await fetch(source.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml',
      },
    });
    if (!res.ok) throw new Error(`jobs.wordpress.net: HTTP ${res.status}`);
    return res.text();
  }

  // Parse puro: recebe HTML, devolve RawJob[].
  parseHtml(html, source) {
    const $ = cheerio.load(html);
    const jobs = [];

    $('.job-card').each((_, el) => {
      const $el = $(el);
      const link = $el.find('a').first().attr('href')
        || $el.attr('data-href')
        || $el.find('[data-href]').attr('data-href');
      if (!link) return;

      const title = $el.find('.job-card__title').text().trim();
      const company = $el.find('.job-card__company').text().trim() || source.companyName;
      const meta = $el.find('.job-card__meta').text().trim();
      const dateText = $el.find('.job-card__date').text().trim();

      try {
        jobs.push(RawJobSchema.parse({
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
        }));
      } catch (e) {
        console.warn(`Vaga inválida ignorada: ${link} — ${e.message}`);
      }
    });

    return jobs;
  }

  async listJobs(source) {
    const html = await this.fetchHtml(source);
    return this.parseHtml(html, source);
  }
}
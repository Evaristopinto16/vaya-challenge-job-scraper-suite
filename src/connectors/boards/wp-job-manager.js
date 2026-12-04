import * as cheerio from 'cheerio';
import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';

export class WpJobManagerConnector extends BaseConnector {
  get platform() {
    return 'wp-job-manager';
  }

  async listJobs(source) {
    const res = await fetch(source.url, {
      headers: { 'User-Agent': 'JobIndexer/0.1 (+https://example.com)' },
    });
    if (!res.ok) {
      throw new Error(`wp-job-manager ${source.url}: HTTP ${res.status}`);
    }
    const html = await res.text();
    const $ = cheerio.load(html);

    const jobs = [];
    $('ul.job_listings li.job_listing').each((_, el) => {
      const $el = $(el);
      const link = $el.find('a').first().attr('href');
      if (!link) return;

      const title = $el.find('.position h3').text().trim()
        || $el.find('h3').first().text().trim();
      const company = $el.find('.company .name').text().trim()
        || source.companyName;
      const location = $el.find('.location').text().trim() || null;

      try {
        jobs.push(RawJobSchema.parse({
          sourcePlatform: 'wp-job-manager',
          sourceUrl: link,
          applyUrl: link,
          title: title || 'Sem título',
          company,
          description: '',
          location,
          salaryRaw: null,
          employmentType: null,
          remote: null,
          postedAt: null,
        }));
      } catch (e) {
        console.warn(`Vaga inválida ignorada: ${link} — ${e.message}`);
      }
    });

    return jobs;
  }
}
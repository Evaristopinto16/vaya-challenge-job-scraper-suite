import * as cheerio from 'cheerio';
import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';
import { getBrowser } from '../../pipeline/browser.js';

export class JobsWordPressNetConnector extends BaseConnector {
  get platform() {
    return 'jobs-wordpress-net';
  }

  async fetchHtml(source) {
    const browser = await getBrowser();
    const page = await browser.newPage({
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    });
    try {
      await page.goto(source.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForSelector('.job-card', { timeout: 15000 }).catch(() => {});
      return await page.content();
    } finally {
      await page.close();
    }
  }

  parseHtml(html, source) {
    const $ = cheerio.load(html);
    const jobs = [];

    $('.job-card').each((_, el) => {
      const $el = $(el);

      let link = $el.find('a').first().attr('href')
        || $el.attr('data-href')
        || $el.find('[data-href]').attr('data-href');

      if (!link) {
        const $parent = $el.parent();
        if ($parent.is('a')) {
          link = $parent.attr('href');
        } else {
          link = $parent.find('a').first().attr('href');
        }
      }

      if (!link) {
        console.warn('--- card sem link ---');
        console.warn('card:', $el.html()?.slice(0, 200));
        console.warn('parent:', $el.parent().html()?.slice(0, 400));
        return;
      }

      const title = $el.find('.job-card__title').text().trim();
      const company = $el.find('.job-card__company').text().trim() || source.companyName;
      const meta = $el.find('.job-card__meta').text().replace(/\s+/g, ' ').trim();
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
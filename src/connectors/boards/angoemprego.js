import * as cheerio from 'cheerio';
import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

function decodeHtml(text = '') {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

export class AngoEmpregoConnector extends BaseConnector {
  get platform() {
    return 'angoemprego';
  }

  async fetchHtml(url) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (!res.ok) throw new Error(`angoemprego ${url}: HTTP ${res.status}`);
    return res.text();
  }

  async listJobs(source) {
    const listUrl = 'https://angoemprego.com/vagas/';
    const html = await this.fetchHtml(listUrl);
    const $ = cheerio.load(html);
    const jobs = [];

    const jobLinks = new Set();
    $('a[href*="/vagas/"]').each((_, el) => {
      const href = $(el).attr('href');
      if (href && href.includes('/vagas/') 
          && !href.includes('?') 
          && !href.includes('/category/') 
          && !href.includes('/tag/')
          && href !== listUrl) {
        jobLinks.add(new URL(href, listUrl).toString());
      }
    });

    console.log(`[angoemprego] ${jobLinks.size} links encontrados`);

    const linksToProcess = Array.from(jobLinks).slice(0, source.maxJobs || 20);

    for (const jobUrl of linksToProcess) {
      try {
        const detailHtml = await this.fetchHtml(jobUrl);
        const $d = cheerio.load(detailHtml);

        let jsonLd = null;
        $d('script[type="application/ld+json"]').each((_, el) => {
          try {
            const parsed = JSON.parse($d(el).html());
            if (parsed['@type'] === 'JobPosting') jsonLd = parsed;
          } catch (e) { /* ignora */ }
        });

        if (!jsonLd) {
          console.warn(`[angoemprego] sem JSON-LD em ${jobUrl}`);
          continue;
        }

        const title = jsonLd.title || 'Sem título';
        const company = jsonLd.hiringOrganization?.name || source.companyName || 'Ango Emprego';
        const description = decodeHtml(jsonLd.description || '');
        const location = jsonLd.jobLocation?.address || null;
        const postedAt = jsonLd.datePosted ? new Date(jsonLd.datePosted) : null;

        let salaryRaw = null;
        if (jsonLd.baseSalary?.value?.value) {
          salaryRaw = `${jsonLd.baseSalary.value.value} ${jsonLd.baseSalary.currency || ''}`.trim();
        }

        jobs.push(RawJobSchema.parse({
          sourcePlatform: 'angoemprego',
          sourceUrl: jobUrl,
          applyUrl: jobUrl,
          title,
          company,
          description,
          location,
          salaryRaw,
          employmentType: null,
          remote: description.toLowerCase().includes('remoto') ? true : null,
          postedAt,
        }));
      } catch (err) {
        console.warn(`[angoemprego] falha no detalhe ${jobUrl}: ${err.message}`);
      }

      await new Promise((r) => setTimeout(r, 300));
    }

    return jobs;
  }
}
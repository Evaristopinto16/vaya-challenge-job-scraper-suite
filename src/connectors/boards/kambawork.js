import * as cheerio from 'cheerio';
import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

export class KambaWorkConnector extends BaseConnector {
  get platform() {
    return 'kambawork';
  }

  async fetchHtml(url) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (!res.ok) throw new Error(`kambawork ${url}: HTTP ${res.status}`);
    return res.text();
  }

  async listJobs(source) {
    const listUrl = 'https://kambawork.ao/vagas-angola';
    const html = await this.fetchHtml(listUrl);
    const $ = cheerio.load(html);
    const jobs = [];

    // 1. Encontra os links das vagas na listagem
    const jobLinks = new Set();
    $('a[href*="/oportunidades/"]').each((_, el) => {
      const href = $(el).attr('href');
      if (href && href.includes('/oportunidades/')) {
        jobLinks.add(new URL(href, listUrl).toString());
      }
    });

    console.log(`[kambawork] ${jobLinks.size} links encontrados`);

    // 2. Para cada link, extrai os dados via JSON-LD
    for (const jobUrl of jobLinks) {
      try {
        const detailHtml = await this.fetchHtml(jobUrl);
        const $d = cheerio.load(detailHtml);

        let jsonLd = null;
        $d('script[type="application/ld+json"]').each((_, el) => {
          try {
            const parsed = JSON.parse($d(el).html());
            if (parsed['@type'] === 'JobPosting') jsonLd = parsed;
          } catch (e) {
            // ignora JSON inválido
          }
        });

        let title, company, description, location, employmentType, postedAt, remote;

        if (jsonLd) {
          // Usa o JSON-LD (estruturado)
          title = jsonLd.title || 'Sem título';
          company = jsonLd.hiringOrganization?.name || source.companyName || 'KambaWork';
          description = jsonLd.description || '';
          location = jsonLd.jobLocation?.address?.addressRegion
            || jsonLd.jobLocation?.address?.addressLocality
            || null;
          employmentType = jsonLd.employmentType || null;
          postedAt = jsonLd.datePosted ? new Date(jsonLd.datePosted) : null;
          remote = jsonLd.jobLocationType === 'TELECOMMUTE'
            || description.toLowerCase().includes('remoto')
            ? true
            : null;
        } else {
          // Fallback: seletores do HTML
          title = $d('h1').first().text().trim() || 'Sem título';
          company = $d('body').text().match(/Publicada por\s*([^\n·]+)/i)?.[1]?.trim() || 'KambaWork';
          description = $d('h2:contains("Sobre a oportunidade")').next().text().trim() || '';
          location = null;
          employmentType = null;
          postedAt = null;
          remote = null;
        }

        jobs.push(RawJobSchema.parse({
          sourcePlatform: 'kambawork',
          sourceUrl: jobUrl,
          applyUrl: jobUrl,
          title,
          company,
          description,
          location,
          salaryRaw: null,
          employmentType,
          remote,
          postedAt,
        }));
      } catch (err) {
        console.warn(`[kambawork] falha no detalhe ${jobUrl}: ${err.message}`);
      }

      // Delay entre pedidos para não bloquear
      await new Promise((r) => setTimeout(r, 300));
    }

    return jobs;
  }
}
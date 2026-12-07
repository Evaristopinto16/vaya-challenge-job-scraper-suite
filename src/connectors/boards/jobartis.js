import * as cheerio from 'cheerio';
import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';

export class JobartisConnector extends BaseConnector {
  get platform() {
    return 'jobartis';
  }

  async listJobs(source) {
    const baseUrl = 'https://www.jobartis.com/vagas-emprego';
    const jobs = [];
    const maxPages = source.maxPages || 2;

    for (let page = 1; page <= maxPages; page++) {
      const listUrl = `${baseUrl}?page=${page}`;
      const res = await fetch(listUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
      });

      if (!res.ok) throw new Error(`jobartis listagem pág ${page}: HTTP ${res.status}`);

      const html = await res.text();
      const $ = cheerio.load(html);
      const jobLinks = new Set();

      $('a[href*="/emprego-"]').each((_, el) => {
        const href = $(el).attr('href');
        if (href && !href.includes('/vagas-emprego') && !href.includes('?')) {
          jobLinks.add(new URL(href, baseUrl).toString());
        }
      });

      for (const jobUrl of jobLinks) {
        try {
          const detailRes = await fetch(jobUrl, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            },
          });
          if (!detailRes.ok) continue;

          const detailHtml = await detailRes.text();
          const $d = cheerio.load(detailHtml);

          // Título: h1 com classe page-header
          const title = $d('h1.page-header').first().text().trim() || 'Sem título';

          // Empresa e localização: h2 dentro de .company-and-city
          const h2Text = $d('.company-and-city h2').first().text().trim();
          const parts = h2Text.split(' - ');
          const company = parts[0]?.trim() || source.companyName;
          const location = parts[1]?.trim() || null;

          // Descrição: primeiro .description dentro do painel de detalhes (Descrição da função)
          const description = $d('.panel-body .description').first().text().trim() 
            || $d('.panel-body').first().text().trim().slice(0, 2000);

          // Salário: procura o data-cell que tem "Faixa salarial"
          let salaryRaw = null;
          $d('.data-cell').each((_, el) => {
            const label = $d(el).find('.data-label').text().trim();
            if (label.includes('Faixa salarial')) {
              salaryRaw = $d(el).find('.col-sm-9').text().trim();
            }
          });

          // Tipo de contrato
          let employmentType = null;
          $d('.data-cell').each((_, el) => {
            const label = $d(el).find('.data-label').text().trim();
            if (label.includes('Tipo contrato')) {
              employmentType = $d(el).find('.col-sm-9').text().trim();
            }
          });

          jobs.push(RawJobSchema.parse({
            sourcePlatform: 'jobartis',
            sourceUrl: jobUrl,
            applyUrl: jobUrl,
            title,
            company,
            description,
            location,
            salaryRaw: salaryRaw || null,
            employmentType: employmentType || null,
            remote: location?.toLowerCase().includes('remoto') ? true : null,
            postedAt: null,
          }));
        } catch (err) {
          console.warn(`[jobartis] falha no detalhe ${jobUrl}: ${err.message}`);
        }

        await new Promise((r) => setTimeout(r, 300));
      }

      await new Promise((r) => setTimeout(r, 500));
    }

    return jobs;
  }
}
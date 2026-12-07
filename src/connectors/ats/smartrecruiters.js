import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';

const BASE = 'https://api.smartrecruiters.com/v1/companies';

export class SmartRecruitersConnector extends BaseConnector {
  get platform() {
    return 'smartrecruiters';
  }

  async listJobs(source) {
    const token = source.token;
    const jobs = [];
    let offset = 0;
    const limit = 100;

    // 1. Pagina a listagem até esgotar os resultados
    while (true) {
      const listUrl = `${BASE}/${token}/postings?limit=${limit}&offset=${offset}`;
      const res = await fetch(listUrl, {
  headers: { Accept: 'application/json' },
  signal: AbortSignal.timeout(30000), // 30 segundos
});
      if (!res.ok) throw new Error(`smartrecruiters ${token}: HTTP ${res.status}`);

      const data = await res.json();
      const items = data.content || [];
      if (items.length === 0) break;

      for (const item of items) {
        // 2. Busca o detalhe para obter a descrição completa
        const detailUrl = `${BASE}/${token}/postings/${item.id}`;
        const detailRes = await fetch(detailUrl, { headers: { Accept: 'application/json' } });
        let description = '';
        if (detailRes.ok) {
          const detail = await detailRes.json();
          const sections = detail.jobAd?.sections || {};
          description = [
            sections.companyDescription?.text,
            sections.jobDescription?.text,
            sections.qualifications?.text,
            sections.additionalInformation?.text,
          ].filter(Boolean).join('\n\n');
        }

        const location = [item.location?.city, item.location?.region, item.location?.country]
          .filter(Boolean).join(', ') || null;

        jobs.push(RawJobSchema.parse({
          sourcePlatform: 'smartrecruiters',
          sourceUrl: item.postingUrl ?? `https://jobs.smartrecruiters.com/${token}/${item.id}`,
          applyUrl: item.applyUrl ?? item.postingUrl ?? null,
          title: item.name,
          company: source.companyName,
          description,
          location,
          salaryRaw: null, // SmartRecruiters não expõe salário estruturado
          employmentType: item.typeOfEmployment?.label ?? null,
          remote: item.location?.remote === true ? true : null,
          postedAt: item.releasedDate ? new Date(item.releasedDate) : null,
        }));

        // Delay entre pedidos de detalhe para não bloquear
        await new Promise((r) => setTimeout(r, 150));
      }

      offset += limit;
      if (offset >= (data.totalFound || 0)) break;
    }

    return jobs;
  }
}
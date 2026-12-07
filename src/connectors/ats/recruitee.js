import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

export class RecruiteeConnector extends BaseConnector {
  get platform() {
    return 'recruitee';
  }

  async listJobs(source) {
    // source.token = subdomínio da empresa na Recruitee (ex.: 'demo')
    const url = `https://${source.token}.recruitee.com/api/offers/`;

    const res = await fetch(url, {
      headers: { 'User-Agent': UA, 'Accept': 'application/json' },
    });

    if (!res.ok) {
      throw new Error(`recruitee ${source.token}: HTTP ${res.status}`);
    }

    const data = await res.json();
    const offers = data.offers || [];

    return offers.map((offer) => {
      // Localização: usa o nome da primeira location, ou a cidade/país
      const location = offer.locations?.[0]?.name
        || offer.city
        || offer.country
        || null;

      // Data de publicação
      const postedAt = offer.published_at ? new Date(offer.published_at) : null;

      // Salário (se existir)
      let salaryRaw = null;
      if (offer.salary?.min && offer.salary?.max) {
        salaryRaw = `${offer.salary.min} - ${offer.salary.max} ${offer.salary.currency || ''} / ${offer.salary.period || ''}`.trim();
      }

      return RawJobSchema.parse({
        sourcePlatform: 'recruitee',
        sourceUrl: offer.careers_url,
        applyUrl: offer.careers_apply_url ?? offer.careers_url,
        title: offer.title,
        company: source.companyName || offer.company_name || 'Recruitee',
        description: offer.description || '',
        location,
        salaryRaw,
        employmentType: offer.employment_type_code || null,
        remote: offer.remote === true ? true : null,
        postedAt,
      });
    });
  }
}
import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';

export class LeverConnector extends BaseConnector {
  get platform() {
    return 'lever';
  }

  async listJobs(source) {
    // source.token = board token da Lever (ex.: 'spotify', 'palantir')
    const url = `https://api.lever.co/v0/postings/${source.token}?mode=json`;
    
    const res = await fetch(url, {
      headers: { 'Accept': 'application/json' },
    });
    
    if (!res.ok) {
      throw new Error(`lever ${source.token}: HTTP ${res.status}`);
    }
    
    const data = await res.json();
    
    // A API da Lever retorna um array JSON direto (não um objeto com 'jobs')
    // Se o token não existir, pode retornar um objeto de erro ou array vazio
    if (!Array.isArray(data)) {
      throw new Error(`lever ${source.token}: resposta inesperada (não é array)`);
    }

    return data.map((j) => {
      // Extrai a localização do objeto categories
      const location = j.categories?.location ?? null;
      
      // Extrai o tipo de trabalho (workplaceType: remote, on-site, hybrid)
      const workplaceType = j.categories?.workplaceType ?? null;
      
      // createdAt vem em milissegundos (epoch)
      const postedAt = j.createdAt ? new Date(j.createdAt) : null;

      return RawJobSchema.parse({
        sourcePlatform: 'lever',
        sourceUrl: j.hostedUrl,
        applyUrl: j.applyUrl ?? j.hostedUrl,
        title: j.text,
        company: source.companyName,
        description: j.descriptionPlain ?? j.description ?? '',
        location: location,
        salaryRaw: j.salaryRange 
          ? `${j.salaryRange.min} - ${j.salaryRange.max} ${j.salaryRange.currency}` 
          : null,
        employmentType: j.categories?.commitment ?? null,
        remote: workplaceType === 'remote' ? true : (workplaceType === 'on-site' ? false : null),
        postedAt: postedAt,
      });
    });
  }
}
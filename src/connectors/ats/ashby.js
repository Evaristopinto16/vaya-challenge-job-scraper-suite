import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';

export class AshbyConnector extends BaseConnector {
  get platform() {
    return 'ashby';
  }

  async listJobs(source) {
    const url = `https://api.ashbyhq.com/posting-api/job-board/${source.token}?includeCompensation=true`;

    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      throw new Error(`ashby ${source.token}: HTTP ${res.status}`);
    }

    const data = await res.json();
    const jobs = data.jobs || [];

    return jobs
      .filter((j) => j.isListed !== false) // ignora vagas não listadas
      .map((j) => {
        const postedAt = j.publishedAt ? new Date(j.publishedAt) : null;
        const isRemote = j.workplaceType === 'Remote';
        const isHybrid = j.workplaceType === 'Hybrid';

        return RawJobSchema.parse({
          sourcePlatform: 'ashby',
          sourceUrl: j.jobUrl,
          applyUrl: j.applyUrl ?? j.jobUrl,
          title: j.title,
          company: source.companyName,
          description: j.descriptionPlain ?? j.descriptionHtml ?? '',
          location: j.location ?? null,
          salaryRaw: j.compensation?.scrapeableCompensationSalarySummary ?? null,
          employmentType: j.employmentType ?? null,
          remote: isRemote ? true : (isHybrid ? null : false),
          postedAt,
        });
      });
  }
}
import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';

export class WorkableConnector extends BaseConnector {
  get platform() {
    return 'workable';
  }

  async listJobs(source) {
    const url = `https://apply.workable.com/api/v1/widget/accounts/${source.token}?details=true`;

    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      throw new Error(`workable ${source.token}: HTTP ${res.status}`);
    }

    const data = await res.json();
    const jobs = data.jobs || [];

    return jobs.map((j) => {
      const locationParts = [j.city, j.state, j.country].filter(Boolean);
      const location = locationParts.join(', ') || null;
      const postedAt = j.published_on ? new Date(j.published_on) : null;

      return RawJobSchema.parse({
        sourcePlatform: 'workable',
        sourceUrl: j.url,
        applyUrl: j.url,
        title: j.title,
        company: source.companyName,
        description: j.description ?? '',
        location,
        salaryRaw: null, // Workable não expõe salário no widget
        employmentType: j.type ?? null,
        remote: j.telecommuting === true ? true : null,
        postedAt,
      });
    });
  }
}
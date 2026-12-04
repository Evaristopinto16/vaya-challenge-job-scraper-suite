import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';

export class GreenhouseConnector extends BaseConnector {
  get platform() {
    return 'greenhouse';
  }

  async listJobs(source) {
    const url = `https://boards-api.greenhouse.io/v1/boards/${source.token}/jobs?content=true`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`greenhouse ${source.token}: HTTP ${res.status}`);
    }
    const data = await res.json();

    return data.jobs.map((j) =>
      RawJobSchema.parse({
        sourcePlatform: 'greenhouse',
        sourceUrl: j.absolute_url,
        applyUrl: j.absolute_url,
        title: j.title,
        company: source.companyName,
        description: j.content ?? '',
        location: j.location?.name ?? null,
        salaryRaw: null,
        employmentType: null,
        remote: null,
        postedAt: j.updated_at ?? null,
      })
    );
  }
} //src/db/migrations/003_fetch_failures.sql
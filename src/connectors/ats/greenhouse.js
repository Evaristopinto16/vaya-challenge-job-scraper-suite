import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';

function decodeHtml(text = '') {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

export class GreenhouseConnector extends BaseConnector {
  get platform() {
    return 'greenhouse';
  }

  async listJobs(source) {
    const url = `https://boards-api.greenhouse.io/v1/boards/${source.token}/jobs?content=true`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`greenhouse ${source.token}: HTTP ${res.status}`);
    const data = await res.json();

    return data.jobs.map((j) =>
      RawJobSchema.parse({
        sourcePlatform: 'greenhouse',
        sourceUrl: j.absolute_url,
        applyUrl: j.absolute_url,
        title: j.title,
        company: source.companyName,
        description: decodeHtml(j.content ?? ''),
        location: j.location?.name ?? null,
        salaryRaw: null,
        employmentType: null,
        remote: null,
        postedAt: j.updated_at ?? null,
      })
    );
  }
}
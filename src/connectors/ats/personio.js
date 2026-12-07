import { BaseConnector } from '../base.js';
import { RawJobSchema } from '../../schemas/job.js';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

function decodeXmlEntities(text = '') {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function tagText(xml, tag) {
  const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
  return match ? decodeXmlEntities(match[1].trim()) : null;
}

function extractDescription(xml) {
  const descriptions = [];
  const regex = /<jobDescription>[\s\S]*?<value>([\s\S]*?)<\/value>[\s\S]*?<\/jobDescription>/gi;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    let text = decodeXmlEntities(match[1]);
    text = text.replace(/<!\[CDATA\[/g, '').replace(/\]\]>/g, '');
    text = text.replace(/\s+/g, ' ').trim();
    if (text) descriptions.push(text);
  }
  return descriptions.join('\n\n');
}

export class PersonioConnector extends BaseConnector {
  get platform() {
    return 'personio';
  }

  async fetchXml(url) {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, 'Accept': 'application/xml' },
    });
    if (!res.ok) throw new Error(`personio: HTTP ${res.status}`);
    return res.text();
  }

  async listJobs(source) {
    const host = `${source.token}.jobs.personio.de`;

    // 1. Tenta o feed padrão (geralmente alemão, que tem a descrição)
    let xml = await this.fetchXml(`https://${host}/xml`);

    // 2. Se o feed padrão não tiver descrição, tenta o inglês
    if (!extractDescription(xml)) {
      xml = await this.fetchXml(`https://${host}/xml?language=en`);
    }

    const positions = xml.match(/<position>[\s\S]*?<\/position>/g) || [];

    const jobs = [];
    for (const pos of positions) {
      const id = tagText(pos, 'id');
      const title = tagText(pos, 'name');
      if (!title || !id) continue;

      const office = tagText(pos, 'office');
      const createdAt = tagText(pos, 'createdAt');
      const description = extractDescription(pos);
      const sourceUrl = `https://${host}/job/${id}`;

      jobs.push(RawJobSchema.parse({
        sourcePlatform: 'personio',
        sourceUrl,
        applyUrl: sourceUrl,
        title,
        company: source.companyName,
        description,
        location: office,
        salaryRaw: null,
        employmentType: null,
        remote: office?.toLowerCase().includes('remote') ? true : null,
        postedAt: createdAt ? new Date(createdAt) : null,
      }));
    }

    return jobs;
  }
}
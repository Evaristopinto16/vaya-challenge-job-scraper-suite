import { GreenhouseConnector } from '../connectors/ats/greenhouse.js';
import { LeverConnector } from '../connectors/ats/lever.js';
import { AshbyConnector } from '../connectors/ats/ashby.js';
import { WorkableConnector } from '../connectors/ats/workable.js';
import { SmartRecruitersConnector } from '../connectors/ats/smartrecruiters.js';
import { RecruiteeConnector } from '../connectors/ats/recruitee.js';
import { JobsWordPressNetConnector } from '../connectors/boards/jobs-wordpress-net.js';
import { JobartisConnector } from '../connectors/boards/jobartis.js';
import { KambaWorkConnector } from '../connectors/boards/kambawork.js';
import { AngoEmpregoConnector } from '../connectors/boards/angoemprego.js';
import { SepeConnector } from '../connectors/boards/sepe.js';

export const connectors = {
  greenhouse: GreenhouseConnector,
  lever: LeverConnector,
  ashby: AshbyConnector,
  workable: WorkableConnector,
  smartrecruiters: SmartRecruitersConnector,
  recruitee: RecruiteeConnector,
  'jobs-wordpress-net': JobsWordPressNetConnector,
  jobartis: JobartisConnector,
  kambawork: KambaWorkConnector,
  angoemprego: AngoEmpregoConnector,
  sepe: SepeConnector,
};

export function getConnector(platform) {
  const Ctor = connectors[platform];
  if (!Ctor) throw new Error(`Conector não registado: ${platform}`);
  return new Ctor();
}

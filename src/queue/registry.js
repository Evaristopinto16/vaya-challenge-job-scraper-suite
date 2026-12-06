import { GreenhouseConnector } from '../connectors/ats/greenhouse.js';
import { LeverConnector } from '../connectors/ats/lever.js';
import { JobsWordPressNetConnector } from '../connectors/boards/jobs-wordpress-net.js';

export const connectors = {
  greenhouse: GreenhouseConnector,
  lever: LeverConnector,
  'jobs-wordpress-net': JobsWordPressNetConnector,
};

export function getConnector(platform) {
  const Ctor = connectors[platform];
  if (!Ctor) throw new Error(`Conector não registado: ${platform}`);
  return new Ctor();
}
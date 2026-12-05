import { GreenhouseConnector } from '../connectors/ats/greenhouse.js';
import { JobsWordPressNetConnector } from '../connectors/boards/jobs-wordpress-net.js';

export const connectors = {
  greenhouse: GreenhouseConnector,
  'jobs-wordpress-net': JobsWordPressNetConnector,
};

export function getConnector(platform) {
  const Ctor = connectors[platform];
  if (!Ctor) throw new Error(`Conector não registrado: ${platform}`);
  return new Ctor();
}
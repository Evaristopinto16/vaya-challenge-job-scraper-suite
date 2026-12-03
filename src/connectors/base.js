/**
 * Todo conector estende esta classe.
 * listJobs(source) deve retornar RawJob[] já validados por RawJobSchema.
 */
export class BaseConnector {
  get platform() {
    throw new Error('platform não implementado');
  }

  /**
   * @param {{ url?: string, token?: string, companyName: string }} source
   * @returns {Promise<object[]>}
   */
  async listJobs(_source) {
    throw new Error('listJobs não implementado');
  }
}
export class BaseConnector {
  get platform() {
    throw new Error('platform não implementado');
  }

  async listJobs(_source) {
    throw new Error('listJobs não implementado');
  }
}
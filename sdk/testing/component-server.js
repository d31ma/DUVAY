import { TestServer } from './test-server.js';

/** @typedef {import('../tool/project-file.js').ProjectFile} ProjectFile */
/** @typedef {{ url(path: string): string, close(): Promise<void> }} Server */

export class ComponentServer {
  /** @type {string} */
  static addressVariable = 'DUVAY_SDK_SERVER';

  /**
   * @param {ProjectFile} project
   * @returns {Promise<TestServer>}
   */
  static async share(project) {
    const server = await ComponentServer.#start(project);
    process.env[ComponentServer.addressVariable] = server.url('/');
    return server;
  }

  /**
   * @param {ProjectFile} project
   * @returns {Promise<Server>}
   */
  static connect(project) {
    return ComponentServer.#reach(process.env[ComponentServer.addressVariable], project);
  }

  /**
   * @param {string | undefined} address
   * @param {ProjectFile} project
   * @returns {Promise<Server>}
   */
  static async #reach(address, project) {
    return address ? ComponentServer.#shared(address) : ComponentServer.#start(project);
  }

  /**
   * @param {string} address
   * @returns {Server}
   */
  static #shared(address) {
    return { url: (path) => new URL(path, address).href, close: async () => {} };
  }

  /**
   * @param {ProjectFile} project
   * @returns {Promise<TestServer>}
   */
  static async #start(project) {
    const server = new TestServer(project);
    await server.listen();
    return server;
  }
}

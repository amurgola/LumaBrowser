export default class ViewerApi {
  static BASE = '../models';

  constructor({ fetchFn = (...args) => fetch(...args) } = {}) {
    this._fetch = fetchFn;
  }

  async list() {
    return (await this._call(ViewerApi.BASE)).models;
  }

  record(id) {
    return this._call(`${ViewerApi.BASE}/${encodeURIComponent(id)}`);
  }

  remove(id) {
    return this._call(`${ViewerApi.BASE}/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }

  fileUrl(id) {
    return `${ViewerApi.BASE}/${encodeURIComponent(id)}/file`;
  }

  async file(id) {
    const response = await this._fetch(this.fileUrl(id));
    if (!response.ok) throw new Error('The model file could not be read.');
    return response.arrayBuffer();
  }

  async _call(url, options) {
    const response = await this._fetch(url, options);
    const body = await response.json().catch(() => null);
    if (!response.ok || !body || body.success !== true) throw new Error((body && body.error) || 'The 3D Models add-on did not answer.');
    return body.data;
  }
}

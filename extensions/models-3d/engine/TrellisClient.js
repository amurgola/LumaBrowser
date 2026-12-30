class TrellisClient {
  static POLL_MS = 1500;
  static RESOLUTIONS = [512, 1024, 1536];
  static DEFAULT_RESOLUTION = 1024;

  constructor({ port, fetchFn = (...args) => fetch(...args), sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)) }) {
    this._base = `http://127.0.0.1:${port}`;
    this._fetch = fetchFn;
    this._sleep = sleep;
  }

  async generate(image, options = {}, { onTick = () => {}, isAborted = () => false } = {}) {
    const id = await this._submit(image, options);
    await this._waitUntilDone(id, onTick, isAborted);
    return this._result(id);
  }

  async _submit(image, options) {
    const response = await this._fetch(`${this._base}/jobs`, { method: 'POST', body: TrellisClient._form(image, options) });
    const body = await TrellisClient._json(response);
    if (!response.ok || !body || !body.id) throw new Error(`The 3D engine refused the job: ${TrellisClient._reason(body, response)}`);
    return body.id;
  }

  async _waitUntilDone(id, onTick, isAborted) {
    for (;;) {
      if (isAborted()) throw TrellisClient._aborted();
      const response = await this._fetch(`${this._base}/jobs/${encodeURIComponent(id)}`);
      const job = await TrellisClient._json(response);
      if (!response.ok || !job) throw new Error(`The 3D engine lost the job: ${TrellisClient._reason(job, response)}`);
      onTick(job);
      if (job.status === 'done') return;
      if (job.status === 'error') throw new Error(`The 3D engine could not make the model: ${job.error || 'no reason given'}`);
      await this._sleep(TrellisClient.POLL_MS);
    }
  }

  async _result(id) {
    const response = await this._fetch(`${this._base}/jobs/${encodeURIComponent(id)}/result`);
    if (!response.ok) throw new Error(`The 3D engine did not hand over the model (${response.status}).`);
    return Buffer.from(await response.arrayBuffer());
  }

  static _form(image, options) {
    const form = new FormData();
    form.append('image', new Blob([image.bytes], { type: image.mime || 'image/png' }), image.name || 'image.png');
    form.append('resolution', String(TrellisClient.resolutionOf(options.resolution)));
    if (Number.isInteger(options.seed)) form.append('seed', String(options.seed));
    if (Number.isInteger(options.faces) && options.faces >= 1000) form.append('faces', String(options.faces));
    if (options.texture === false) form.append('texture', 'off');
    return form;
  }

  static resolutionOf(value) {
    return TrellisClient.RESOLUTIONS.includes(Number(value)) ? Number(value) : TrellisClient.DEFAULT_RESOLUTION;
  }

  static async _json(response) {
    try { return await response.json(); } catch (_) { return null; }
  }

  static _reason(body, response) {
    return (body && (body.error || body.message)) || `HTTP ${response.status}`;
  }

  static _aborted() {
    const error = new Error('The model was stopped before it finished.');
    error.code = 'ABORTED';
    return error;
  }
}

module.exports = TrellisClient;

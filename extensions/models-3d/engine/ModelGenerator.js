const GlbSummary = require('../mesh/GlbSummary');
const TrellisClient = require('./TrellisClient');

class ModelGenerator {
  static DEFAULT_TITLE = '3D model';
  static CAVEAT = 'The sides the picture does not show are the model\'s guess, so tell the user to turn it around and look. '
    + 'For 3D printing the viewer downloads an STL at a chosen height; the surface is a thin skin, so the slicer\'s "close holes" setting or a remesh is needed.';

  constructor({ sources, engine, store, publisher, viewerUrl, now = () => Date.now() }) {
    this._sources = sources;
    this._engine = engine;
    this._store = store;
    this._publisher = publisher;
    this._viewerUrl = viewerUrl;
    this._now = now;
  }

  async generate(args, opts = {}) {
    try {
      const reason = this._engine.notReady();
      if (reason) return ModelGenerator._failed(`${reason} Tell the user.`);
      const picture = this._sources.read(args, opts.chat || null);
      const started = this._now();
      const glb = await this._engine.generate(picture, ModelGenerator._options(args), ModelGenerator._hooks(opts));
      return this._keep(args, picture, glb, opts, Math.round((this._now() - started) / 1000));
    } catch (error) {
      return ModelGenerator._failed(error.message);
    }
  }

  _keep(args, picture, glb, opts, seconds) {
    const chat = opts.chat || null;
    const record = this._store.create({
      title: args.title || picture.title || ModelGenerator.DEFAULT_TITLE, format: 'glb', bytes: glb, kind: 'generated',
      conversationId: chat ? chat.conversationId : null,
    });
    const artifact = this._publisher.publish({ record, chat });
    return { success: true, text: this._report(record, artifact, GlbSummary.of(glb), seconds) };
  }

  _report(record, artifact, summary, seconds) {
    return [
      artifact
        ? `Made "${record.title}" from the picture and showed it to the user as artifact ${artifact.id}.`
        : `Made "${record.title}" from the picture. Model id ${record.id}; the GLB file is at ${this._store.filePath(record.id)} and it opens at ${this._viewerUrl(record.id)}.`,
      ModelGenerator._facts(record, summary, seconds),
      ModelGenerator.CAVEAT,
    ].join('\n');
  }

  static _facts(record, summary, seconds) {
    const megabytes = Math.round((record.bytes / (1024 * 1024)) * 10) / 10;
    const mesh = summary ? `, ${summary.triangles.toLocaleString('en-US')} triangles, ${summary.textures ? 'textured' : 'no texture'}` : '';
    return `GLB, ${megabytes} MB${mesh}, made in ${seconds} seconds.`;
  }

  static _options(args) {
    return {
      resolution: TrellisClient.resolutionOf(args.resolution),
      seed: Number.isInteger(args.seed) ? args.seed : undefined,
      faces: Number.isInteger(args.faces) ? args.faces : undefined,
      texture: args.texture === false ? false : undefined,
    };
  }

  static _hooks(opts) {
    const report = opts && typeof opts.onProgress === 'function' ? opts.onProgress : () => {};
    const chat = (opts && opts.chat) || null;
    report({ message: 'Starting the 3D engine' });
    return {
      onTick: (job) => report({ message: job.status === 'queued' ? 'Waiting for the 3D engine' : 'Making the 3D model', elapsedMs: Math.round((job.elapsed || 0) * 1000) }),
      isAborted: () => !!(chat && typeof chat.isAborted === 'function' && chat.isAborted()),
    };
  }

  static _failed(text) {
    return { success: false, text };
  }
}

module.exports = ModelGenerator;

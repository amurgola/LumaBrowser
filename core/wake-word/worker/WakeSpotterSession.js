const SherpaAddon = require('../../tts-server/runtimes/SherpaAddon');

class WakeSpotterSession {
  constructor({ post, exit, loadAddon = SherpaAddon.load } = {}) {
    this._post = post;
    this._exit = exit;
    this._loadAddon = loadAddon;
    this._spotter = null;
    this._stream = null;
    this._heardSec = 0;
  }

  handle(message) {
    if (!message || typeof message.type !== 'string') return;
    if (message.type === 'init') this._init(message.config);
    else if (message.type === 'audio') this._hear(message);
    else if (message.type === 'reset') this._reset();
    else if (message.type === 'shutdown') this._exit(0);
  }

  async _init(config) {
    try {
      const sherpa = this._loadAddon(config.addonDir);
      this._spotter = await SherpaAddon.create(sherpa.KeywordSpotter, config.spotterConfig);
      this._stream = this._spotter.createStream();
      this._post({ type: 'ready' });
    } catch (err) {
      this._post({ type: 'init-error', message: SherpaAddon.errorMessage(err) });
    }
  }

  _hear({ samples, sampleRate }) {
    if (!this._stream || !samples || !samples.length || !sampleRate) return;
    try {
      this._stream.acceptWaveform({ samples, sampleRate });
      this._heardSec += samples.length / sampleRate;
      this._decode();
    } catch (err) {
      this._post({ type: 'error', message: SherpaAddon.errorMessage(err) });
      this._reset();
    }
  }

  _decode() {
    while (this._spotter.isReady(this._stream)) {
      this._spotter.decode(this._stream);
      const result = this._spotter.getResult(this._stream);
      if (result && result.keyword) this._report(result);
    }
  }

  _report(result) {
    const beganAt = Array.isArray(result.timestamps) && result.timestamps.length ? Number(result.timestamps[0]) : this._heardSec;
    const startedAgoMs = Math.max(0, Math.round((this._heardSec - beganAt) * 1000));
    this._post({ type: 'wake', keyword: result.keyword, startedAgoMs });
    this._reset();
  }

  _reset() {
    if (!this._stream) return;
    this._spotter.reset(this._stream);
    this._heardSec = 0;
  }
}

module.exports = WakeSpotterSession;

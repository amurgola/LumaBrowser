class MoonlightSettings {
  static KEY = 'settings';
  static RESOLUTIONS = ['1280x720', '1920x1080', '2560x1440', '3840x2160'];
  static FRAME_RATES = [30, 60, 120];
  static PORT_RANGE = [1024, 65535];
  static BITRATE_RANGE = [500, 150000];
  static DEFAULTS = Object.freeze({
    port: 47821,
    autoStart: true,
    agentAccess: true,
    resolution: '1920x1080',
    frameRate: 60,
    bitrateKbps: 10000,
  });

  constructor(db) {
    this._db = db;
  }

  read() {
    const stored = this._db ? this._db.get(MoonlightSettings.KEY, {}) : {};
    return { ...MoonlightSettings.DEFAULTS, ...MoonlightSettings._clean(stored) };
  }

  save(patch) {
    const next = { ...this.read(), ...MoonlightSettings._clean(patch) };
    if (this._db) this._db.set(MoonlightSettings.KEY, next);
    return next;
  }

  static sizeOf(resolution) {
    const [width, height] = String(resolution).split('x').map(Number);
    return { width, height };
  }

  static _clean(values) {
    const clean = {};
    const source = values && typeof values === 'object' ? values : {};
    for (const [key, accepts] of Object.entries(MoonlightSettings._checks())) {
      if (key in source && accepts(source[key])) clean[key] = source[key];
    }
    return clean;
  }

  static _checks() {
    const isSwitch = (value) => typeof value === 'boolean';
    const within = ([lowest, highest]) => (value) => Number.isInteger(value) && value >= lowest && value <= highest;
    return {
      port: within(MoonlightSettings.PORT_RANGE),
      autoStart: isSwitch,
      agentAccess: isSwitch,
      resolution: (value) => MoonlightSettings.RESOLUTIONS.includes(value),
      frameRate: (value) => MoonlightSettings.FRAME_RATES.includes(value),
      bitrateKbps: within(MoonlightSettings.BITRATE_RANGE),
    };
  }
}

module.exports = MoonlightSettings;

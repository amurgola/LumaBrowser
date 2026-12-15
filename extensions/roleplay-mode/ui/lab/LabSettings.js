export default class LabSettings {
  static FALLBACK_PROFILES = {
    fast: {
      id: 'fast', editSteps: 4, figureSteps: 4, outfitSteps: 4, emotionSteps: 4,
      harmonize: false, harmonizeStrength: 0, auditLimit: 1,
      resolutions: {
        portrait: { width: 448, height: 448 }, scene: { width: 640, height: 448 },
        composite: { width: 768, height: 1152 }, reaction: { width: 640, height: 896 },
        reactionFull: { width: 672, height: 960 },
      },
    },
    balanced: {
      id: 'balanced', editSteps: 6, figureSteps: 4, outfitSteps: 6, emotionSteps: 6,
      harmonize: false, harmonizeStrength: 0, auditLimit: 1,
      resolutions: {
        portrait: { width: 512, height: 512 }, scene: { width: 768, height: 512 },
        composite: { width: 768, height: 1152 }, reaction: { width: 768, height: 1024 },
        reactionFull: { width: 832, height: 1216 },
      },
    },
    quality: {
      id: 'quality', editSteps: 8, figureSteps: 6, outfitSteps: 8, emotionSteps: 8,
      harmonize: true, harmonizeStrength: 0.07, auditLimit: 2,
      resolutions: {
        portrait: { width: 512, height: 512 }, scene: { width: 896, height: 640 },
        composite: { width: 768, height: 1152 }, reaction: { width: 768, height: 1024 },
        reactionFull: { width: 832, height: 1216 },
      },
    },
  };

  static PROFILE_IDS = ['fast', 'balanced', 'quality'];

  static RES_TYPES = [
    { key: 'portrait', label: 'Portrait', hint: 'face + emotion edits' },
    { key: 'scene', label: 'Scene', hint: 'empty establishing art' },
    { key: 'composite', label: 'Figure', hint: 'outfit + posed body' },
    { key: 'reaction', label: 'Reaction', hint: 'portrait final image' },
    { key: 'reactionFull', label: 'Full reaction', hint: 'full-body final image' },
  ];

  static SWITCHES = [
    { key: 'autoImage', label: 'Reaction image' },
    { key: 'sceneBackground', label: 'Scene backgrounds' },
    { key: 'autoAvatarArt', label: 'Auto avatar art' },
    { key: 'artAudit', label: 'Vision art audit' },
    { key: 'integratedCompare', label: 'A/B integrated scene' },
  ];

  static HARMONIZE_MODES = ['auto', 'on', 'off'];

  static MIN_DIMENSION = 64;

  static FALLBACK_DIMENSIONS = { width: 512, height: 512 };

  constructor() {
    this.scenario = null;
    this.profiles = LabSettings.FALLBACK_PROFILES;
    this.imageProfile = 'balanced';
    this.emotion = 'neutral';
    this.resolutions = LabSettings._copyResolutions(LabSettings.FALLBACK_PROFILES.balanced);
    this.autoImage = true;
    this.sceneBackground = true;
    this.autoAvatarArt = false;
    this.artAudit = true;
    this.integratedCompare = true;
    this.harmonizeMode = 'auto';
    this.harmonizeStrength = 0;
  }

  useScenario(scenario, imageProfiles) {
    this.scenario = scenario;
    if (imageProfiles && Object.keys(imageProfiles).length) this.profiles = imageProfiles;
    const options = (scenario && scenario.options) || {};
    this.imageProfile = this.profiles[options.imageProfile] ? options.imageProfile : 'balanced';
    this._loadResolutions(options.resolutions);
    this._loadSwitches(options);
    this._loadHarmonize(options);
  }

  mergeScenario(scenario) {
    if (scenario) this.scenario = Object.assign(this.scenario || {}, scenario);
  }

  selectedProfile() {
    return this.profiles[this.imageProfile] || this.profiles.balanced || LabSettings.FALLBACK_PROFILES.balanced;
  }

  profile(id) {
    return this.profiles[id] || LabSettings.FALLBACK_PROFILES[id];
  }

  harmonizes() {
    if (this.harmonizeMode === 'on') return true;
    if (this.harmonizeMode === 'off') return false;
    return !!this.selectedProfile().harmonize;
  }

  chooseProfile(id) {
    const profile = this.profile(id);
    this.imageProfile = id;
    this.resolutions = LabSettings._copyResolutions(profile);
    if (this.harmonizeMode === 'auto') this.harmonizeStrength = profile.harmonizeStrength || 0;
  }

  chooseHarmonizeMode(mode) {
    this.harmonizeMode = mode;
    if (mode === 'auto') this.harmonizeStrength = this.selectedProfile().harmonizeStrength || 0;
  }

  setHarmonizeStrength(value) {
    this.harmonizeStrength = Math.max(0, Math.min(1, Number(value) || 0));
    return this.harmonizeStrength;
  }

  defaultDimensions(typeKey) {
    const profileResolutions = this.selectedProfile().resolutions || {};
    return profileResolutions[typeKey] || LabSettings.FALLBACK_DIMENSIONS;
  }

  dimension(typeKey, dimension) {
    const current = this.resolutions[typeKey] || this.defaultDimensions(typeKey);
    return current[dimension] != null ? current[dimension] : this.defaultDimensions(typeKey)[dimension];
  }

  setDimension(typeKey, dimension, raw) {
    const rounded = Math.round(Number(raw));
    const value = Number.isFinite(rounded) && rounded >= LabSettings.MIN_DIMENSION ? rounded : this.defaultDimensions(typeKey)[dimension];
    this.resolutions[typeKey] = this.resolutions[typeKey] || {};
    this.resolutions[typeKey][dimension] = value;
    return value;
  }

  runOptions() {
    const harmonize = this.harmonizes();
    return {
      emotion: this.emotion,
      imageProfile: this.imageProfile,
      resolutions: this.resolutions,
      autoImage: this.autoImage,
      sceneBackground: this.sceneBackground,
      autoAvatarArt: this.autoAvatarArt,
      artAudit: this.artAudit,
      integratedCompare: this.integratedCompare,
      harmonizeMode: this.harmonizeMode,
      harmonize,
      harmonizeStrength: harmonize ? Number(this.harmonizeStrength) || 0.07 : 0,
    };
  }

  _loadResolutions(saved) {
    this.resolutions = LabSettings._copyResolutions(this.selectedProfile());
    for (const type of LabSettings.RES_TYPES) {
      const stored = saved && saved[type.key];
      if (stored && Number(stored.width) > 0 && Number(stored.height) > 0) {
        this.resolutions[type.key] = { width: Number(stored.width), height: Number(stored.height) };
      }
    }
  }

  _loadSwitches(options) {
    this.autoImage = options.autoImage !== false;
    this.sceneBackground = options.sceneBackground !== false;
    this.autoAvatarArt = options.autoAvatarArt === true;
    this.artAudit = options.artAudit !== false;
  }

  _loadHarmonize(options) {
    if (LabSettings.HARMONIZE_MODES.includes(options.harmonizeMode)) this.harmonizeMode = options.harmonizeMode;
    else if (options.harmonize === undefined) this.harmonizeMode = 'auto';
    else this.harmonizeMode = options.harmonize ? 'on' : 'off';
    this.harmonizeStrength = Number.isFinite(Number(options.harmonizeStrength))
      ? Number(options.harmonizeStrength) : (this.selectedProfile().harmonizeStrength || 0);
  }

  static _copyResolutions(profile) {
    return JSON.parse(JSON.stringify((profile && profile.resolutions) || {}));
  }
}

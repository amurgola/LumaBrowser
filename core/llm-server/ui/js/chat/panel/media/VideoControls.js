import ChatIcons from '../../ChatIcons.js';
import ResonantView from '../../../resonant/ResonantView.js';

export default class VideoControls {
  static SPEEDS = [0.25, 0.5, 1, 1.5, 2];
  static DEFAULT_FPS = 24;
  static VIDEO_EVENTS = ['play', 'pause', 'timeupdate', 'durationchange', 'loadedmetadata', 'volumechange', 'ratechange'];

  static HOST = '<div class="cm-vc" hidden res-scope res-attr="{ hidden: !vcShown }"></div>';

  static MARKUP = '<button type="button" class="cm-mv-btn cm-vc-play" aria-label="Play or pause" res="vcPlayIcon" res-html '
    + 'res-attr="{ title: vcPlayTitle || null }" res-onclick="res.vcPlay"></button>'
    + '<button type="button" class="cm-mv-btn cm-vc-back" title="Previous frame (,)" aria-label="Previous frame" res-onclick="res.vcBack">'
    + ChatIcons.frameBack + '</button>'
    + '<button type="button" class="cm-mv-btn cm-vc-fwd" title="Next frame (.)" aria-label="Next frame" res-onclick="res.vcForward">'
    + ChatIcons.frameFwd + '</button>'
    + '<input type="range" class="cm-vc-seek" min="0" max="1000" step="1" aria-label="Seek" res="vcSeek" '
    + 'res-oninput="res.vcScrub" res-onchange="res.vcScrubEnd"/>'
    + '<span class="cm-vc-time" res="vcTime"></span>'
    + '<select class="cm-vc-speed" title="Playback speed" aria-label="Playback speed" res="vcSpeed" res-options="vcSpeeds" '
    + 'res-onchange="res.vcRate"></select>'
    + '<button type="button" class="cm-mv-btn cm-vc-loop" title="Loop" aria-label="Loop" res-style="vcLoop ? \'is-on\' : \'\'" '
    + 'res-attr="{ \'aria-pressed\': vcLoop ? \'true\' : \'false\' }" res-onclick="res.vcLoopToggle">' + ChatIcons.loop + '</button>'
    + '<button type="button" class="cm-mv-btn cm-vc-mute" title="Mute" aria-label="Mute" res="vcMuteIcon" res-html res-onclick="res.vcMute"></button>';

  constructor() {
    this._video = null;
    this._fps = VideoControls.DEFAULT_FPS;
    this._scrubbing = false;
    this._host = null;
    this._view = null;
  }

  mount(host) {
    this._host = host;
    this._view = new ResonantView({
      markup: VideoControls.MARKUP,
      state: VideoControls._initialState(),
      handlers: {
        vcPlay: () => this.togglePlay(),
        vcBack: () => this.stepFrame(-1),
        vcForward: () => this.stepFrame(1),
        vcScrub: () => this._scrub(),
        vcScrubEnd: () => { this._scrubbing = false; this._sync(); },
        vcRate: () => { if (this._video) this._video.playbackRate = Number(this._view.state.vcSpeed) || 1; },
        vcLoopToggle: () => { if (this._video) { this._video.loop = !this._video.loop; this._sync(); } },
        vcMute: () => { if (this._video) this._video.muted = !this._video.muted; },
      },
    }).mount(host).flush();
    return this;
  }

  get element() {
    return this._host;
  }

  attach(video, fps) {
    if (this._video) this._unbind(this._video);
    this._video = video || null;
    this._fps = fps > 0 ? fps : VideoControls.DEFAULT_FPS;
    this._view.set({ vcShown: !!this._video }).flush();
    if (!this._video) return;
    for (const ev of VideoControls.VIDEO_EVENTS) this._video.addEventListener(ev, this._sync);
    this._sync();
  }

  togglePlay() {
    const v = this._video;
    if (!v) return;
    if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
  }

  stepFrame(dir) {
    const v = this._video;
    if (!v) return;
    v.pause();
    const t = (v.currentTime || 0) + dir / this._fps;
    v.currentTime = Math.max(0, Math.min(Number.isFinite(v.duration) ? v.duration : t, t));
  }

  static formatTime(sec) {
    const s = Number.isFinite(sec) && sec > 0 ? sec : 0;
    const m = Math.floor(s / 60);
    const r = (s - m * 60).toFixed(1).padStart(4, '0');
    return m + ':' + r;
  }

  static _initialState() {
    return {
      vcShown: false, vcPlayIcon: ChatIcons.play, vcPlayTitle: '', vcSeek: '0', vcTime: '0:00.0 / 0:00.0',
      vcSpeed: '1', vcSpeeds: VideoControls.SPEEDS.map((s) => ({ value: String(s), label: s + '×' })),
      vcLoop: true, vcMuteIcon: ChatIcons.muted,
    };
  }

  _sync = () => {
    const v = this._video;
    if (!v) return;
    const dur = Number.isFinite(v.duration) ? v.duration : 0;
    this._view.set({
      vcPlayIcon: v.paused ? ChatIcons.play : ChatIcons.pause,
      vcPlayTitle: v.paused ? 'Play (Space)' : 'Pause (Space)',
      vcTime: VideoControls.formatTime(v.currentTime) + ' / ' + VideoControls.formatTime(dur),
      vcLoop: !!v.loop,
      vcMuteIcon: v.muted ? ChatIcons.muted : ChatIcons.volume,
      vcSpeed: String(v.playbackRate || 1),
      ...(this._scrubbing ? {} : { vcSeek: dur ? String(Math.round((v.currentTime / dur) * 1000)) : '0' }),
    });
  };

  _scrub() {
    const v = this._video;
    if (!v || !Number.isFinite(v.duration)) return;
    this._scrubbing = true;
    v.currentTime = (Number(this._view.state.vcSeek) / 1000) * v.duration;
  }

  _unbind(video) {
    for (const ev of VideoControls.VIDEO_EVENTS) video.removeEventListener(ev, this._sync);
  }
}

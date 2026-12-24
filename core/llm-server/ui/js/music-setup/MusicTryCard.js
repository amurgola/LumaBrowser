import Dom from '../dom/Dom.js';
import ResonantView from '../resonant/ResonantView.js';
import CardHead from '../setup-ui/CardHead.js';
import MusicAiAssist from './MusicAiAssist.js';
import UiParts from '../templates/UiParts.js';

export default class MusicTryCard {
  static MARKUP = `
        <div class="music-gate-note" id="musicTryGate" res="gateText" res-display="gated"></div>
        <div id="musicTryForm" res-style="gated ? 'music-gated' : ''">
          <fieldset style="border:0;padding:0;margin:0;min-width:0" res-attr="{ disabled: gated }">
          <div class="defaults-row" style="align-items:start"><label>Lyrics</label>
            <textarea id="musicLyricsInp" rows="6" res="lyrics" placeholder="[Verse]&#10;Neon rivers through the midnight town…&#10;&#10;[Chorus]&#10;We're alive, we're alive…"></textarea></div>
          <div class="defaults-row"><label>Style</label>
            <input id="musicStyleInp" res="style" placeholder="Warm acoustic pop, female vocals, 95 BPM, gentle guitar and strings"></div>
          </fieldset>
          <div class="plan-action-row">
            ${UiParts.button({
              label: 'Generate', on: 'generate', tone: 'primary', small: true, id: 'musicGenBtn',
              attrs: 'disabled: genLocked',
            })}
            ${UiParts.button({ label: 'Cancel', on: 'abort', small: true, id: 'musicAbortBtn', display: 'busy' })}
            <span class="luma-muted" id="musicGenStatus" res="status"></span>
          </div>
          <audio id="musicAudioEl" controls style="width:100%;margin-top:8px" res-display="audioUrl" res-attr="{ src: audioUrl || null }"></audio>
        </div>
      `;

  constructor(panel) {
    this._panel = panel;
    this._view = null;
    this._head = null;
  }

  paint() {
    const body = Dom.byId('musicTryBody');
    if (!body || !this._panel.view) return;
    const runtime = this._panel.runtimeRow();
    const models = (this._panel.view.models && this._panel.view.models.models) || [];
    const ready = !!(runtime && runtime.installed && models.some((m) => m.installed));
    const gen = this._panel.genState;
    const busy = !!(gen && !gen.error && gen.phase !== 'done');
    this._paintPill(busy, ready);
    this._buildOnce(body);
    this._view.set({
      gated: !ready,
      gateText: MusicTryCard.gateText(ready, runtime),
      busy,
      genLocked: !ready || busy,
      status: MusicTryCard.statusText(busy, gen),
    });
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  async startGeneration() {
    const lyrics = String(this._view.state.lyrics || '').trim();
    const style = String(this._view.state.style || '').trim();
    if (!lyrics || !style) { this._view.state.status = 'Both lyrics and a style description are needed.'; return; }
    const requestId = 'try-' + Date.now();
    this._panel.genState = { requestId, phase: 'starting', startedAt: Date.now() };
    this.paint();
    let result;
    try { result = await this._panel.api().gen.generate({ requestId, lyrics, instructions: style }); } catch (e) { result = { success: false, error: (e && e.message) || 'generate failed' }; }
    if (result && result.success && result.audio && result.audio.b64) {
      this._panel.genState = { requestId, phase: 'done' };
      this._play(result.audio);
    } else {
      this._panel.genState = { requestId, phase: 'error', error: (result && result.error) || 'generation failed' };
    }
    this.paint();
    this._panel.refreshStatusOnly();
  }

  _paintPill(busy, ready) {
    if (!this._head) this._head = new CardHead(document, 'musicTryPill');
    this._head.pill(busy ? 'Generating…' : ready ? 'Ready' : 'Needs setup', busy ? 'accent' : ready ? 'ok' : '');
  }

  _buildOnce(body) {
    if (this._view && this._view.isMounted) return;
    body.className = '';
    this._view = new ResonantView({
      markup: MusicTryCard.MARKUP,
      state: { gated: true, gateText: '', busy: false, genLocked: true, status: '', lyrics: '', style: '', audioUrl: '' },
      handlers: { generate: () => this.startGeneration(), abort: () => this._panel.api().gen.generateAbort() },
    }).mount(body);
    MusicAiAssist.attach(Dom.byId('musicLyricsInp'), Dom.byId('musicStyleInp'), this._panel.chatExt(), this._panel.diagApi(), this._view.state);
  }

  static gateText(ready, runtime) {
    if (ready) return '';
    return runtime && runtime.installed
      ? 'Download a music model above to try it out.'
      : 'Install the SGLang-Omni server and download a model above to try it out.';
  }

  static statusText(busy, gen) {
    if (busy) {
      const phase = gen.phase === 'starting-server' ? 'Loading model (first run takes several minutes)…'
        : gen.phase === 'switching-model' ? 'Switching model…'
          : 'Composing…';
      return phase + (gen.elapsedMs ? ` ${Math.round(gen.elapsedMs / 1000)}s` : '');
    }
    if (gen && gen.error && gen.error !== 'aborted') return `Failed: ${gen.error}`;
    return '';
  }

  _play(audio) {
    const previous = this._view.state.audioUrl;
    if (previous) { try { URL.revokeObjectURL(previous); } catch (_) {} }
    const bin = atob(audio.b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    this._view.state.audioUrl = URL.createObjectURL(new Blob([bytes], { type: audio.mime || 'audio/wav' }));
  }
}

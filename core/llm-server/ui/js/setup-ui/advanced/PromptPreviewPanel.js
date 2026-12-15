import ResonantView from '../../resonant/ResonantView.js';
import UiParts from '../../templates/UiParts.js';
import PlacementTemplates from './PlacementTemplates.js';
import PlacementText from './PlacementText.js';

export default class PromptPreviewPanel {
  static MARKUP = '<div class="card-head"><h3 class="card-title">System prompt preview</h3>'
    + '<div class="adv-head-row"><label class="luma-check"><input type="checkbox" id="advPromptImg" res="withImages" res-onchange="res.imagesChanged"> Image attached</label>'
    + UiParts.button({ label: 'Show prompt', on: 'show', small: true }).replace('<button ', '<button id="advPromptBtn" ')
    + '</div></div>'
    + '<div class="adv-lane-meta">The exact system prompt the LLM receives for a Tools-on chat turn, from your current settings.</div>'
    + '<div class="adv-status" id="advPromptStatus" res="status"></div>'
    + '<div class="adv-prompt-segs" id="advPromptSegs" res="segmentGroups" res-use="advSegGroup" res-container></div>'
    + '<pre class="adv-prompt-out" id="advPromptOut" res="prompt" res-attr="{ hidden: !shown }"></pre>';

  static SEGMENT_GROUP = '<div class="adv-seg-group" res-prop="parts" res-use="advPart" res-use-by="kind"></div>';

  constructor(chatApi) {
    this._chatApi = chatApi;
    this._panel = null;
  }

  mount(host) {
    this._panel = new ResonantView({
      markup: PromptPreviewPanel.MARKUP,
      templates: {
        advPart: PlacementTemplates.PART,
        'advPart:tag': PlacementTemplates.PART_TAG,
        advSegGroup: PromptPreviewPanel.SEGMENT_GROUP,
      },
      state: { withImages: false, status: '', segmentGroups: [], prompt: '', shown: false },
      handlers: {
        show: () => this.show(),
        imagesChanged: () => { if (this._panel.state.shown) this.show(); },
      },
    }).mount(host);
    return this;
  }

  async show() {
    const api = this._chatApi();
    if (!api || !api.previewSystemPrompt) { this._panel.set({ status: 'Preview API unavailable.' }); return; }
    this._panel.set({ status: 'Building…' });
    const result = await PromptPreviewPanel._fetch(api, this._panel.state.withImages);
    if (result.response) this._panel.set(PromptPreviewPanel.shown(result.response));
    else this._panel.set({ shown: false, segmentGroups: [], status: 'Failed: ' + result.error });
  }

  settled() {
    return this._panel.settled();
  }

  static summary(r) {
    const toolBit = (r.toolCount == null) ? 'all tools enabled' : (r.toolCount + ' tools enabled');
    const extBit = (r.extTools && r.extTools.length) ? ' · ' + r.extTools.length + ' extension tool(s)' : '';
    const tokens = (r.tokensEstimate != null) ? r.tokensEstimate : Math.ceil(Number(r.chars || 0) / 4);
    return '~' + Number(tokens).toLocaleString() + ' tokens · ' + toolBit + extBit;
  }

  static segmentGroups(segments) {
    const group = (key, title, list) => (list.length
      ? [{ key, parts: PlacementText.keyed([PlacementText.part(title), ...list.map((s) => PlacementText.tag(s.label))]) }]
      : []);
    return [
      ...group('present', 'In this prompt', segments.filter((s) => s.present)),
      ...group('missing', 'Left out', segments.filter((s) => !s.present)),
    ];
  }

  static shown(r) {
    return { shown: true, prompt: r.prompt, status: PromptPreviewPanel.summary(r), segmentGroups: PromptPreviewPanel.segmentGroups(r.segments || []) };
  }

  static async _fetch(api, withImages) {
    try {
      const r = await api.previewSystemPrompt({ withImages: withImages ? 1 : 0 });
      if (r && r.success && typeof r.prompt === 'string') return { response: r };
      return { error: (r && r.error) || 'unknown' };
    } catch (e) {
      return { error: e && e.message };
    }
  }
}

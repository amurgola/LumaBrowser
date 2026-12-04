import Dom from '../../dom/Dom.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';

export default class PromptPreviewPanel {
  constructor(chatApi) {
    this._chatApi = chatApi;
    this._panel = null;
    this._last = null;
    this._withImages = false;
  }

  render(body) {
    const panel = Dom.el('section', 'card adv-test',
      '<div class="card-head"><h3 class="card-title">System prompt preview</h3>'
      + '<div class="adv-head-row"><label class="luma-check"><input type="checkbox" id="advPromptImg"> Image attached</label>'
      + '<button type="button" class="luma-btn luma-btn--sm" id="advPromptBtn">Show prompt</button></div></div>'
      + '<div class="adv-lane-meta">The exact system prompt the LLM receives for a Tools-on chat turn, from your current settings.</div>'
      + '<div class="adv-status" id="advPromptStatus"></div>'
      + '<div class="adv-prompt-segs" id="advPromptSegs"></div>'
      + '<pre class="adv-prompt-out" id="advPromptOut" hidden></pre>');
    body.appendChild(panel);
    this._panel = panel;
    this._wire(panel);
    this._restore(panel);
  }

  async show(panel) {
    const api = this._chatApi();
    const parts = PromptPreviewPanel._parts(panel);
    if (!api || !api.previewSystemPrompt) { parts.status.textContent = 'Preview API unavailable.'; return; }
    parts.status.textContent = 'Building…';
    this._last = await PromptPreviewPanel._fetch(api, this._withImages);
    this._restore(this._panel || panel);
  }

  static summary(r) {
    const toolBit = (r.toolCount == null) ? 'all tools enabled' : (r.toolCount + ' tools enabled');
    const extBit = (r.extTools && r.extTools.length) ? ' · ' + r.extTools.length + ' extension tool(s)' : '';
    const tokens = (r.tokensEstimate != null) ? r.tokensEstimate : Math.ceil(Number(r.chars || 0) / 4);
    return '~' + Number(tokens).toLocaleString() + ' tokens · ' + toolBit + extBit;
  }

  _wire(panel) {
    panel.querySelector('#advPromptBtn').addEventListener('click', () => this.show(panel));
    panel.querySelector('#advPromptImg').addEventListener('change', (event) => {
      this._withImages = event.target.checked;
      if (!panel.querySelector('#advPromptOut').hidden) this.show(panel);
    });
  }

  _restore(panel) {
    const parts = PromptPreviewPanel._parts(panel);
    parts.withImages.checked = this._withImages;
    if (!this._last) return;
    if (this._last.response) PromptPreviewPanel._paint(parts, this._last.response);
    else PromptPreviewPanel._fail(parts, this._last.error);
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

  static _parts(panel) {
    return {
      status: panel.querySelector('#advPromptStatus'),
      out: panel.querySelector('#advPromptOut'),
      segs: panel.querySelector('#advPromptSegs'),
      withImages: panel.querySelector('#advPromptImg'),
    };
  }

  static _paint(parts, r) {
    parts.out.textContent = r.prompt;
    parts.out.hidden = false;
    parts.status.textContent = PromptPreviewPanel.summary(r);
    parts.segs.innerHTML = PromptPreviewPanel.segmentsHtml(r.segments || []);
  }

  static segmentsHtml(segments) {
    const row = (title, list) => (list.length
      ? '<div class="adv-seg-group"><span>' + title + '</span>'
        + list.map((s) => '<span class="luma-tag">' + HtmlEscaper.escape(s.label) + '</span>').join('') + '</div>'
      : '');
    return row('In this prompt', segments.filter((s) => s.present)) + row('Left out', segments.filter((s) => !s.present));
  }

  static _fail(parts, message) {
    parts.out.hidden = true;
    parts.segs.innerHTML = '';
    parts.status.textContent = 'Failed: ' + message;
  }
}

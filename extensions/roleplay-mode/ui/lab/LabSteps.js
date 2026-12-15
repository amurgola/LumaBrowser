export default class LabSteps {
  static COMPARISON_KEY = 'A/B final';

  constructor() {
    this.steps = [];
  }

  clear() {
    this.steps = [];
  }

  static fromEvent(event) {
    const payload = event.payload || {};
    if (event.type === 'lab:step') return payload;
    if (event.type === 'mode:image-stage') {
      return { key: 'stage:' + (payload.stage || 'x'), label: 'composite · ' + (payload.stage || 'stage'),
        preview: true, b64: payload.b64, mime: payload.mime, seq: '·' };
    }
    if (event.type === 'mode:image') {
      return { key: 'final', label: 'final image', preview: true, b64: payload.b64, mime: payload.mime, seq: '✓' };
    }
    if (event.type === 'lab:comparison') return LabSteps._comparison(payload);
    return null;
  }

  upsert(step) {
    const index = this.steps.findIndex((known) => known.key === step.key);
    if (index >= 0) this.steps[index] = Object.assign({}, this.steps[index], step);
    else this.steps.push(step);
  }

  finish(result) {
    const previews = this.steps.filter((step) => step.preview || step.comparison);
    if (Array.isArray(result.steps)) this.steps = result.steps.map((step) => this._withLiveImage(step));
    for (const preview of previews) {
      if (!this.steps.some((step) => step.key === preview.key)) this.steps.push(preview);
    }
    if (result.comparison && !this.steps.some((step) => step.key === LabSteps.COMPARISON_KEY)) {
      this.steps.push(LabSteps._comparison(result.comparison));
    }
  }

  _withLiveImage(step) {
    const live = this.steps.find((known) => known.key === step.key && known.b64);
    return live ? { ...step, b64: live.b64 } : step;
  }

  static _comparison({ composite, integrated }) {
    return { key: LabSteps.COMPARISON_KEY, label: LabSteps.COMPARISON_KEY, comparison: true, composite, integrated, seq: '↔' };
  }
}

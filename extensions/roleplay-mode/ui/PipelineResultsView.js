import CastFaces from './CastFaces.js';
import OverlayHost from './OverlayHost.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class PipelineResultsView {
  static MARKUP = '<div class="luma-modal luma-modal--lg rp-test-panel">'
    + '<div class="luma-modal-title rp-test-title">Image pipeline test</div>'
    + '<div class="luma-modal-sub rp-test-sub" res="summary"></div>'
    + '<div class="rp-test-grid" res="cells" res-use="testCell" res-container></div>'
    + UiParts.button({ label: 'Close', on: 'close', tone: 'primary', cls: 'rp-test-close' })
    + '</div>';

  static CELL = '<div class="rp-test-cell">'
    + '<img class="rp-test-thumb" res-display="src" res-attr="{ src: src || null }">'
    + '<div class="rp-test-fail" res-display="!src" res-prop="error"></div>'
    + '<div class="rp-test-cap"><strong res-prop="label"></strong><br><span res-prop="seconds"></span></div></div>';

  constructor(results, totalMs) {
    this._overlay = new OverlayHost('rp-test-overlay');
    const passed = results.filter((result) => result.img).length;
    this._view = new ResonantView({
      markup: PipelineResultsView.MARKUP,
      templates: { testCell: PipelineResultsView.CELL },
      state: {
        summary: passed + '/' + results.length + ' steps OK · total ' + (totalMs / 1000).toFixed(1) + 's',
        cells: results.map((result, index) => PipelineResultsView._cell(result, index)),
      },
      handlers: {
        close: () => this._overlay.close(),
        backdrop: (_item, event) => this._overlay.backdrop(event),
      },
    });
  }

  open() {
    this._overlay.open(this._view);
    this._view.flush();
    return this;
  }

  static _cell(result, index) {
    return {
      key: 'step' + index,
      label: result.label,
      seconds: (result.ms / 1000).toFixed(1) + 's',
      src: result.img ? CastFaces.dataUrl(result.img) : '',
      error: result.img ? '' : (result.error || 'failed'),
    };
  }
}

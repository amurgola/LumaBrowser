import SetupTemplates from '../SetupTemplates.js';
import DiagnosticsCardView from './DiagnosticsCardView.js';

export default class CpuCard {
  static MARKUP = '<div class="kv-list" res="rows" res-use="setupKv" res-container res-display="ready"></div>';

  constructor(doc) {
    this._card = new DiagnosticsCardView(doc, {
      bodyId: 'cpuBody',
      pillId: 'cpuPill',
      markup: CpuCard.MARKUP,
      templates: SetupTemplates.KEY_VALUES,
      state: { rows: [] },
    });
  }

  get frame() {
    return this._card;
  }

  render(cpu) {
    this._card.show({ text: `${cpu.logicalCores} cores` }, { rows: CpuCard.rows(cpu) });
  }

  static rows(cpu) {
    return [
      SetupTemplates.kv('model', 'Model', cpu.model || 'Unknown'),
      SetupTemplates.kv('cores', 'Logical cores', cpu.logicalCores),
      SetupTemplates.kv('clock', 'Base clock', cpu.speedMHz ? `${(cpu.speedMHz / 1000).toFixed(2)} GHz` : 'n/a'),
    ];
  }
}

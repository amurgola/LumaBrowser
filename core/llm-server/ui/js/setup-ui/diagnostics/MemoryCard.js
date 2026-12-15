import ByteFormatter from '../../format/ByteFormatter.js';
import UiParts from '../../templates/UiParts.js';
import SetupTemplates from '../SetupTemplates.js';
import DiagnosticsCardView from './DiagnosticsCardView.js';
import DiagnosticsText from './DiagnosticsText.js';

export default class MemoryCard {
  static MARKUP = '<div class="kv-list" res="rows" res-use="setupKv" res-container res-display="ready"></div>'
    + UiParts.progress('usedPercent', { shownExpr: 'ready' })
    + '<div class="mem-modules" res="moduleParts" res-use="memPart" res-use-by="kind" res-container '
    + 'res-display="ready && moduleParts.length"></div>';

  static TITLE = '<div class="mem-modules-title" res-prop="text"></div>';
  static REASON = '<div style="font-size:11.5px;color:var(--text-muted);" res-prop="text"></div>';
  static MODULE = '<div class="mem-module"><div><div res-prop="size"></div><div class="mem-module-meta" res-prop="meta"></div></div>'
    + '<div class="mem-module-speed" res-prop="speed"></div></div>';

  constructor(doc) {
    this._card = new DiagnosticsCardView(doc, {
      bodyId: 'memBody',
      pillId: 'memPill',
      markup: MemoryCard.MARKUP,
      templates: { ...SetupTemplates.KEY_VALUES, memPart: MemoryCard.MODULE, 'memPart:title': MemoryCard.TITLE, 'memPart:reason': MemoryCard.REASON },
      state: { rows: [], usedPercent: 0, moduleParts: [] },
    });
  }

  get frame() {
    return this._card;
  }

  render(mem) {
    this._card.show({ text: MemoryCard.pillText(mem) }, MemoryCard.values(mem));
  }

  static pillText(mem) {
    const speeds = ((mem.modules && mem.modules.modules) || []).map((m) => m.configuredSpeedMTs || m.speedMTs).filter(Boolean);
    const fmt = ByteFormatter.bytes;
    return speeds.length > 0 ? `${fmt(mem.totalBytes)} · ${Math.max(...speeds)} MT/s` : fmt(mem.totalBytes);
  }

  static values(mem) {
    const fmt = ByteFormatter.bytes;
    const total = mem.totalBytes;
    const used = total - mem.freeBytes;
    return {
      rows: [
        SetupTemplates.kv('installed', 'Installed', fmt(total)),
        SetupTemplates.kv('used', 'In use', `${fmt(used)} (${DiagnosticsText.pct(used, total)})`),
        SetupTemplates.kv('free', 'Free', fmt(mem.freeBytes)),
      ],
      usedPercent: (used / total) * 100,
      moduleParts: MemoryCard._moduleParts(mem.modules),
    };
  }

  static _moduleParts(modules) {
    if (modules && modules.available && Array.isArray(modules.modules) && modules.modules.length > 0) {
      return [{ key: 'title', kind: 'title', text: `Modules (${modules.modules.length})` }]
        .concat(modules.modules.map((m, index) => MemoryCard._moduleRow(m, index)));
    }
    if (modules && modules.reason) {
      return [{ key: 'title', kind: 'title', text: 'Modules' }, { key: 'reason', kind: 'reason', text: modules.reason }];
    }
    return [];
  }

  static _moduleRow(m, index) {
    const speed = m.configuredSpeedMTs || m.speedMTs;
    const meta = [m.memoryType, m.formFactor, m.deviceLocator, m.manufacturer, m.partNumber].filter(Boolean).join(' · ');
    return {
      key: `module:${index}`,
      kind: 'module',
      size: ByteFormatter.bytes(m.capacityBytes),
      meta: meta || 'n/a',
      speed: speed ? `${speed} MT/s` : 'n/a',
    };
  }
}

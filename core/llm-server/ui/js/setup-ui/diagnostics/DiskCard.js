import ByteFormatter from '../../format/ByteFormatter.js';
import UiParts from '../../templates/UiParts.js';
import SetupTemplates from '../SetupTemplates.js';
import DiagnosticsCardView from './DiagnosticsCardView.js';
import DiagnosticsText from './DiagnosticsText.js';

export default class DiskCard {
  static MARKUP = '<div res="volumes" res-use="diskVolume" res-empty="noVolumes" res-container res-display="ready"></div>';

  static VOLUME = '<div class="disk-item"><div class="disk-head"><span class="disk-name" res-prop="name"></span>'
    + '<span res-prop="usageText" res-attr="{ class: usageClass }"></span></div>'
    + '<div class="kv-list" res-prop="rows" res-use="setupKv"></div>'
    + UiParts.progress('usedPercent')
    + '</div>';

  constructor(doc) {
    this._card = new DiagnosticsCardView(doc, {
      bodyId: 'diskBody',
      pillId: 'diskPill',
      markup: DiskCard.MARKUP,
      templates: { ...SetupTemplates.KEY_VALUES, diskVolume: DiskCard.VOLUME, noVolumes: UiParts.empty('No volumes reported.') },
      state: { volumes: [] },
    });
  }

  get frame() {
    return this._card;
  }

  render(disks) {
    if (!disks.available) {
      this._card.show({ text: 'unavailable', tone: 'bad' }, { ready: false, error: disks.reason || 'Could not enumerate volumes', volumes: [] });
      return;
    }
    const volumes = disks.volumes || [];
    this._card.show({ text: `${volumes.length} ${volumes.length === 1 ? 'volume' : 'volumes'}` }, { volumes: volumes.map(DiskCard.volumeRow) });
  }

  static volumeRow(v, index) {
    const fmt = ByteFormatter.bytes;
    const used = v.totalBytes - v.freeBytes;
    const ratio = v.totalBytes > 0 ? used / v.totalBytes : 0;
    const label = [v.mount, v.label].filter(Boolean).join(' · ');
    return {
      key: `${index}:${v.mount || ''}`,
      name: label || v.mount || 'Volume',
      usageClass: DiagnosticsText.usageBadgeClass(ratio),
      usageText: `${DiagnosticsText.pct(used, v.totalBytes)} used`,
      rows: [
        SetupTemplates.kv('free', 'Free', `${fmt(v.freeBytes)} of ${fmt(v.totalBytes)}`),
        SetupTemplates.kv('fs', 'Filesystem', `${v.filesystem || 'n/a'}${v.driveType ? ` · ${v.driveType}` : ''}`),
      ],
      usedPercent: Math.max(0, Math.min(100, ratio * 100)),
    };
  }
}

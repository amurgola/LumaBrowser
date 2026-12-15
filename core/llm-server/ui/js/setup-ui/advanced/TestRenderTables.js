import PlacementItems from './PlacementItems.js';
import PlacementText from './PlacementText.js';

export default class TestRenderTables {
  static secs(ms) {
    return ms == null ? null : (ms / 1000).toFixed(1) + 's';
  }

  static timing(tm) {
    if (!tm) return [];
    const secs = TestRenderTables.secs;
    const chips = [];
    if (tm.llmDecisionMs != null) chips.push({ key: 'llm', name: 'LLM decide', value: ' ' + secs(tm.llmDecisionMs) });
    if (tm.imageLoadMs != null) chips.push({ key: 'load', name: 'img load', value: ' ' + secs(tm.imageLoadMs) });
    if (tm.diffusionMs != null) chips.push({ key: 'diffusion', name: 'diffusion', value: ' ' + TestRenderTables._diffusion(tm) });
    if (tm.tailMs != null) chips.push({ key: 'tail', name: 'decode+reply', value: ' ' + secs(tm.tailMs) });
    return chips;
  }

  static placementRows(placement, isAvailable) {
    if (!placement) return [];
    const rows = [];
    for (const item of PlacementItems.ITEMS) {
      const s = placement[item.key];
      if (!s || !isAvailable(item.key)) continue;
      rows.push({
        key: item.key,
        label: item.label,
        modelId: s.modelId || 'unset',
        where: PlacementText.keyed(TestRenderTables._where(s)),
        note: s.vaeTiling ? '· VAE tiling' : '',
      });
    }
    return rows;
  }

  static vramRows(vram, isAvailable) {
    if (!vram) return [];
    return PlacementItems.ITEMS.filter((item) => isAvailable(item.key)).map((item) => {
      const srv = vram.servers && vram.servers[item.key];
      const peak = srv && srv.peakBytes;
      const ram = srv && srv.peakRamBytes;
      return {
        key: item.key,
        cls: item.cls,
        label: item.label,
        vram: (peak != null ? PlacementText.gb(peak) : 'n/a') + ' VRAM',
        ram: (ram != null ? PlacementText.gb(ram) : 'n/a') + ' RAM',
      };
    });
  }

  static deviceRows(devices) {
    if (!Array.isArray(devices)) return [];
    return devices.map((d) => {
      const delta = (d.baselineUsedBytes != null) ? Math.max(0, d.peakUsedBytes - d.baselineUsedBytes) : null;
      return {
        key: 'g' + d.index,
        name: 'GPU ' + d.index,
        model: PlacementText.shortName(d.name),
        peak: 'peak ' + PlacementText.gb(d.peakUsedBytes) + ' / ' + PlacementText.gb(d.totalBytes),
        overBaseline: delta != null ? '(+' + PlacementText.gb(delta) + ' over baseline)' : '',
      };
    });
  }

  static _diffusion(tm) {
    let text = TestRenderTables.secs(tm.diffusionMs);
    if (tm.itPerSec != null) text += ' (' + tm.itPerSec.toFixed(1) + ' it/s' + (tm.steps ? ', ' + tm.steps + ' steps' : '') + ')';
    return text;
  }

  static _where(s) {
    if (s.offloadToCpu) {
      const where = [PlacementText.part('System RAM (weights offloaded)', 'offload')];
      if (s.devices && s.devices.length) where.push(PlacementText.part(' · compute on GPU ' + s.devices.join(',')));
      return where;
    }
    if (s.devices && s.devices.length) {
      return [
        PlacementText.part('GPU ' + s.devices.join(',') + ' '),
        PlacementText.part((s.deviceNames || []).filter(Boolean).map(PlacementText.shortName).join(', '), 'meta'),
      ];
    }
    return [PlacementText.part(s.state || 'idle', 'meta')];
  }
}

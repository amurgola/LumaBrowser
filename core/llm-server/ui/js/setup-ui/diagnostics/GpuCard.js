import ByteFormatter from '../../format/ByteFormatter.js';
import SetupTemplates from '../SetupTemplates.js';
import DiagnosticsCardView from './DiagnosticsCardView.js';
import DiagnosticsTemplates from './DiagnosticsTemplates.js';
import GpuHealthParts from './GpuHealthParts.js';
import PcieText from './PcieText.js';

export default class GpuCard {
  static MARKUP = '<div res="entries" res-use="gpuEntry" res-use-by="kind" res-container></div>'
    + '<div class="driver-install-slot" res-scope></div>';

  static UNAVAILABLE = '<div class="luma-error" style="margin-bottom:10px;" res-prop="text"></div>';
  static NO_ADAPTERS = '<div class="luma-empty" style="margin-bottom:10px;">Chromium reports no GPU adapters.</div>';
  static TOTALS = '<div class="gpu-totals"><div class="kv-row"><span class="kv-key">Total VRAM</span><span class="kv-val" res-prop="total"></span></div>'
    + '<div class="kv-row" res-display="free"><span class="kv-key">Free VRAM</span><span class="kv-val" res-prop="free"></span></div>'
    + '<div class="kv-row" style="color:var(--text-muted);font-size:11px;"><span>VRAM and PCIe details come from nvidia-smi (NVIDIA), '
    + 'the display-adapter registry (Windows), sysfs or an installed llama.cpp build (Linux), and unified or shared system memory '
    + '(Apple Silicon, integrated GPUs).</span></div></div>';

  constructor(doc, hostFixes) {
    this._card = new DiagnosticsCardView(doc, {
      bodyId: 'gpuBody',
      pillId: 'gpuPill',
      markup: GpuCard.MARKUP,
      templates: {
        ...DiagnosticsTemplates.templates('gpuEntry'),
        ...GpuHealthParts.TEMPLATES,
        'gpuEntry:unavailable': GpuCard.UNAVAILABLE,
        'gpuEntry:noAdapters': GpuCard.NO_ADAPTERS,
        'gpuEntry:totals': GpuCard.TOTALS,
        'gpuEntry:health': GpuHealthParts.BLOCK,
      },
      state: { entries: [] },
      handlers: {
        recover: (device) => hostFixes.recoverGpu(device),
        aspmOff: (prevent) => hostFixes.setAspmOff(prevent),
      },
    });
  }

  get frame() {
    return this._card;
  }

  render(gpu, npu = null) {
    const pill = gpu.available ? { text: GpuCard.pillText(gpu, (gpu && gpu.adapters) || []) } : { text: 'unavailable', tone: 'bad' };
    this._card.show(pill, { entries: GpuCard.entries(gpu, npu) });
  }

  static entries(gpu, npu = null) {
    const adapters = (gpu && gpu.adapters) || [];
    let entries;
    if (!gpu.available) entries = [{ key: 'unavailable', kind: 'unavailable', text: gpu.reason || 'GPU info not available' }];
    else if (adapters.length === 0) entries = [{ key: 'none', kind: 'noAdapters' }];
    else entries = GpuCard._totals(gpu).concat(adapters.map(GpuCard._adapter), GpuCard._npus(npu));
    const health = GpuHealthParts.row(gpu && gpu.health);
    return health ? entries.concat(health) : entries;
  }

  static pillText(gpu, adapters) {
    const totalVram = Number(gpu.totalVramBytes) || 0;
    return totalVram > 0
      ? `${adapters.length} · ${ByteFormatter.bytes(totalVram)} VRAM`
      : `${adapters.length} ${adapters.length === 1 ? 'adapter' : 'adapters'}`;
  }

  static npuRunsModels(n) {
    if (n.vendor !== 'Intel') return 'not supported by llama.cpp';
    return n.usable === false ? 'not yet: the OpenVINO runtime needs the NPU user-space driver (see Status)' : 'with the OpenVINO runtime, device NPU';
  }

  static _totals(gpu) {
    const fmt = ByteFormatter.bytes;
    const total = Number(gpu.totalVramBytes) || 0;
    const free = Number(gpu.freeVramBytes) || 0;
    if (!(total > 0)) return [];
    return [{ key: 'totals', kind: 'totals', total: fmt(total), free: free > 0 ? `${fmt(free)} (${Math.round((free / total) * 100)}%)` : '' }];
  }

  static _adapter(a, index) {
    const name = a.displayName || a.deviceString || `${a.vendor || 'Unknown'} device 0x${(a.deviceId || 0).toString(16)}`;
    const badge = a.active ? { text: 'active', tone: 'ok' } : { text: 'inactive', tone: 'muted', muted: true };
    const rows = [
      SetupTemplates.kv('vendor', 'Vendor', a.vendor || 'n/a'),
      SetupTemplates.kv('driver', 'Driver', `${a.driverVendor || 'n/a'} ${a.driverVersion || ''}`),
    ];
    if (a.driverDate) rows.push(SetupTemplates.kv('date', 'Driver date', a.driverDate));
    if (a.vramTotalBytes != null) rows.push(GpuCard._vramRow(a));
    const pcie = GpuCard._pcieRow(a.pcie);
    if (pcie) rows.push(pcie);
    rows.push(SetupTemplates.kv('ids', 'IDs', `vendor 0x${(a.vendorId || 0).toString(16)} / device 0x${(a.deviceId || 0).toString(16)}`));
    const used = a.vramTotalBytes && a.vramFreeBytes != null ? ((a.vramTotalBytes - a.vramFreeBytes) / a.vramTotalBytes) * 100 : null;
    return DiagnosticsTemplates.item(`adapter:${index}:${name}`, name, badge, rows, used);
  }

  static _vramRow(a) {
    const fmt = ByteFormatter.bytes;
    const value = a.vramFreeBytes != null ? `${fmt(a.vramFreeBytes)} free of ${fmt(a.vramTotalBytes)}` : fmt(a.vramTotalBytes);
    return SetupTemplates.kv('vram', 'VRAM', value, a.vramSource ? [{ key: 'source', kind: '', text: ` · ${a.vramSource}` }] : []);
  }

  static _pcieRow(raw) {
    const pcie = PcieText.describe(raw);
    if (!pcie) return null;
    const notes = PcieText.notes(pcie);
    if (pcie.downtrained) notes.push({ key: 'down', kind: 'badge', text: 'downtrained' });
    return SetupTemplates.kv('pcie', 'PCIe link', pcie.cur || 'n/a', notes);
  }

  static _npus(npu) {
    const devices = (npu && Array.isArray(npu.devices)) ? npu.devices.filter(Boolean) : [];
    return devices.map((n, index) => {
      const rows = [SetupTemplates.kv('vendor', 'Vendor', n.vendor || 'n/a')];
      if (n.status) rows.push(SetupTemplates.kv('status', 'Status', n.status));
      rows.push(SetupTemplates.kv('runs', 'Runs models', GpuCard.npuRunsModels(n)));
      return DiagnosticsTemplates.item(`npu:${index}:${n.name || ''}`, n.name || 'NPU', { text: 'NPU', tone: 'muted', muted: true }, rows);
    });
  }
}

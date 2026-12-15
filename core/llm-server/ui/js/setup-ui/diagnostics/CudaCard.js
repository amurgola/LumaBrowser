import SetupTemplates from '../SetupTemplates.js';
import DiagnosticsCardView from './DiagnosticsCardView.js';
import DiagnosticsTemplates from './DiagnosticsTemplates.js';
import DiagnosticsText from './DiagnosticsText.js';
import PathHintBanner from './PathHintBanner.js';
import PcieText from './PcieText.js';

export default class CudaCard {
  static MARKUP = '<div res="entries" res-use="cudaEntry" res-use-by="kind" res-container></div>';

  static MISSING = '<div class="luma-empty"><div res-prop="reason"></div>'
    + '<div style="margin-top:6px;color:var(--text-muted);font-size:11.5px;"> Install the latest NVIDIA driver to enable CUDA-backed local LLM runtimes. </div></div>';

  constructor(doc, hostFixes) {
    this._card = new DiagnosticsCardView(doc, {
      bodyId: 'cudaBody',
      pillId: 'cudaPill',
      markup: CudaCard.MARKUP,
      templates: { ...DiagnosticsTemplates.templates('cudaEntry'), 'cudaEntry:pathHint': PathHintBanner.TEMPLATE, 'cudaEntry:missing': CudaCard.MISSING },
      state: { entries: [] },
      handlers: {
        fixPath: (hint) => hostFixes.applyPathFix(hint),
        copyCommand: (hint) => hostFixes.copyCommand(hint),
        dismissHint: () => hostFixes.dismissPathHint(),
      },
    });
  }

  get frame() {
    return this._card;
  }

  render(cuda) {
    const pill = cuda.available ? { text: cuda.cudaVersion ? `CUDA ${cuda.cudaVersion}` : 'available', tone: 'ok' } : { text: 'not detected', tone: 'bad' };
    this._card.show(pill, { entries: CudaCard.entries(cuda) });
  }

  static entries(cuda) {
    const hint = PathHintBanner.row(cuda);
    const body = cuda.available
      ? (cuda.devices || []).map(CudaCard._device)
      : [{ key: 'missing', kind: 'missing', reason: cuda.reason || 'nvidia-smi did not report any CUDA-capable devices.' }];
    return hint ? [hint].concat(body) : body;
  }

  static _device(d, index) {
    const totalMB = Number(d.memoryTotalMB) || 0;
    const freeMB = Number(d.memoryFreeMB) || 0;
    const usedMB = Math.max(0, totalMB - freeMB);
    const rows = [
      SetupTemplates.kv('driver', 'Driver', d.driverVersion || 'n/a'),
      SetupTemplates.kv('total', 'VRAM total', DiagnosticsText.mb(d.memoryTotalMB)),
      SetupTemplates.kv('free', 'VRAM free', `${DiagnosticsText.mb(d.memoryFreeMB)}${totalMB > 0 ? ` (${Math.round((freeMB / totalMB) * 100)}%)` : ''}`),
    ];
    const pcie = PcieText.describe(d.pcie);
    if (pcie) rows.push(SetupTemplates.kv('pcie', 'PCIe', pcie.cur || 'n/a', PcieText.notes(pcie)));
    const name = d.name || 'NVIDIA GPU';
    return DiagnosticsTemplates.item(`device:${index}:${name}`, name, { text: `cc ${d.computeCapability || '?'}`, tone: 'accent' }, rows,
      totalMB > 0 ? (usedMB / totalMB) * 100 : null);
  }
}

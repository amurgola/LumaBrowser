import ByteFormatter from '../../format/ByteFormatter.js';
import DiagnosticsCardView from './DiagnosticsCardView.js';

export default class BudgetCard {
  static FREE_DATA_NOTE = ' Free-VRAM is only reported on NVIDIA cards via nvidia-smi.';

  static HEADLINE_LABEL = '<div class="budget-headline-label">VRAM available for models</div>';

  static MARKUP = '<div class="budget-grid" res-display="ready">'
    + '<div class="budget-block"><div class="budget-headline"><div><div class="budget-headline-label">RAM available for models</div>'
    + '<div class="budget-headline-sub">Total ceiling, after OS reserve</div></div><div class="budget-headline-value" res="ramMax"></div></div>'
    + '<div class="budget-perline">'
    + '<div class="budget-perline-row"><span>Free right now</span><span><b res="ramFree"></b></span></div>'
    + '<div class="budget-perline-row"><span>Reserved for host</span><span><b res="ramReserve"></b></span></div>'
    + '<div class="budget-perline-row"><span>Total installed</span><span><b res="ramTotal"></b></span></div>'
    + '</div><div class="budget-note" res="ramNote"></div></div>'
    + '<div class="budget-block vram">'
    + `<div class="budget-headline" res-display="vramKnown"><div>${BudgetCard.HEADLINE_LABEL}`
    + '<div class="budget-headline-sub">Summed across adapters, after per-card reserve</div></div><div class="budget-headline-value" res="vramMax"></div></div>'
    + '<div class="budget-perline" res-display="vramKnown">'
    + '<div class="budget-perline-row"><span>Free right now</span><span><b res="vramFree"></b></span></div>'
    + '<div class="budget-perline-row"><span>Reserved per adapter</span><span><b res="vramReserve"></b></span></div>'
    + '<div class="budget-perline-row"><span>Total installed</span><span><b res="vramTotal"></b></span></div></div>'
    + '<div class="budget-perline" style="margin-top:10px;border-top:1px dashed var(--border);padding-top:10px;" '
    + 'res="adapters" res-use="budgetAdapter" res-container res-display="vramKnown && adapters.length"></div>'
    + '<div class="budget-note" res="vramNote" res-display="vramKnown"></div>'
    + `<div class="budget-headline" res-display="!vramKnown"><div>${BudgetCard.HEADLINE_LABEL}`
    + '<div class="budget-headline-sub">No adapters reported VRAM</div></div>'
    + '<div class="budget-headline-value" style="color:var(--text-muted);">unknown</div></div>'
    + '<details class="budget-note" res-display="!vramKnown"><summary>Where these come from</summary>'
    + 'VRAM totals come from nvidia-smi (any platform) or, on Windows, the display-adapter registry value '
    + '<code>HardwareInformation.qwMemorySize</code>. If you have an NVIDIA GPU but nothing shows up, see the CUDA card above: '
    + 'the path-fix flow there will populate VRAM data once nvidia-smi is reachable.</details>'
    + '</div></div>';

  static ADAPTER = '<div class="budget-perline-row"><span res-prop="name"></span><span><b res-prop="max"></b><span res-prop="freeText"></span></span></div>';

  constructor(doc) {
    this._card = new DiagnosticsCardView(doc, {
      bodyId: 'budgetBody',
      pillId: 'budgetPill',
      markup: BudgetCard.MARKUP,
      templates: { budgetAdapter: BudgetCard.ADAPTER },
      state: {
        ramMax: '', ramFree: '', ramReserve: '', ramTotal: '', ramNote: '',
        vramKnown: false, vramMax: '', vramFree: '', vramReserve: '', vramTotal: '', vramNote: '', adapters: [],
      },
    });
  }

  get frame() {
    return this._card;
  }

  render(budget) {
    const ram = budget.ram || {};
    const vram = budget.vram || {};
    this._card.show({ text: BudgetCard.pillText(ram, vram) }, { ...BudgetCard._ramValues(ram), ...BudgetCard._vramValues(vram) });
  }

  static pillText(ram, vram) {
    const fmt = ByteFormatter.bytes;
    const ramMax = Number(ram.maxBytes) || 0;
    return BudgetCard._vramKnown(vram)
      ? `${fmt(ramMax)} RAM · ${fmt(Number(vram.maxBytes) || 0)} VRAM`
      : `${fmt(ramMax)} RAM · VRAM unknown`;
  }

  static _vramKnown(vram) {
    return (Number(vram.totalBytes) || 0) > 0;
  }

  static _ramValues(ram) {
    const fmt = ByteFormatter.bytes;
    return {
      ramMax: fmt(Number(ram.maxBytes) || 0),
      ramFree: fmt(Number(ram.currentlyFreeBytes) || 0),
      ramReserve: fmt(ram.reserveBytes),
      ramTotal: fmt(ram.totalBytes),
      ramNote: ram.note || '',
    };
  }

  static _vramValues(vram) {
    const fmt = ByteFormatter.bytes;
    const now = vram.currentlyFreeBytes != null ? Number(vram.currentlyFreeBytes) : null;
    return {
      vramKnown: BudgetCard._vramKnown(vram),
      vramMax: fmt(Number(vram.maxBytes) || 0),
      vramFree: now != null ? fmt(now) : 'unknown',
      vramReserve: fmt(vram.reserveBytes),
      vramTotal: fmt(vram.totalBytes),
      vramNote: `${vram.note || ''}${!vram.hasFreeData ? BudgetCard.FREE_DATA_NOTE : ''}`,
      adapters: (vram.perAdapter || []).map((a, index) => ({
        key: `${index}:${a.name || a.vendor || ''}`,
        name: a.name || a.vendor || 'GPU',
        max: fmt(a.maxBytes),
        freeText: a.currentlyFreeBytes != null ? ` · ${fmt(a.currentlyFreeBytes)} free` : '',
      })),
    };
  }
}

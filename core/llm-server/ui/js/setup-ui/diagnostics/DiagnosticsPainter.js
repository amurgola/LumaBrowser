import ResonantView from '../../resonant/ResonantView.js';
import BudgetCard from './BudgetCard.js';
import CpuCard from './CpuCard.js';
import CudaCard from './CudaCard.js';
import DiskCard from './DiskCard.js';
import GpuCard from './GpuCard.js';
import MemoryCard from './MemoryCard.js';

export default class DiagnosticsPainter {
  constructor(doc, hostFixes) {
    this._doc = doc;
    this.memory = new MemoryCard(doc);
    this.cpu = new CpuCard(doc);
    this.gpu = new GpuCard(doc, hostFixes);
    this.cuda = new CudaCard(doc, hostFixes);
    this.disks = new DiskCard(doc);
    this.budget = new BudgetCard(doc);
    this._hostLine = null;
  }

  paint(d) {
    this.hostText(DiagnosticsPainter.hostLine(d.platform));
    this.memory.render(d.memory);
    this.cpu.render(d.cpu);
    this.gpu.render(d.gpu, d.npu);
    this.cuda.render(d.cuda);
    this.disks.render(d.disks);
    this.budget.render(d.budget || { ram: {}, vram: {} });
  }

  loading(keepContent) {
    for (const card of this._cards()) {
      if (!(keepContent && card.frame.hasContent())) card.frame.loading();
    }
  }

  fail(message) {
    for (const card of this._cards()) card.frame.fail(message);
  }

  hostText(text) {
    const view = this._hostView();
    if (!view) return;
    view.set({ hostText: text });
    view.flush();
  }

  async settled() {
    if (this._hostLine) this._hostLine.flush();
    await Promise.all(this._cards().map((card) => card.frame.settled()));
  }

  static hostLine(platform) {
    return `${platform.os} ${platform.arch} · kernel ${platform.release} · ${platform.hostname}`;
  }

  _cards() {
    return [this.memory, this.cpu, this.gpu, this.cuda, this.disks, this.budget];
  }

  _hostView() {
    if (this._hostLine) return this._hostLine;
    const meta = this._doc.getElementById('hostMeta');
    if (!meta) return null;
    meta.setAttribute('res', 'hostText');
    this._hostLine = new ResonantView({ state: { hostText: meta.textContent } }).mount(meta);
    return this._hostLine;
  }
}

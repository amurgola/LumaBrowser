import ByteFormatter from '../../format/ByteFormatter.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';

export default class GpuProcessPanelHtml {
  static html(listing, state) {
    return `
                    <div class="gpu-procs-head">
                        <span class="gpu-procs-title">What is using GPU memory</span>
                        <button class="luma-btn luma-btn--sm ghost" type="button" data-gpu-refresh>Refresh</button>
                    </div>
                    ${GpuProcessPanelHtml._message(state.message)}
                    ${GpuProcessPanelHtml._body(listing, state)}`;
  }

  static shortfallText(shortfall) {
    if (!shortfall) return null;
    const needed = Number(shortfall.neededMiB);
    const free = Number(shortfall.freeMiB);
    if (!Number.isFinite(needed) || !Number.isFinite(free) || needed <= free) return null;
    const format = (mib) => Math.round(mib).toLocaleString('en-US');
    return `The engine asked for ${format(needed)} MiB more on the card and found ${format(free)} MiB free: `
      + `free at least ${format(needed - free)} MiB, or ask for less.`;
  }

  static _body(listing, state) {
    if (!listing) return '<div class="gpu-procs-empty">Reading the cards...</div>';
    if (!listing.available) {
      return `<div class="gpu-procs-empty">Could not list GPU processes: ${HtmlEscaper.escape(listing.reason || 'nvidia-smi is not available')}.</div>`;
    }
    if (!listing.cards.length) return '<div class="gpu-procs-empty">No NVIDIA card was found.</div>';
    return listing.cards.map((card) => GpuProcessPanelHtml._card(card, state)).join('');
  }

  static _card(card, state) {
    const esc = HtmlEscaper.escape;
    const free = card.freeBytes != null ? `${ByteFormatter.bytes(card.freeBytes, { zero: '0 B' })} free of ${ByteFormatter.bytes(card.totalBytes)}` : '';
    const rows = card.processes.length
      ? card.processes.map((process) => GpuProcessPanelHtml._row(process, state)).join('')
      : '<li class="gpu-proc gpu-proc--none">No process holds memory on this card.</li>';
    return `
                    <div class="gpu-procs-card">${esc(card.name || card.busId)}${free ? ` <span class="gpu-procs-free">${esc(free)}</span>` : ''}</div>
                    <ul class="gpu-procs-list">${rows}</ul>`;
  }

  static _row(process, state) {
    const esc = HtmlEscaper.escape;
    const memory = process.usedBytes == null ? 'unknown' : ByteFormatter.bytes(process.usedBytes, { zero: '0 B' });
    return `
                        <li class="gpu-proc" data-pid="${Number(process.pid)}">
                            <span class="gpu-proc-who" title="${esc(`${process.name} (PID ${process.pid})`)}">
                                <span class="gpu-proc-name">${esc(process.program || process.name)}</span>
                                <span class="gpu-proc-path">${esc(process.path || process.name)}</span>
                            </span>
                            <span class="gpu-proc-mem">${esc(memory)}</span>
                            <span class="gpu-proc-action">${GpuProcessPanelHtml._action(process, state)}</span>
                        </li>`;
  }

  static _action(process, state) {
    const pid = Number(process.pid);
    if (!process.canEnd) return `<span class="gpu-proc-reason">${HtmlEscaper.escape(process.reason || '')}</span>`;
    if (state.busyPid === pid) return '<button class="luma-btn luma-btn--sm danger" type="button" disabled>Ending...</button>';
    if (state.confirmPid === pid) {
      return `<button class="luma-btn luma-btn--sm danger" type="button" data-gpu-end="${pid}">Confirm end</button>`
        + '<button class="luma-btn luma-btn--sm ghost" type="button" data-gpu-cancel>Cancel</button>';
    }
    return `<button class="luma-btn luma-btn--sm" type="button" data-gpu-end="${pid}"${state.busyPid != null ? ' disabled' : ''}>End process</button>`;
  }

  static _message(message) {
    if (!message || !message.text) return '';
    return `<div class="gpu-procs-msg gpu-procs-msg--${message.tone === 'bad' ? 'bad' : 'ok'}">${HtmlEscaper.escape(message.text)}</div>`;
  }
}

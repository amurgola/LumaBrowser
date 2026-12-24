export default class DownloadText {
  static UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];

  static bytes(n) {
    let scaled = Number(n);
    if (n == null || !Number.isFinite(scaled) || scaled <= 0) return '';
    let unit = 0;
    for (; scaled >= 1024 && unit < DownloadText.UNITS.length - 1; unit++) scaled /= 1024;
    const decimals = scaled >= 100 || unit === 0 ? 0 : (scaled >= 10 ? 1 : 2);
    return `${scaled.toFixed(decimals)} ${DownloadText.UNITS[unit]}`;
  }

  static status(d) {
    if (d.state === 'progress') return [d.phase, DownloadText.amount(d) || 'Starting'].filter(Boolean).join(' · ');
    if (d.state === 'paused') return ['Paused', DownloadText.amount(d)].filter(Boolean).join(' · ');
    if (d.state === 'done') return d.missing ? 'Deleted' : 'Done';
    if (d.state === 'failed') return d.error ? `Failed: ${d.error}` : 'Failed';
    if (d.state === 'cancelled') return 'Cancelled';
    return '';
  }

  static amount(d) {
    if (d.total) return `${DownloadText.bytes(d.received)} of ${DownloadText.bytes(d.total)}`;
    if (d.received) return `${DownloadText.bytes(d.received)} so far`;
    return Number.isFinite(d.percent) ? `${Math.round(d.percent)}%` : '';
  }

  static pageStatus(d) {
    if (d.state === 'done' && !d.missing) return DownloadText.bytes(d.total || d.received) || 'Done';
    return DownloadText.status(d);
  }

  static name(d) {
    const saved = String(d.savePath || '').split(/[\\/]/).pop();
    if (d.kind === 'model') return d.filename || saved || 'Model';
    return saved || d.filename || 'Download';
  }

  static source(d) {
    return [d.label, d.origin || DownloadText.site(d)].filter(Boolean).join(' · ');
  }

  static site(d) {
    try {
      const url = new URL(d.url);
      return /^https?:$/.test(url.protocol) ? url.hostname.replace(/^www\./, '') : '';
    } catch (_) {
      return '';
    }
  }

  static percent(d) {
    if (d.state === 'done') return 100;
    if (d.state !== 'progress' && d.state !== 'paused') return 0;
    if (d.total) return Math.min(100, Math.round((d.received / d.total) * 100));
    return Number.isFinite(d.percent) ? Math.min(100, Math.round(d.percent)) : 0;
  }

  static measured(d) {
    return !!d.total || Number.isFinite(d.percent);
  }

  static aggregatePercent(active) {
    const total = active.reduce((s, d) => s + (d.total || 0), 0);
    const received = active.reduce((s, d) => s + (d.received || 0), 0);
    return total ? Math.min(100, Math.round((received / total) * 100)) : 0;
  }
}

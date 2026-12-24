export default class DurationText {
  static MINUTE_MS = 60000;

  static elapsed(ms) {
    const total = Math.max(0, Math.round((Number(ms) || 0) / 1000));
    if (total < 60) return `${total}s`;
    return `${Math.floor(total / 60)}m ${String(total % 60).padStart(2, '0')}s`;
  }

  static precise(ms) {
    if (ms == null || ms === '' || !Number.isFinite(Number(ms))) return '';
    const value = Math.max(0, Number(ms));
    if (value < 1000) return `${Math.round(value)}ms`;
    if (value < DurationText.MINUTE_MS - 50) return `${(value / 1000).toFixed(1)}s`;
    return DurationText.elapsed(value);
  }
}

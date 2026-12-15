export default class UsageMeter {
  static DEFAULT_TITLE = 'Tokens used by the last turn';

  constructor(ctx) {
    this._ctx = ctx;
  }

  static num(n) {
    return Number(n || 0).toLocaleString();
  }

  render() {
    const u = this._ctx.state.lastUsage;
    const win = u ? (u.window || this._ctx.models.activeCtxWindow()) : null;
    this._ctx.composer.draw(UsageMeter.view(u, win));
  }

  static view(u, win) {
    const none = { usageShown: false, usageTitle: UsageMeter.DEFAULT_TITLE, usageHasWindow: false, usagePercent: 0, usageHeat: '', usagePercentText: '', usageCount: '', usagePlain: '' };
    if (!u || !(u.in || u.out)) return none;
    const used = (u.in || 0) + (u.out || 0);
    if (!win) {
      return { ...none, usageShown: true, usagePlain: '↑' + UsageMeter.num(u.in) + ' ↓' + UsageMeter.num(u.out), usageTitle: u.in + ' prompt + ' + u.out + ' completion tokens' };
    }
    const pct = Math.min(100, Math.round((used / win) * 100));
    return {
      ...none,
      usageShown: true,
      usageHasWindow: true,
      usagePercent: pct,
      usageHeat: pct >= 90 ? 'hot' : (pct >= 75 ? 'warm' : ''),
      usagePercentText: pct + '%',
      usageCount: UsageMeter.num(used) + '/' + UsageMeter.num(win),
      usageTitle: used + ' of ' + win + ' tokens of context used (' + pct + '%): ↑' + (u.in || 0) + ' prompt, ↓' + (u.out || 0) + ' completion',
    };
  }
}

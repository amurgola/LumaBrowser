import UiParts from '../../templates/UiParts.js';
import SetupTemplates from '../SetupTemplates.js';

export default class DiagnosticsTemplates {
  static MUTED_BADGE_STYLE = 'color:var(--text-muted);border:1px solid var(--border-strong);';

  static GPU_ITEM = '<div class="gpu-item"><div class="gpu-head"><span class="gpu-name" res-prop="name"></span>'
    + '<span class="luma-badge" res-prop="badgeText" res-style="badgeTone" '
    + `res-attr="{ style: badgeMuted ? '${DiagnosticsTemplates.MUTED_BADGE_STYLE}' : null }"></span></div>`
    + '<div class="kv-list" res-prop="rows" res-use="setupKv"></div>'
    + UiParts.progress('usedPercent', { shownExpr: 'barShown' })
    + '</div>';

  static templates(name) {
    return { [name]: DiagnosticsTemplates.GPU_ITEM, ...SetupTemplates.KEY_VALUES };
  }

  static item(key, name, badge, rows, usedPercent = null) {
    return {
      key,
      kind: 'item',
      name,
      badgeText: badge.text,
      badgeTone: badge.tone || '',
      badgeMuted: badge.muted === true,
      rows,
      barShown: usedPercent !== null,
      usedPercent: usedPercent === null ? 0 : usedPercent,
    };
  }
}

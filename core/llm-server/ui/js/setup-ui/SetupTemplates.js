import UiParts from '../templates/UiParts.js';
import UiTemplates from '../templates/UiTemplates.js';

export default class SetupTemplates {
  static RUNTIME_BADGE = UiParts.badge('label', "item.tone || ''", "title: item.title || null, 'data-update-pill': item.updatePill === true");

  static RUNTIME_STATE = '<span class="runtime-state" res-prop="label" res-style="item.current ? \'is-current\' : \'\'" '
    + 'res-attr="{ title: item.title || null }"></span>';

  static RUNTIME_DETAIL = '<div class="runtime-detail-row"><span res-prop="label"></span>'
    + '<span res-prop="parts" res-use="runtimePart" res-use-by="kind"></span></div>';
  static RUNTIME_DESC = '<div class="runtime-desc" res-prop="text"></div>';
  static RUNTIME_META = '<div class="runtime-meta" res-prop="rows" res-use="runtimeMetaRow"></div>';
  static RUNTIME_META_ROW = '<div class="runtime-meta-row"><span class="runtime-meta-label" res-prop="label"></span>'
    + '<span class="runtime-meta-value" res-prop="value" res-style="item.dim ? \'dim\' : \'\'"></span></div>';
  static RUNTIME_ACTIONS = '<div class="runtime-secondary-actions" res-prop="actions" res-use="runtimeAction"></div>';

  static RUNTIME_PART = '<span res-prop="text"></span>';
  static RUNTIME_PART_STRONG = '<b res-prop="text"></b>';
  static RUNTIME_PART_PATH = '<span class="path" res-prop="text" res-attr="{ title: item.title || null }"></span>';
  static RUNTIME_PART_LINK = '<button type="button" class="src-link" res-prop="text" res-onclick="res.action"></button>';

  static RUNTIME_ROW = '<div class="runtime-row" res-style="(expanded ? \'\' : \'collapsed \') + adviceClass" '
    + 'res-attr="{ \'data-runtime-row\': id }">'
    + '<div class="runtime-head" res-onclick="res.runtimeToggle">'
    + '<span class="runtime-caret" aria-hidden="true"></span>'
    + '<span class="runtime-name" res-prop="name"></span>'
    + '<span class="runtime-list" res-prop="badges" res-use="runtimeBadge"></span>'
    + '</div>'
    + '<div class="runtime-actions" res-prop="primary" res-use="runtimeAction" res-use-by="kind"></div>'
    + '<div class="runtime-advice" res-prop="adviceText" res-display="adviceText" res-style="adviceTone"></div>'
    + '<div class="runtime-details" res-prop="details" res-use="runtimeDetail" res-use-by="kind"></div>'
    + '<div class="runtime-progress" res-style="progressActive ? \'is-active\' : \'\'">'
    + '<div class="runtime-progress-label"><span res-prop="progressPhase" res-style="item.progressTone || \'\'"></span><span res-prop="progressBytes"></span></div>'
    + UiParts.progress('progressPercent', { indeterminateExpr: 'progressIndeterminate' })
    + '</div></div>';

  static TEMPLATES = {
    runtimeRow: SetupTemplates.RUNTIME_ROW,
    runtimeBadge: SetupTemplates.RUNTIME_BADGE,
    runtimeAction: UiTemplates.ACTION,
    'runtimeAction:state': SetupTemplates.RUNTIME_STATE,
    runtimeDetail: SetupTemplates.RUNTIME_DETAIL,
    'runtimeDetail:desc': SetupTemplates.RUNTIME_DESC,
    'runtimeDetail:meta': SetupTemplates.RUNTIME_META,
    'runtimeDetail:actions': SetupTemplates.RUNTIME_ACTIONS,
    runtimeMetaRow: SetupTemplates.RUNTIME_META_ROW,
    runtimePart: SetupTemplates.RUNTIME_PART,
    'runtimePart:strong': SetupTemplates.RUNTIME_PART_STRONG,
    'runtimePart:path': SetupTemplates.RUNTIME_PART_PATH,
    'runtimePart:link': SetupTemplates.RUNTIME_PART_LINK,
  };

  static KEY_VALUE = '<div class="kv-row"><span class="kv-key" res-prop="label"></span><span class="kv-val">'
    + '<span res-prop="value"></span><span res-prop="notes" res-use="setupKvNote" res-use-by="kind"></span></span></div>';
  static KV_NOTE = '<span class="muted-inline" res-prop="text"></span>';
  static KV_NOTE_MUTED = '<span> <span class="luma-muted" res-prop="text"></span></span>';
  static KV_NOTE_BADGE = '<span> <span class="luma-badge warn" style="margin-left:6px;" res-prop="text"></span></span>';

  static KEY_VALUES = {
    setupKv: SetupTemplates.KEY_VALUE,
    setupKvNote: SetupTemplates.KV_NOTE,
    'setupKvNote:muted': SetupTemplates.KV_NOTE_MUTED,
    'setupKvNote:badge': SetupTemplates.KV_NOTE_BADGE,
  };

  static CARD_LOADING = '<div class="luma-muted" res-display="loading"><span class="card-loading">'
    + `${UiParts.spinner()}Loading…</span></div>`;

  static kv(key, label, value, notes = []) {
    return { key, label, value: String(value), notes };
  }
}

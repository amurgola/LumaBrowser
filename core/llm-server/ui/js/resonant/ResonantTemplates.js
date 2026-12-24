import UiParts from '../templates/UiParts.js';

export default class ResonantTemplates {
  static ML_ACTION = UiParts.button({
    labelProp: 'label', on: 'mlAction', small: true, style: 'item.tone || \'\'',
    attrs: 'title: item.title || null, disabled: item.disabled === true, \'data-ml-act\': item.act || null, \'data-id\': item.target ?? null',
  });

  static ML_PART = '<span res-prop="text" res-attr="{ class: item.cls || null, title: item.title || null, '
    + '\'data-chat-template\': item.chatTemplate || null, \'data-speed\': item.speed || null, '
    + '\'data-spec-note\': item.specNote || null }"></span>';

  static ML_PART_CODE = '<code res-prop="text"></code>';

  static ML_PART_BAR = UiParts.progress('percent', { indeterminateExpr: 'item.indeterminate' });

  static ML_HEAD_FAMILY = '<div class="model-group-family" res-style="item.familyStart ? \'is-family-start\' : \'\'">'
    + '<span class="model-group-name" res-prop="family"></span>'
    + '<span class="model-size-badge" res-display="item.line" res-prop="line"></span>'
    + '<span class="model-group-count" res-prop="countText"></span></div>';

  static ML_HEAD_FRAME = '<div class="model-frame-head" res-attr="{ \'data-model-frame\': item.frameKey }">'
    + '<span class="ml-contents" res-prop="parts" res-use="mlPart" res-use-by="kind" res-container></span></div>';

  static ML_TAG = '<span class="luma-badge" res-prop="label" res-style="item.tone || \'\'" res-attr="{ title: item.title || null, '
    + '\'data-role\': item.role || null, \'data-role-source\': item.role ? (item.roleSource || \'\') : null, '
    + '\'data-mtp\': item.mtp || null, \'data-tuned\': item.tuned || null }"></span>';

  static ML_TAG_QUANT = '<span class="model-quant" title="Quantization" res-prop="label"></span>';

  static ML_TAG_ARCH = '<span class="model-arch" res-prop="label"></span>';

  static ML_META_LINE = '<div res-attr="{ class: item.cls, title: item.title || null, \'data-unpaired\': item.unpaired ?? null, '
    + '\'data-pairing\': item.pairing ?? null, \'data-drafter-offer\': item.drafterOffer ?? null, '
    + '\'data-drafter-missing\': item.drafterMissing ?? null }">'
    + '<span class="ml-contents" res-prop="parts" res-use="mlPart" res-use-by="kind" res-container></span></div>';

  static ML_META_PATH = '<div class="model-path" res-display="item.dir || item.file">'
    + '<span class="model-path-dir" res-display="item.dir" res-prop="dir"></span> '
    + '<span class="model-path-file" res-display="item.file" res-style="item.dir ? \'is-nested\' : \'\'" res-prop="file"></span></div>';

  static ML_META_PIN = '<label class="model-frame-pin"><span class="model-frame-pin-label">Framework</span>'
    + '<select data-ml-change="framework" res-prop="value" res-options="options" res-onchange="res.mlChange" '
    + 'res-attr="{ disabled: item.busy === true, \'data-model-framework\': item.path }"></select>'
    + '<span class="model-frame-pin-status" data-model-framework-status res-prop="statusText" res-style="item.statusTone || \'\'"></span></label>';

  static ML_META_KV = '<div res-attr="{ class: item.cls }"><span class="ml-contents" res-prop="rows" res-use="mlKv" res-container></span></div>';

  static ML_KV = '<div res-attr="{ class: item.rowCls }"><span res-attr="{ class: item.labelCls }" res-prop="label"></span>'
    + '<span res-attr="{ class: item.valueCls }" res-prop="value"></span></div>';

  static ML_CTX_FIT = '<div class="model-ctxfit" role="group" aria-label="GPU fit by context (estimated)">'
    + '<div class="model-ctxfit-header"><span class="model-ctxfit-title">GPU fit by context</span> '
    + '<span class="model-ctxfit-sub" res-attr="{ title: item.subTip }">planner · hover for detail</span> '
    + '<span class="ml-contents" res-prop="notes" res-use="mlPart" res-container></span></div>'
    + '<div class="model-ctxfit-grid" res-prop="modes" res-use="mlCtxMode" res-container></div></div>';

  static ML_CTX_MODE = '<div class="ctxfit-row" res-attr="{ \'data-kv\': item.id }">'
    + '<span class="ctxfit-row-label" res-attr="{ title: item.help }" res-prop="short"></span> '
    + '<div class="ctxfit-pills" res-prop="pills" res-use="mlCtxPill" res-container></div></div>';

  static ML_CTX_PILL = '<span class="ctx-pill" res-style="item.state" res-attr="{ \'data-source\': item.source, title: item.tip }" res-prop="label"></span>';

  static ML_TUNED = '<div class="model-tuned"><div class="model-tuned-title" res-prop="label"></div>'
    + '<div class="model-tuned-list" res-prop="versions" res-use="mlTunedVersion" res-container></div></div>';

  static ML_TUNED_VERSION = '<details class="model-tuned-version" res-attr="{ \'data-tuned-version\': item.id }">'
    + '<summary><span class="model-tuned-name" res-prop="name"></span><span class="model-tuned-count" res-prop="countText"></span></summary>'
    + '<div class="model-tuned-body">'
    + '<div class="model-tuned-params" res-prop="params" res-use="mlKv" res-container></div>'
    + '<div class="model-tuned-note" res-display="item.note" res-prop="note"></div>'
    + '<div class="model-tuned-actions" res-prop="actions" res-use="mlAction" res-container></div>'
    + '</div></details>';

  static ML_FIT_SLOT = '<div class="model-fittest" res-attr="{ \'data-fit-path\': path }"></div>';

  static ML_QUANT = '<div class="ml-contents"><div class="defaults-row img-quant-row"><label res-attr="{ for: item.selectId }">Quality</label> '
    + '<select class="img-quant-sel" res-prop="value" res-options="options" res-onchange="res.mlChange" '
    + 'res-attr="{ id: item.selectId, \'data-id\': item.target }"></select></div>'
    + '<div class="img-row-sub img-quant-note" res-prop="note"></div></div>';

  static ML_BLOCK_FIT = '<div class="fit-progress"><span class="ml-contents" res-prop="parts" res-use="mlPart" res-use-by="kind" res-container></span></div>';

  static ML_BLOCK_PROGRESS = '<div class="runtime-progress is-active">'
    + '<div class="runtime-progress-label"><span res-prop="phase"></span><span res-prop="bytesText"></span></div>'
    + UiParts.progress('percent', { indeterminateExpr: 'item.indeterminate' })
    + '<div class="models-default-note" res-display="item.label" res-prop="label"></div></div>';

  static ML_BLOCK_BUTTONS = '<div class="model-drafter-actions" res-prop="actions" res-use="mlAction" res-container></div>';

  static ML_LINE = '<div res-attr="{ class: item.cls }" res-prop="text"></div>';

  static ML_SHARDS = '<details class="model-shards"><summary res-prop="summary"></summary>'
    + '<ul res-prop="files" res-use="mlShardFile" res-container></ul></details>';

  static ML_SHARD_FILE = '<li><span class="model-shard-name" res-prop="name"></span>'
    + '<span class="model-shard-size" res-style="item.mmproj ? \'mmproj\' : \'\'" res-prop="sizeText"></span></li>';

  static ML_ROW = '<div class="model-row">'
    + '<div class="model-group-head" res-prop="heads" res-use="mlHead" res-use-by="kind" res-container></div>'
    + '<div class="model-row-head" res-onclick="res.mltoggle" res-attr="{ \'data-ml-key\': key }">'
    + '<span class="ml-contents" res-display="!item.renaming">'
    + '<span class="model-caret" aria-hidden="true" res-style="(caretEmpty ? \'is-empty \' : \'\') + (expanded ? \'is-open\' : \'\')"></span>'
    + '<span class="model-name" res-prop="name"></span>'
    + '<span class="model-rename-slot"><button class="model-rename" type="button" data-rename-model title="Rename for display" '
    + 'aria-label="Rename" res-display="item.renameable" res-attr="{ \'data-name-key\': key }" res-onclick="res.mlRename">&#9998;</button></span>'
    + '<span class="model-row-tags" res-prop="tags" res-use="mlTag" res-use-by="kind" res-container></span>'
    + '<span class="model-size" res-prop="sizeText"></span>'
    + '</span>'
    + '<span class="ml-contents" res-display="item.renaming">'
    + '<input class="model-rename-input" type="text" placeholder="Display name (blank = auto)" res-prop="renameDraft" '
    + 'res-onkeydown="res.mlRenameKey" style="flex:1;min-width:0;font:inherit;padding:3px 8px;border-radius:6px;'
    + 'border:1px solid var(--border, #2a3550);background:var(--bg-input, #0b1220);color:inherit;">'
    + UiParts.button({
      label: 'Save', on: 'mlRenameSave', tone: 'primary', small: true, data: { 'rename-save': '' },
      attrs: 'disabled: item.renameBusy === true',
    })
    + UiParts.button({ label: 'Cancel', on: 'mlRenameCancel', small: true, data: { 'rename-cancel': '' } })
    + '</span>'
    + '</div>'
    + '<div class="model-details" res-style="expanded ? \'is-open\' : \'is-collapsed\'">'
    + '<div class="ml-block ml-meta" res-prop="meta" res-use="mlMeta" res-use-by="kind" res-container></div>'
    + '<div class="ml-block" res-prop="ctxFit" res-use="mlCtxFit" res-container></div>'
    + '<div class="ml-block" res-prop="quant" res-use="mlQuant" res-container></div>'
    + '<div class="ml-block" res-prop="dl" res-use="mlBlock" res-use-by="kind" res-container></div>'
    + '<div class="ml-block" res-prop="blurb" res-use="mlLine" res-container></div>'
    + '<div class="ml-block" res-prop="shards" res-use="mlShards" res-container></div>'
    + '<div class="model-row-actions">'
    + '<span class="ml-contents" res-prop="fits" res-use="mlFitSlot" res-container></span>'
    + '<span class="ml-contents" res-prop="actions" res-use="mlAction" res-container></span>'
    + '</div>'
    + '<div class="ml-block" res-prop="tuned" res-use="mlTuned" res-container></div>'
    + '</div>'
    + '</div>';

  static TEMPLATES = {
    mlRow: ResonantTemplates.ML_ROW,
    mlAction: ResonantTemplates.ML_ACTION,
    mlPart: ResonantTemplates.ML_PART,
    'mlPart:code': ResonantTemplates.ML_PART_CODE,
    'mlPart:bar': ResonantTemplates.ML_PART_BAR,
    'mlPart:action': ResonantTemplates.ML_ACTION,
    mlHead: ResonantTemplates.ML_HEAD_FAMILY,
    'mlHead:frame': ResonantTemplates.ML_HEAD_FRAME,
    mlTag: ResonantTemplates.ML_TAG,
    'mlTag:quant': ResonantTemplates.ML_TAG_QUANT,
    'mlTag:arch': ResonantTemplates.ML_TAG_ARCH,
    mlMeta: ResonantTemplates.ML_META_LINE,
    'mlMeta:path': ResonantTemplates.ML_META_PATH,
    'mlMeta:pin': ResonantTemplates.ML_META_PIN,
    'mlMeta:kv': ResonantTemplates.ML_META_KV,
    mlKv: ResonantTemplates.ML_KV,
    mlCtxFit: ResonantTemplates.ML_CTX_FIT,
    mlCtxMode: ResonantTemplates.ML_CTX_MODE,
    mlCtxPill: ResonantTemplates.ML_CTX_PILL,
    mlFitSlot: ResonantTemplates.ML_FIT_SLOT,
    mlTuned: ResonantTemplates.ML_TUNED,
    mlTunedVersion: ResonantTemplates.ML_TUNED_VERSION,
    mlQuant: ResonantTemplates.ML_QUANT,
    mlBlock: ResonantTemplates.ML_BLOCK_FIT,
    'mlBlock:progress': ResonantTemplates.ML_BLOCK_PROGRESS,
    'mlBlock:buttons': ResonantTemplates.ML_BLOCK_BUTTONS,
    mlLine: ResonantTemplates.ML_LINE,
    mlShards: ResonantTemplates.ML_SHARDS,
    mlShardFile: ResonantTemplates.ML_SHARD_FILE,
  };

  static registerAll(resonant) {
    if (!resonant || typeof resonant.registerTemplate !== 'function') return false;
    for (const [name, html] of Object.entries(ResonantTemplates.TEMPLATES)) resonant.registerTemplate(name, html);
    return true;
  }
}

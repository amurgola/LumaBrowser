import UiParts from '../templates/UiParts.js';

export default class WizardTemplates {
  static ACTION = '<button type="button" class="luma-btn" res-prop="label" res-style="cls" res-onclick="res.act" '
    + 'res-attr="{ disabled: disabled === true }"></button>';

  static CHOICE = UiParts.choice({
    on: 'act',
    selectedExpr: 'selected',
    cls: 'wz-card',
    extra: '<span class="luma-badge muted wz-card-badge" res-display="badge" res-prop="badge"></span>'
      + '<div class="wz-ctx-sample" res-display="sample" res-prop="sample"></div>'
      + '<div class="wz-card-extra" res-display="extra" res-prop="extra"></div>',
  });

  static GROUP_CARDS = '<div class="wz-group"><div class="wz-subhead" res-display="label" res-prop="label"></div>'
    + '<div class="wz-cards" res-prop="choices" res-use="wizardChoice"></div></div>';

  static GROUP_SPEED = '<div class="wz-group"><div class="wz-subhead" res-display="label" res-prop="label"></div>'
    + '<div class="wz-speed-help" res-display="help" res-prop="help"></div>'
    + '<div class="wz-speed-row" res-prop="columns" res-use="wizardSpeed"></div></div>';

  static SPEED = '<div class="wz-speed" res-style="selected ? \'sel\' : \'\'"><div class="wz-speed-head" res-prop="head"></div>'
    + '<div class="wz-speed-text" res-attr="{ \'data-speed\': value }"></div>'
    + '<button class="wz-speed-pick" type="button" res-prop="pickLabel" res-onclick="res.act"></button></div>';

  static EXISTING = '<details class="wz-adv wz-existing" res-attr="{ open: open }"><summary res-prop="summary"></summary>'
    + '<div class="wz-dim wz-existing-sub" res-prop="sub"></div>'
    + '<div class="wz-existing-list" res-prop="rows" res-use="wizardExistingRow"></div>'
    + '<div class="wz-dim" res-display="more" res-prop="more"></div></details>';

  static EXISTING_ROW = '<button class="wz-existing-row" type="button" res-onclick="res.act">'
    + '<span class="wz-existing-name" res-prop="name"></span><span class="wz-existing-meta" res-prop="meta"></span></button>';

  static LOADING_STEP = '<li res-prop="text" res-style="state"></li>';

  static META = '<div class="wz-rec-meta" res-prop="text" res-style="warn ? \'wz-rec-meta--warn\' : \'\'"></div>';

  static LINE = '<li res-prop="text"></li>';

  static CALLOUT = UiParts.callout('text', 'tone');

  static IMAGE_CHOICE = '<label class="wz-image-choice" res-style="cls"><span res-prop="intro"></span>'
    + '<select class="wz-image-choice-select" res-prop="value" res-options="options" res-onchange="res.act"></select></label>';

  static ADVANCED = '<details class="wz-adv"><summary res-prop="summary"></summary>'
    + '<div res-prop="search" res-use="wizardSearch"></div>'
    + '<input class="wz-adv-in" type="text" res-prop="value" res-attr="{ placeholder: placeholder }">'
    + '<div class="wz-dim" res-prop="help"></div></details>';

  static STORAGE = '<div class="wz-storage"><span class="wz-dim" res-display="checking">Checking storage…</span>'
    + '<span class="wz-storage-path" res-display="!checking" res-prop="path" res-attr="{ title: path }"></span>'
    + '<span class="wz-storage-free" res-display="freeText" res-prop="freeText" res-style="tight ? \'tight\' : \'\'"></span>'
    + '<button class="luma-btn link wz-storage-change" type="button" res-display="!checking" res-onclick="res.act">Change</button>'
    + '<div class="luma-callout warn wz-storage-warn" res-display="tight">This drive may not have room for the download. '
    + 'Pick another location, or free up space first.</div></div>';

  static WRITING_HELP = '<div class="wz-writing-help"><label class="defaults-opt-main">'
    + '<span class="luma-switch"><input type="checkbox" res-prop="enabled" res-onchange="res.act"><span class="luma-switch-track"></span></span>'
    + '<span class="defaults-opt-text"><span class="defaults-opt-name">Writing help</span>'
    + '<span class="defaults-opt-cap">Suggest the rest of a sentence and rewrite selected text in the app\'s text boxes, '
    + 'using this model. You can change it later in Setup.</span></span></label></div>';

  static SEARCH = '<div class="wz-search"><div class="wz-srch-bar">'
    + '<input class="wz-srch-in" type="text" placeholder="Search models (e.g. qwen coder, llama 8b)…" res-prop="query" res-onkeydown="res.key">'
    + '<button class="luma-btn luma-btn--sm wz-srch-go" type="button" res-onclick="res.act" res-attr="{ disabled: busy }">Search</button>'
    + '<label class="wz-srch-mlx" title="Search Apple MLX models (Apple Silicon GPU) instead of GGUF" res-display="mlxOffered">'
    + '<input type="checkbox" class="wz-srch-mlx-cb" res-prop="mlx" res-onchange="res.toggle"> MLX</label></div>'
    + '<div class="wz-srch-status"><span res-prop="status" res-style="statusBad ? \'wz-bad\' : \'\'"></span></div>'
    + '<div class="wz-srch-results" res-prop="results" res-use="wizardSearchRow"></div>'
    + '<div class="wz-srch-pick" res-prop="pick" res-use="wizardSearchPick"></div></div>';

  static SEARCH_ROW = '<div class="wz-srch-row" res-style="open ? \'open\' : \'\'">'
    + '<div class="wz-srch-head" res-onclick="res.act"><span class="wz-srch-id" res-prop="repoId"></span>'
    + '<span class="wz-dim" res-prop="downloadsText"></span></div>'
    + '<div class="wz-srch-quants" res-display="open"><div class="wz-dim" res-display="loading">Loading quants…</div>'
    + '<div class="luma-callout bad" res-display="error" res-prop="error"></div>'
    + '<div class="wz-srch-meta" res-display="meta" res-prop="meta"></div>'
    + '<div class="wz-dim" res-display="empty">No recognised GGUF quants in this repo.</div>'
    + '<div res-prop="quants" res-use="wizardQuant"></div></div></div>';

  static QUANT = '<button class="wz-quant" type="button" res-style="disabled ? \'disabled\' : \'\'" '
    + 'res-attr="{ disabled: disabled }" res-onclick="res.act"><span class="wz-badge" res-style="badge"></span>'
    + '<span class="wz-quant-q" res-prop="quant" res-attr="{ title: quantTitle }"></span>'
    + '<span class="wz-quant-sz" res-prop="size"></span><span class="wz-quant-fit" res-prop="fit"></span></button>';

  static SEARCH_PICK = '<div class="wz-srch-chosen"><span class="wz-badge" res-style="badge"></span>'
    + '<b res-prop="label"></b> <span class="wz-rec-q" res-prop="quant" res-attr="{ title: quantTitle }"></span> '
    + '<span class="wz-dim" res-prop="size"></span>'
    + '<button class="luma-btn luma-btn--sm wz-srch-clear" type="button" res-onclick="res.act">Clear</button></div>';

  static PANE_QUESTIONS = '<div class="wz-pane">'
    + '<div class="wz-hero" res-display="title"><h2 res-prop="title"></h2><p res-prop="lead" res-style="leadDim ? \'wz-dim\' : \'\'"></p></div>'
    + '<p class="wz-lead" res-display="!title && lead" res-prop="lead"></p>'
    + '<div class="luma-callout wz-info" res-display="callout" res-prop="callout"></div>'
    + '<details class="luma-callout wz-info" res-display="info"><summary>More info</summary><span res-prop="info" res-html></span></details>'
    + '<div res-prop="existing" res-use="wizardExisting"></div>'
    + '<div res-prop="groups" res-use="wizardGroup" res-use-by="kind"></div>'
    + '<div class="wz-rec-hw" res-display="note" res-prop="note"></div>'
    + '<div class="wz-img-actions" res-display="actions.length" res-prop="actions" res-use="wizardAction"></div></div>';

  static PANE_LOADING = `<div class="wz-loading">${UiParts.spinner({ large: true })}`
    + '<ul class="wz-loading-steps" res-prop="steps" res-use="wizardLoadingStep"></ul></div>';

  static PANE_REC = '<div class="wz-pane"><div res-prop="existingAbove" res-use="wizardExisting"></div><div class="wz-rec">'
    + '<div class="wz-rec-head" res-prop="head"></div>'
    + '<div class="wz-rec-name"><span res-prop="name"></span> '
    + '<span class="wz-rec-q" res-display="quant" res-prop="quant" res-attr="{ title: quantTitle || null }"></span></div>'
    + '<div res-prop="metaLines" res-use="wizardMeta"></div>'
    + '<p class="wz-rec-why" res-display="why" res-prop="why"></p>'
    + '<ul class="wz-rec-why wz-rec-list" res-display="whyLines.length" res-prop="whyLines" res-use="wizardLine"></ul>'
    + '<div class="wz-rec-hw" res-display="hw" res-prop="hw"></div>'
    + '<div res-prop="warnings" res-use="wizardCallout"></div>'
    + '<div res-prop="imageChoice" res-use="wizardImageChoice"></div>'
    + '<div res-prop="advanced" res-use="wizardAdvanced"></div>'
    + '<div res-prop="existing" res-use="wizardExisting"></div>'
    + '<div res-prop="storage" res-use="wizardStorage"></div>'
    + '<div res-prop="writingHelp" res-use="wizardWritingHelp"></div>'
    + '<div class="wz-img-actions" res-prop="actions" res-use="wizardAction"></div></div></div>';

  static PANE_PROGRESS = '<div class="wz-prog"><div class="wz-prog-phase" res-prop="phase"></div>'
    + `<div res-display="bar">${UiParts.progress('(fraction || 0) * 100', { indeterminateExpr: 'fraction == null', cls: 'wz-bar' })}</div>`
    + '<div class="wz-prog-sub" res-prop="sub"></div>'
    + '<div class="wz-prog-actions" res-prop="actions" res-use="wizardAction"></div></div>';

  static PANE_DONE = '<div class="wz-done"><div class="wz-done-ic"></div><h2 res-prop="title"></h2><p res-prop="text"></p>'
    + '<div res-prop="lines" res-use="wizardDoneLine" res-use-by="tone"></div>'
    + '<div class="wz-img-actions" res-prop="actions" res-use="wizardAction"></div></div>';

  static DONE_LINE = '<p res-prop="text"></p>';

  static DONE_LINE_WARN = '<div class="luma-callout warn" res-prop="text"></div>';

  static PANE_ERROR = '<div class="wz-pane wz-error"><div class="luma-callout" res-prop="message" res-style="tone"></div>'
    + '<p class="wz-hint" res-display="hint" res-prop="hint"></p>'
    + '<div class="preflight-cmd" res-display="aptLine"><code res-prop="aptLine"></code>'
    + '<button class="luma-btn luma-btn--sm" type="button" res-prop="copyLabel" res-onclick="res.copy"></button></div>'
    + '<div class="wz-dim" res-display="unmapped" res-prop="unmapped"></div>'
    + '<div class="wz-img-actions" res-display="actions.length" res-prop="actions" res-use="wizardAction"></div></div>';

  static TEMPLATES = {
    wizardAction: WizardTemplates.ACTION,
    wizardChoice: WizardTemplates.CHOICE,
    wizardGroup: WizardTemplates.GROUP_CARDS,
    'wizardGroup:speed': WizardTemplates.GROUP_SPEED,
    wizardSpeed: WizardTemplates.SPEED,
    wizardExisting: WizardTemplates.EXISTING,
    wizardExistingRow: WizardTemplates.EXISTING_ROW,
    wizardLoadingStep: WizardTemplates.LOADING_STEP,
    wizardMeta: WizardTemplates.META,
    wizardLine: WizardTemplates.LINE,
    wizardCallout: WizardTemplates.CALLOUT,
    wizardImageChoice: WizardTemplates.IMAGE_CHOICE,
    wizardAdvanced: WizardTemplates.ADVANCED,
    wizardStorage: WizardTemplates.STORAGE,
    wizardWritingHelp: WizardTemplates.WRITING_HELP,
    wizardSearch: WizardTemplates.SEARCH,
    wizardSearchRow: WizardTemplates.SEARCH_ROW,
    wizardQuant: WizardTemplates.QUANT,
    wizardSearchPick: WizardTemplates.SEARCH_PICK,
    wizardDoneLine: WizardTemplates.DONE_LINE,
    'wizardDoneLine:warn': WizardTemplates.DONE_LINE_WARN,
    pane: WizardTemplates.PANE_QUESTIONS,
    'pane:loading': WizardTemplates.PANE_LOADING,
    'pane:rec': WizardTemplates.PANE_REC,
    'pane:progress': WizardTemplates.PANE_PROGRESS,
    'pane:done': WizardTemplates.PANE_DONE,
    'pane:error': WizardTemplates.PANE_ERROR,
  };

  static HANDLERS = {
    act: (entry, event) => { if (entry && entry.run) entry.run(entry, event); },
    key: (entry, event) => { if (entry && entry.onKey) entry.onKey(entry, event); },
    toggle: (entry, event) => { if (entry && entry.onToggle) entry.onToggle(entry, event); },
    copy: (entry, event) => { if (entry && entry.onCopy) entry.onCopy(entry, event); },
  };
}

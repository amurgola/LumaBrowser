import ChatIcons from '../ChatIcons.js';

export default class GearTemplates {
  static SECTION = '<div class="cm-gear-sec" res-prop="label"></div>';

  static SUBSECTION = '<div class="cm-gear-sec"><span res-prop="label"></span> <span class="cm-gear-sub" res-prop="sub"></span></div>';

  static CHECK_ROW = '<label class="cm-gear-tool" res-style="classes" res-attr="{ title: title || null }">'
    + '<input type="checkbox" res-prop="on" res-onchange="res.check"><span res-prop="label"></span></label>';

  static ATTACH = '<button class="cm-gear-row" type="button" title="Attach a file (text, code, image)" '
    + `res-attr="{ disabled: busy }" res-onclick="res.attach"><span class="cm-gear-ic">${ChatIcons.paperclip}</span><span>Attach a file…</span></button>`;

  static MODEL_PILL = '<button class="cm-gear-row cm-model-pill" type="button" aria-haspopup="listbox" res-onclick="res.openPicker">'
    + `<b res-prop="label"></b><span class="cm-caret">${ChatIcons.chevron}</span></button>`;

  static PLAN_LINE = '<div class="cm-plan-line" res-prop="text" res-attr="{ title: title }"></div>';

  static MEDIA_SLOT = '<div class="cm-gear-media" res-scope></div>';
  static MODE_SLOT = '<div class="cm-gear-mode" res-scope></div>';
  static TOOLS_SLOT = '<div class="cm-gear-tools" res-scope></div>';

  static TEMPLATES = {
    gearRow: GearTemplates.SECTION,
    'gearRow:section': GearTemplates.SECTION,
    'gearRow:subsection': GearTemplates.SUBSECTION,
    'gearRow:check': GearTemplates.CHECK_ROW,
    'gearRow:attach': GearTemplates.ATTACH,
    'gearRow:model': GearTemplates.MODEL_PILL,
    'gearRow:plan': GearTemplates.PLAN_LINE,
    'gearRow:media': GearTemplates.MEDIA_SLOT,
    'gearRow:mode': GearTemplates.MODE_SLOT,
    'gearRow:tools': GearTemplates.TOOLS_SLOT,
  };
}

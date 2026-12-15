import ChatIcons from '../ChatIcons.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';

export default class TaskTemplates {
  static BUTTON = '<button type="button" class="cm-sched-btn" res-prop="text" res-format="taskFace" res-onclick="res.press" '
    + 'res-style="item.primary ? \'primary\' : \'\'" '
    + 'res-attr="{ disabled: item.disabled === true || item.busy === true, title: item.title || null, '
    + '\'data-act\': item.act || null, \'data-decision\': item.decision || null }"></button>';

  static MENU_ITEM = '<button res-prop="text" res-format="taskFace" res-onclick="res.pick" res-style="item.danger ? \'danger\' : \'\'"></button>';

  static FACT = '<span class="cm-sched-fact" res-prop="text" res-format="taskFace" res-style="item.off ? \'off\' : \'\'"></span>';

  static KIND = '<span class="cm-run-kind" res-prop="text" res-attr="{ title: item.title || null }"></span>';

  static RUN = '<details class="cm-run" res-style="item.extraClass || \'\'" '
    + 'res-attr="{ open: item.open ? true : null, \'data-run-id\': item.runId || null, \'data-version\': item.version || null }">'
    + '<summary class="cm-run-head">'
    + '<span class="cm-run-dot" res-style="item.dot"></span>'
    + '<span class="cm-run-when" res-prop="when"></span>'
    + '<span style="display:contents" res-prop="kinds" res-use="runKind"></span>'
    + '<span class="cm-deliv-what" res-prop="what" res-display="what"></span>'
    + '<span class="cm-run-dur" res-prop="dur" res-display="dur"></span>'
    + '<span class="cm-run-status" res-prop="status"></span>'
    + '</summary>'
    + '<div class="cm-run-body" res-prop="parts" res-use="runPart" res-use-by="kind"></div>'
    + '</details>';

  static PARTS = {
    runPart: '<div res-prop="text" res-style="item.cls"></div>',
    'runPart:event': '<details class="cm-run-event"><summary>Event</summary><span res-prop="text"></span></details>',
    'runPart:pre': '<pre class="cm-run-event" res-prop="text"></pre>',
    'runPart:html': '<div class="cm-run-response cm-md" res-prop="html" res-html></div>',
    'runPart:tools': '<div class="cm-run-tools" res-prop="buttons" res-use="taskButton"></div>',
  };

  static TEMPLATES = {
    taskButton: TaskTemplates.BUTTON,
    taskMenuItem: TaskTemplates.MENU_ITEM,
    taskFact: TaskTemplates.FACT,
    runKind: TaskTemplates.KIND,
    runRow: TaskTemplates.RUN,
    ...TaskTemplates.PARTS,
  };

  static TRANSFORMS = {
    taskFace: (text, item) => (ChatIcons[item && item.icon] || '') + HtmlEscaper.escape(text == null ? '' : String(text)),
  };

  static line(cls, text) {
    return { kind: 'line', cls, text };
  }

  static tools(buttons) {
    return { kind: 'tools', buttons };
  }

  static button(act, icon, text, extra = {}) {
    return { key: act, act, icon, text, primary: false, disabled: false, busy: false, title: '', decision: '', ...extra };
  }
}

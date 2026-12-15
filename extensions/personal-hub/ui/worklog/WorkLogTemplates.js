import HubWidgetTemplates from '../widgets/HubWidgetTemplates.js';

export default class WorkLogTemplates {
  static ENTRY = '<div class="hub-wl-entry" res-style="item.hasDate ? \'has-date\' : \'\'" '
    + 'res-attr="{ \'data-entry\': item.entryId, \'data-kind\': item.entryKind }">'
    + '<span class="hub-wl-time" res-prop="time"></span><span class="hub-wl-what" res-prop="what"></span>'
    + '<span class="hub-wl-side"><span res-include="contextTag"></span></span>'
    + '<div class="hub-wl-detail" res-prop="detail" res-display="item.detail"></div></div>';

  static CONTEXT_HEAD = '<h3 class="hub-wl-group-head"><span class="hub-wl-swatch" res-attr="{ style: \'background:\' + item.color }"></span>'
    + '<span res-prop="title"></span></h3>';

  static GROUP_HEAD = '<h3 class="hub-wl-group-head"><span res-prop="title"></span><span res-include="contextTag"></span></h3>';

  static HANDOFFS = '<div class="hub-wl-handoffs" res-prop="rows" res-use="wlHandoff" res-use-by="kind"></div>';
  static HANDOFFS_TITLE = '<div class="hub-wl-handoffs-title">Hand-offs</div>';
  static HANDOFF = '<div class="hub-wl-handoff" res-attr="{ \'data-delegation\': item.delegationId }">'
    + '<span class="hub-wl-handoff-who" res-prop="who"></span><span class="hub-wl-handoff-task" res-prop="task"></span>'
    + '<span class="hub-wl-handoff-outcome" res-style="item.overdue ? \'is-overdue\' : \'\'" res-prop="outcome"></span></div>';

  static GROUP = '<section class="hub-wl-group" res-attr="{ \'data-context\': item.contextKey, \'data-task\': item.taskKey }" '
    + 'res-prop="parts" res-use="wlItem" res-use-by="kind"></section>';

  static TEMPLATES = {
    'wlItem:entry': WorkLogTemplates.ENTRY,
    'wlItem:dayHead': '<h3 class="hub-wl-day-head" res-prop="text"></h3>',
    'wlItem:day': '<div class="hub-wl-day" res-prop="text"></div>',
    'wlItem:empty': '<div class="hub-wl-empty" res-prop="text"></div>',
    'wlItem:quiet': '<div class="hub-wl-empty hub-wl-quiet" res-prop="text"></div>',
    'wlItem:contextHead': WorkLogTemplates.CONTEXT_HEAD,
    'wlItem:groupHead': WorkLogTemplates.GROUP_HEAD,
    'wlItem:handoffs': WorkLogTemplates.HANDOFFS,
    wlHandoff: WorkLogTemplates.HANDOFF,
    'wlHandoff:title': WorkLogTemplates.HANDOFFS_TITLE,
    wlGroup: WorkLogTemplates.GROUP,
    contextTag: HubWidgetTemplates.CONTEXT_TAG,
  };
}

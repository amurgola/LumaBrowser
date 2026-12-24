import ActivityText from './ActivityText.js';
import DurationText from '../../../core/llm-server/ui/js/format/DurationText.js';

export default class EntryDetailView {
  static SECTION = '<div class="al-detail-section"><div class="al-detail-label" res-prop="label"></div>'
    + '<div res-prop="value" res-style="mono ? \'al-detail-mono\' : \'\'"></div></div>';

  static CHILD = '<div class="al-detail-child">'
    + '<span class="al-entry-result" res-prop="result" res-style="resultClass"></span>'
    + '<strong res-prop="action"></strong>'
    + '<span class="al-detail-child-dur" res-display="duration" res-prop="durationText"></span>'
    + '<div class="al-detail-child-summary" res-display="summary" res-prop="summary"></div>'
    + '</div>';

  static TEMPLATES = { alDetailSection: EntryDetailView.SECTION, alDetailChild: EntryDetailView.CHILD };

  static none() {
    return EntryDetailView._state('none');
  }

  static loading() {
    return EntryDetailView._state('loading');
  }

  static error() {
    return EntryDetailView._state('error');
  }

  static entry(entry) {
    const duration = entry.durationMs != null ? DurationText.precise(entry.durationMs) : 'n/a';
    const children = entry.children || [];
    return {
      ...EntryDetailView._state('entry'),
      result: entry.result || 'info',
      resultClass: ActivityText.resultClass(entry.result),
      action: entry.action || '',
      meta: `${entry.caller} · ${new Date(entry.tsStart).toLocaleString()} · ${duration}`,
      sections: EntryDetailView._sections(entry),
      childrenLabel: `Children (${children.length})`,
      children: children.map((child, index) => EntryDetailView._child(child, index)),
      detailsText: ActivityText.details(entry.details),
    };
  }

  static _state(mode) {
    return { mode, result: '', resultClass: '', action: '', meta: '', sections: [], childrenLabel: '', children: [], detailsText: '' };
  }

  static _sections(entry) {
    const sections = [];
    if (entry.summary) sections.push({ key: 'summary', label: 'Summary', value: String(entry.summary), mono: false });
    if (entry.url) sections.push({ key: 'url', label: 'URL', value: String(entry.url), mono: true });
    if (entry.tabId != null) sections.push({ key: 'tab', label: 'Tab', value: String(entry.tabId), mono: false });
    if (entry.correlation) sections.push({ key: 'correlation', label: 'Correlation', value: String(entry.correlation), mono: true });
    return sections;
  }

  static _child(child, index) {
    const duration = child.durationMs != null;
    return {
      key: child.id != null ? child.id : `child-${index}`,
      result: child.result || 'info',
      resultClass: ActivityText.resultClass(child.result),
      action: child.action || '',
      duration,
      durationText: duration ? ` · ${DurationText.precise(child.durationMs)}` : '',
      summary: child.summary || '',
    };
  }
}

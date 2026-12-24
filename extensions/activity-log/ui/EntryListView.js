import ActivityText from './ActivityText.js';
import DurationText from '../../../core/llm-server/ui/js/format/DurationText.js';

export default class EntryListView {
  static ROW = '<div class="al-entry-row" res-style="selected ? \'al-entry-row--selected\' : \'\'" res-onclick="res.selectEntry">'
    + '<span class="al-entry-time" res-prop="time"></span>'
    + '<span class="al-entry-caller" res-prop="shortCaller" res-attr="{ title: caller }"></span>'
    + '<span class="al-entry-action" res-prop="text" res-attr="{ title: action }"></span>'
    + '<span class="al-entry-duration" res-prop="duration"></span>'
    + '<span class="al-entry-result" res-prop="result" res-style="resultClass"></span>'
    + '</div>';

  static TEMPLATES = { alEntryRow: EntryListView.ROW };

  static row(entry, selectedId) {
    return {
      key: entry.id,
      id: entry.id,
      time: new Date(entry.tsStart).toLocaleTimeString(),
      caller: entry.caller || '',
      shortCaller: ActivityText.shortCaller(entry.caller),
      action: entry.action || '',
      text: entry.summary || entry.action || '',
      duration: entry.durationMs != null ? DurationText.precise(entry.durationMs) : '',
      result: entry.result || 'info',
      resultClass: ActivityText.resultClass(entry.result),
      selected: entry.id === selectedId,
    };
  }
}

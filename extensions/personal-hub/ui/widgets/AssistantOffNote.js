import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import HubSettingsPanel from './HubSettingsPanel.js';

export default class AssistantOffNote {
  static ACTION = 'Assistant settings';

  static TEMPLATE = `<div class="hub-off" role="status">${AssistantOffNote._inner('res-prop')}</div>`;

  static element(text, openSettings) {
    const note = document.createElement('div');
    note.className = 'hub-off';
    note.setAttribute('role', 'status');
    new ResonantView({
      markup: AssistantOffNote._inner('res'),
      state: { offText: text },
      handlers: { openAssistantSettings: () => openSettings() },
    }).mount(note).flush();
    return note;
  }

  static _inner(binding) {
    return `<p class="hub-off-text" ${binding}="offText"></p>`
      + `<button type="button" class="hub-btn hub-off-open" res-onclick="res.openAssistantSettings">${AssistantOffNote.ACTION}</button>`;
  }

  static opener(host, doc) {
    return () => HubSettingsPanel.open(host, HubSettingsPanel.ASSISTANT_PANE, doc);
  }
}

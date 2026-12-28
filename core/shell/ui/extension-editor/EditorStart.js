import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import StartText from '../../../llm-server/ui/js/code/start/StartText.js';

export default class EditorStart {
  constructor(host, onNewFile) {
    this._view = new ResonantView({
      state: { shown: false, title: '', text: '' },
      handlers: { newFile: () => onNewFile() },
    }).mount(host);
  }

  show(hasFiles) {
    this._view.set({ shown: true, ...StartText.for(hasFiles) }).flush();
  }

  hide() {
    this._view.set({ shown: false }).flush();
  }

  get shown() {
    return this._view.state.shown;
  }
}

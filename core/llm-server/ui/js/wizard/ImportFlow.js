import ImportSetup from '../setup/ImportSetup.js';
import WizardPanes from './WizardPanes.js';

export default class ImportFlow {
  constructor(wizard) {
    this._wizard = wizard;
  }

  async run(found, rec) {
    const w = this._wizard;
    w.state.busy = true;
    w.setCloseDisabled(true);
    w.showPane(WizardPanes.progress());
    const hooks = WizardPanes.progressHooks(() => w.livePane('progress'));
    const result = await ImportSetup.run(w.api(), {
      found,
      runtimeId: rec && rec.runtimeId,
      contextSize: rec && rec.contextSize,
      kvCacheType: rec && rec.kvCacheType,
      onPhase: hooks.onPhase,
      onBar: (_fraction, sub) => { if (sub != null) hooks.onSub(sub); },
      onSub: hooks.onSub,
    });
    w.state.busy = false;
    w.setCloseDisabled(false);
    if (!result.ok) { this._failed(result.message); return; }
    await this._done(found);
  }

  _failed(message) {
    const w = this._wizard;
    w.showPane(WizardPanes.error('importError', {
      message: message || 'Could not use that model.',
      actions: [WizardPanes.action('back', 'Back', () => w.render(), { tone: 'primary', block: true })],
    }));
  }

  async _done(found) {
    const w = this._wizard;
    try { await w.api().setUiMode('chat'); } catch (_) {}
    w.state.llmDone = true;
    w.showPane(WizardPanes.done('importDone', {
      title: 'Local AI is ready',
      text: `${found.name} is set up and running. No download needed.`,
      actions: [WizardPanes.action('chat', 'Start chatting', () => w.goChat(), { tone: 'primary', block: true })],
    }));
  }
}

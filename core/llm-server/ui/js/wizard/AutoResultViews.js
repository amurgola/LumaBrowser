import Clipboard from '../dom/Clipboard.js';
import WizardPanes from './WizardPanes.js';

export default class AutoResultViews {
  static COPIED_MS = 1500;

  static progress(w) {
    const live = () => w.livePane('progress');
    w.showPane(WizardPanes.progress({
      actions: [
        WizardPanes.action('pause', 'Pause', () => {
          WizardPanes.busyAction(live(), 'pause', 'Pausing…');
          try { w.api().pauseModelDownload(); } catch (_) {}
        }, { cls: 'wz-pause' }),
        WizardPanes.action('cancel', 'Cancel', () => AutoResultViews._cancel(w, live()), { cls: 'wz-cancel' }),
      ],
    }));
  }

  static _cancel(w, pane) {
    w.state.auto.canceled = true;
    try { w.api().cancelModelDownload(); } catch (_) {}
    try { if (w.imageApi()) w.imageApi().cancelModelDownload(); } catch (_) {}
    WizardPanes.busyAction(pane, 'cancel', 'Canceling…');
    WizardPanes.busyAction(pane, 'pause', 'Pause');
  }

  static done(w) {
    w.showPane(AutoResultViews.donePane(w.state.auto, {
      actions: [WizardPanes.action('chat', 'Start chatting', () => w.goChat(), { tone: 'primary', block: true })],
    }));
  }

  static donePane(A, { lines = [], actions = [] } = {}) {
    const legs = [
      AutoResultViews.legLine(A.plan && A.plan.image, A.imageDone, A.imageError, 'Image generation is ready too.', 'Image', 'images any time from the Image section.'),
      AutoResultViews.legLine(A.plan && A.plan.music, A.musicDone, A.musicError, 'Music generation is ready too. Ask for a song in chat.', 'Music', 'music any time from the Music section.'),
    ].filter(Boolean);
    return WizardPanes.done('autoDone', {
      title: 'Local AI is ready',
      text: `${A.modelName || 'Your local model'} is downloaded and running.`,
      lines: [...legs, ...lines],
      actions,
    });
  }

  static legLine(planned, done, error, doneText, name, retryText) {
    if (!planned) return null;
    if (done) return { text: doneText, tone: '' };
    return { text: `${name} setup did not finish (${error || 'unknown error'}). Chat works; retry ${retryText}`, tone: 'warn' };
  }

  static error(w) {
    const A = w.state.auto;
    const sys = A.sysdeps;
    w.showPane(WizardPanes.error('autoError', {
      message: A.error || 'Automatic setup failed.',
      sysdeps: sys,
      onCopy: (pane) => AutoResultViews.copy(pane),
      actions: [
        WizardPanes.action('retry', sys ? 'Check again' : 'Try again', () => AutoResultViews._retry(w, sys), { tone: 'primary', block: true }),
        WizardPanes.action('guided', 'Use guided setup instead', () => w.startGuided(), { tone: 'link' }),
      ],
    }));
  }

  static _retry(w, sys) {
    const A = w.state.auto;
    A.error = null;
    A.canceled = false;
    if (sys) { A.sysdeps = null; w.autoFlow.run(); return; }
    A.view = A.plan ? 'plan' : 'question';
    w.render();
  }

  static async copy(pane) {
    if (!(await Clipboard.copyText(pane.aptLine))) return;
    pane.copyLabel = 'Copied';
    setTimeout(() => { pane.copyLabel = 'Copy'; }, AutoResultViews.COPIED_MS);
  }
}

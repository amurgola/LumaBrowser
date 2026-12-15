import TriggerSourceRows from './TriggerSourceRows.js';

const button = TriggerSourceRows.button;

export default class TriggerCardButtons {
  static DEFAULT_SAMPLE = '{ "text": "hello world" }';

  static state(t, state) {
    const disabled = !!(state.busy || state.running);
    const buttons = [...TriggerCardButtons._lifecycle(t, disabled), TriggerCardButtons._sampleButton(t, disabled)];
    if (t.runCount > 0 || t.status === 'armed') buttons.push(button('runs', 'LIST', 'View runs'));
    const open = !!state.composerOpen;
    return {
      buttons,
      composerOpen: open,
      composerHint: open ? TriggerCardButtons._hint(t) : '',
      composerButtons: open ? [button('cancel', '', 'Cancel'), button('send', 'SEND', 'Send', { primary: true, disabled })] : [],
    };
  }

  static _lifecycle(t, disabled) {
    const out = [];
    if (t.status === 'needs_test' || t.status === 'tested') {
      out.push(button('test', 'PLAY', t.status === 'tested' ? 'Test again' : 'Test now', { primary: true, disabled }));
    }
    if (t.status === 'tested') out.push(button('arm', 'BOLT', 'Arm', { primary: true, disabled }));
    if (t.status === 'auto_paused') {
      out.push(button('arm', 'PLAY', 'Resume', { primary: true, disabled }));
      out.push(button('test', 'PLAY', 'Test again', { disabled }));
    }
    if (t.status === 'armed') out.push(button('pause', 'PAUSE', 'Pause', { disabled }));
    return out;
  }

  static _sampleButton(t, disabled) {
    const awaiting = t.status === 'awaiting_sample';
    const armed = t.status === 'armed';
    if (t.kind === 'file') {
      return button('pickfile', 'SEND', awaiting ? 'Use a file…' : (armed ? 'Run with a file…' : 'Replace sample…'), { disabled });
    }
    if (t.kind === 'page') {
      return button('latest', 'SEND', awaiting ? 'Use latest check' : (armed ? 'Run with latest check' : 'Replace sample'), { disabled });
    }
    return button('compose', 'SEND', awaiting ? 'Send a sample' : (armed ? 'Send a test event' : 'Replace sample'), { disabled });
  }

  static _hint(t) {
    if (t.status === 'awaiting_sample') return 'Stored as the sample, not run.';
    return t.status === 'armed' ? 'Runs now as a manual event (does not count as a fire).' : 'Runs a test with this payload.';
  }
}

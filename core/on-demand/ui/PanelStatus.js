export default class PanelStatus {
  static ELLIPSIS = String.fromCharCode(0x2026);

  static voice(view) {
    const voiceState = view.voiceState;
    const usable = !!(view.state && view.state.stt) && view.hasVoice;
    const busy = view.streaming || ['transcribing', 'waiting', 'speaking'].includes(voiceState);
    return {
      micState: usable ? voiceState : 'unavailable',
      micTitle: PanelStatus._micTitle(usable, voiceState),
      liveClass: [voiceState === 'listening' || voiceState === 'capturing' ? 'on' : '', busy ? 'busy' : ''].filter(Boolean).join(' '),
      speakPressed: view.speak ? 'true' : 'false',
      speakShown: !!(view.state && view.state.tts),
    };
  }

  static hintFor(view) {
    const s = view.state;
    if (!s.hasModel) return { text: 'No language model is set up yet. Open the LLM tab to configure one.', warn: true };
    if (view.streaming) return { text: 'Working on it. Speak or type to interrupt.' };
    if (!s.stt) return { text: 'Voice needs the speech model: LLM tab, Setup, Voice. Typing works now.' };
    return { text: PanelStatus._voiceHint(view.voiceState) };
  }

  static _voiceHint(st) {
    const e = PanelStatus.ELLIPSIS;
    switch (st) {
      case 'listening': return 'Listening. Try "click the news button" or "what is this page about?"';
      case 'capturing': return 'Hearing you' + e;
      case 'transcribing': return 'Transcribing' + e;
      case 'speaking': return 'Speaking. Talk over me to interrupt.';
      case 'starting': return 'Opening the microphone' + e;
      default: return 'Press the mic to talk, or type below.';
    }
  }

  static _micTitle(usable, st) {
    if (!usable) return 'Voice needs the speech model (set it up in the LLM tab)';
    return st === 'off' ? 'Start listening' : 'Stop listening';
  }
}

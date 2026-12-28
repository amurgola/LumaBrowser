export default class WakeWordStatus {
  static OFF = 'Say "Hey Luma" and ask out loud, from anywhere near this computer. Luma answers in speech and keeps listening for your reply until you say you are done.';
  static LISTENING = 'Listening for "Hey Luma" on this computer\'s microphone. Say "Luma, stop" or "okay, we\'re good" to end a conversation.';
  static VOICE_SETUP = 'set up voice in the LLM tab (Setup, Voice).';

  static textFor(state) {
    if (!state || !state.enabled) return WakeWordStatus.OFF;
    if (state.installing) return `Downloading the wake word model: ${state.installing.percent}%`;
    if (state.error) return `The wake word could not start: ${state.error}`;
    return WakeWordStatus._missing(state) || WakeWordStatus.LISTENING;
  }

  static _missing(state) {
    if (!state.engine || !state.stt) return `Needs speech recognition first: ${WakeWordStatus.VOICE_SETUP}`;
    if (!state.tts) return `Needs a voice to answer with: ${WakeWordStatus.VOICE_SETUP}`;
    if (!state.llm) return 'Needs a language model: set one up in the LLM tab.';
    if (!state.model) return 'The wake word model is not downloaded. Switch this off and on to fetch it.';
    return null;
  }
}

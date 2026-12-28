class WakeInterruptionJudge {
  static TIMEOUT_MS = 8000;
  static MAX_CHARS = 600;
  static SYSTEM = [
    'You decide whether words heard by a voice assistant\'s microphone, while the assistant was speaking its answer, are the user talking to the assistant.',
    'The microphone also hears the assistant\'s own voice from the speakers, other people in the room, games, videos and music.',
    'Answer YES only when the words are the user interrupting, correcting, answering or giving the assistant a new request.',
    'Answer NO when they are an echo of the assistant\'s answer, background speech that has nothing to do with the conversation, or too unclear to act on. When unsure, answer NO.',
    'Reply with one word: YES or NO.',
  ].join('\n');

  constructor({ getRouter, helperRef = () => null, fallbackRef = () => null }) {
    this._getRouter = getRouter;
    this._helperRef = helperRef;
    this._fallbackRef = fallbackRef;
  }

  async isForAssistant({ heard, reply = '', request = '' } = {}) {
    const router = this._getRouter();
    const modelRef = WakeInterruptionJudge._safe(this._helperRef) || WakeInterruptionJudge._safe(this._fallbackRef);
    if (!router || typeof router.complete !== 'function' || !modelRef || !String(heard || '').trim()) return false;
    try {
      const result = await router.complete({
        messages: [{ role: 'system', content: WakeInterruptionJudge.SYSTEM }, { role: 'user', content: WakeInterruptionJudge.question({ heard, reply, request }) }],
        modelRef,
        temperature: 0,
        noThink: true,
        maxTokens: 8,
        timeoutMs: WakeInterruptionJudge.TIMEOUT_MS,
        trace: 'wake-interruption',
      });
      return /^\W*yes\b/i.test(WakeInterruptionJudge.textOf(result));
    } catch (_) {
      return false;
    }
  }

  static question({ heard, reply, request }) {
    const clip = (text) => String(text || '').replace(/\s+/g, ' ').trim().slice(-WakeInterruptionJudge.MAX_CHARS);
    return [
      `The user had asked: "${clip(request)}"`,
      `The assistant was saying: "${clip(reply)}"`,
      `Heard over it: "${clip(heard)}"`,
      'Is that the user talking to the assistant? YES or NO.',
    ].join('\n');
  }

  static textOf(result) {
    if (!result || result.error) return '';
    if (typeof result.content === 'string') return result.content;
    if (typeof result.text === 'string') return result.text;
    const choice = result.response && result.response.choices && result.response.choices[0];
    return (choice && choice.message && choice.message.content) || '';
  }

  static _safe(fn) {
    try {
      return fn() || null;
    } catch (_) {
      return null;
    }
  }
}

module.exports = WakeInterruptionJudge;

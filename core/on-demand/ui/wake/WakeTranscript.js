export default class WakeTranscript {
  static WAKE_PHRASE = /\b(?:hey|hi|hay|okay|ok)[\s,]+l(?:u|oo)m\w{0,3}\b[\s,.!?:;]*/i;
  static WAKE_WITHIN = 48;
  static WAKE_NAME = /^[\s,.!?]*l(?:u|oo)mah?\b[\s,.!?:;]*/i;

  static LEAD = /^(?:(?:ok|okay|alright|all right|hey|luma|well|cool|great|perfect|nice|no)\s+)+/;
  static TRAIL = /(?:\s+(?:luma|thanks|thank you|then|now|please))+$/;

  static STOPS = new Set([
    'stop', 'stop it', 'stop talking', 'be quiet', 'quiet', 'cancel', 'never mind', 'nevermind', 'forget it',
    'were good', 'we are good', 'im good', 'i am good', 'all good', 'thats all', 'that is all', 'thats it', 'that is it',
    'that will be all', 'thatll be all', 'thanks', 'thank you', 'no thanks', 'no thank you', 'ok', 'okay', 'got it',
    'goodbye', 'bye', 'done', 'were done', 'we are done', 'im done', 'i am done', 'nothing', 'nothing else',
  ]);

  static ECHO_SHARE = 0.6;
  static CUTS = /\b(?:stop|quiet|cancel|never ?mind|forget it)\b/;

  static echoes(heard, reply) {
    const said = WakeTranscript._plain(heard).split(' ').filter(Boolean);
    if (!said.length) return true;
    const spoken = new Set(WakeTranscript._plain(reply).split(' '));
    return said.filter((word) => spoken.has(word)).length / said.length >= WakeTranscript.ECHO_SHARE;
  }

  static cutsOff(text) {
    return WakeTranscript.isStop(text) && WakeTranscript.CUTS.test(WakeTranscript._plain(text));
  }

  static wordCount(text) {
    return WakeTranscript._plain(text).split(' ').filter(Boolean).length;
  }

  static opensWithPhrase(text) {
    const phrase = WakeTranscript.WAKE_PHRASE.exec(String(text || ''));
    return !!phrase && phrase.index <= WakeTranscript.WAKE_WITHIN;
  }

  static command(text) {
    const said = String(text || '').trim();
    const phrase = WakeTranscript.WAKE_PHRASE.exec(said);
    if (phrase && phrase.index <= WakeTranscript.WAKE_WITHIN) return said.slice(phrase.index + phrase[0].length).trim();
    return said.replace(WakeTranscript.WAKE_NAME, '').trim();
  }

  static isStop(text) {
    const said = WakeTranscript._plain(text);
    if (!said) return false;
    if (WakeTranscript.STOPS.has(said)) return true;
    return WakeTranscript.STOPS.has(said.replace(WakeTranscript.LEAD, '').replace(WakeTranscript.TRAIL, ''));
  }

  static _plain(text) {
    return String(text || '').toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
}

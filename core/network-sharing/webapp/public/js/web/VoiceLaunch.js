export default class VoiceLaunch {
  static PARAM = 'voice';
  static START_EVENT = 'luma-start-voice';
  static STOP_EVENT = 'luma-stop-voice';

  static take(win) {
    const location = win && win.location;
    if (!location || !location.href) return false;
    const url = new URL(location.href);
    if (!url.searchParams.has(VoiceLaunch.PARAM)) return false;
    url.searchParams.delete(VoiceLaunch.PARAM);
    const history = win.history;
    if (history && typeof history.replaceState === 'function') history.replaceState(null, '', url.pathname + url.search + url.hash);
    return true;
  }

  static install(win, chatMode, requested) {
    win.addEventListener(VoiceLaunch.START_EVENT, () => { VoiceLaunch.start(chatMode); });
    win.addEventListener(VoiceLaunch.STOP_EVENT, () => { try { chatMode.stopVoiceConversation(); } catch (_) {} });
    return requested ? VoiceLaunch.start(chatMode) : Promise.resolve(false);
  }

  static async start(chatMode) {
    try {
      return (await chatMode.startVoiceConversation()) === true;
    } catch (_) {
      return false;
    }
  }
}

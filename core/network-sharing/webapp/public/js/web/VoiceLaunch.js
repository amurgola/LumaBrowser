export default class VoiceLaunch {
  static PARAM = 'voice';
  static START_EVENT = 'luma-start-voice';
  static STOP_EVENT = 'luma-stop-voice';
  static STAGE_EVENT = 'luma-voice-stage';
  static BACK_HANDLER = 'LumaHandleBack';
  static NATIVE_STAGE_BRIDGE = 'LumaAndroidVoice';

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
    VoiceLaunch._answerBack(win, chatMode);
    return requested ? VoiceLaunch.start(chatMode) : Promise.resolve(false);
  }

  static _answerBack(win, chatMode) {
    let staged = false;
    win.addEventListener(VoiceLaunch.STAGE_EVENT, (e) => {
      staged = !!(e && e.detail && e.detail.open);
      VoiceLaunch._tellApp(win, staged);
    });
    const earlier = win[VoiceLaunch.BACK_HANDLER];
    win[VoiceLaunch.BACK_HANDLER] = () => {
      if (!staged) return typeof earlier === 'function' ? earlier() : false;
      try { chatMode.stopVoiceConversation(); } catch (_) {}
      return true;
    };
  }

  static _tellApp(win, open) {
    const bridge = win[VoiceLaunch.NATIVE_STAGE_BRIDGE];
    try {
      if (bridge && typeof bridge.stage === 'function') bridge.stage(open);
    } catch (_) {}
  }

  static async start(chatMode) {
    try {
      return (await chatMode.startVoiceConversation()) === true;
    } catch (_) {
      return false;
    }
  }
}

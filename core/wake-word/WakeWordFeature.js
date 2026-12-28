const { app, BrowserWindow, nativeImage } = require('electron');
const StartupSettings = require('../shell/settings/StartupSettings');
const WakeConversations = require('./WakeConversations');
const WakeInterruptionJudge = require('./WakeInterruptionJudge');
const WakeMode = require('./WakeMode');
const WakeScreenContext = require('./WakeScreenContext');
const WakeScreenTool = require('./WakeScreenTool');
const WakeWordIpc = require('./WakeWordIpc');
const WakeWordService = require('./WakeWordService');

class WakeWordFeature {
  static PICTURE_MAX_SIDE = 1568;
  static PICTURE_QUALITY = 82;

  static build({ mainWindow, overlay, db, voice, getRouter, log = null }) {
    const screen = WakeWordFeature._screen(overlay);
    new WakeMode({
      screen,
      screenTool: new WakeScreenTool({ encode: (png) => WakeWordFeature._picture(png) }),
      canCapture: () => WakeScreenContext.canCapture(),
      canSee: (modelRef) => WakeWordFeature._canSee(getRouter, modelRef),
    }).register();
    const conversations = new WakeConversations({ getRouter, log });
    const judge = new WakeInterruptionJudge({ getRouter, helperRef: () => WakeWordFeature._helperRef(), fallbackRef: () => conversations.currentModelRef() });
    const service = new WakeWordService({ db, voice, conversations, judge, startup: StartupSettings.forApp({ db, app }), log });
    WakeWordIpc.register({ service, overlay, mainWindow });
    return service;
  }

  static _helperRef() {
    const llm = global.__lumaLlmServerService;
    return llm && llm.helperModel && typeof llm.helperModel.readyRef === 'function' ? llm.helperModel.readyRef() : null;
  }

  static _canSee(getRouter, modelRef) {
    const router = getRouter();
    return !!(router && typeof router.modelVisionActive === 'function' && router.modelVisionActive(modelRef));
  }

  static _picture(png) {
    const image = nativeImage.createFromBuffer(png);
    const { width, height } = image.getSize();
    const scale = Math.min(1, WakeWordFeature.PICTURE_MAX_SIDE / Math.max(width, height, 1));
    const sized = scale < 1 ? image.resize({ width: Math.round(width * scale), height: Math.round(height * scale), quality: 'good' }) : image;
    return { base64: sized.toJPEG(WakeWordFeature.PICTURE_QUALITY).toString('base64'), mimeType: 'image/jpeg' };
  }

  static _screen(overlay) {
    return new WakeScreenContext({
      lumaInFront: () => BrowserWindow.getFocusedWindow() !== null,
      activeTab: () => {
        const tab = overlay.state().tab;
        return tab ? { title: tab.title, url: tab.url } : null;
      },
    });
  }
}

module.exports = WakeWordFeature;

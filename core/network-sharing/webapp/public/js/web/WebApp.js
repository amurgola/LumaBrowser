import LumaApi from '../transport/LumaApi.js';
import LumaStore from '../store/LumaStore.js';
import LlmApiShim from '../shim/LlmApiShim.js';
import PairingGate from './PairingGate.js';
import MobileModelInfo from './MobileModelInfo.js';
import MobileDrawer from './MobileDrawer.js';
import ServiceWorkerRegistrar from './ServiceWorkerRegistrar.js';
import ConversationDeepLink from './ConversationDeepLink.js';
import VoiceLaunch from './VoiceLaunch.js';
import ChatMode from '../../../../../llm-server/ui/js/chat/ChatMode.js';
import LumaChatExt from '../../../../../llm-server/ui/js/chat-ext/LumaChatExt.js';
import VoiceController from '../../../../../llm-server/ui/js/voice/VoiceController.js';
import ResonantRuntime from '../../../../../llm-server/ui/js/resonant/ResonantRuntime.js';
import ResonantTemplates from '../../../../../llm-server/ui/js/resonant/ResonantTemplates.js';
import SelectMenu from '../../../../../llm-server/ui/js/select/SelectMenu.js';

export default class WebApp {
  static build(win = window, parts = {}) {
    const api = parts.api || new LumaApi({ win });
    const store = parts.store || LumaStore.open(win.indexedDB);
    const chatApi = parts.chatApi || LlmApiShim.build({ api, store, win });
    const chatExt = LumaChatExt.install(win);
    ResonantTemplates.registerAll(ResonantRuntime.shared());
    SelectMenu.install(win.document);
    const modelInfo = new MobileModelInfo({ api, win });
    const chatMode = parts.chatMode || new ChatMode({ chatExt, voiceFactory: VoiceController, modelInfo });
    WebApp._publish(win, { api, chatApi, chatMode });
    const drawer = new MobileDrawer({ chatApi, chatMode, win });
    const gate = new PairingGate({ api, chatApi, chatMode, doc: win.document, win, onMounted: (root) => drawer.attach(root) });
    return { api, store, chatApi, chatExt, chatMode, drawer, gate };
  }

  static async boot(win = window, parts = {}) {
    const linkedConversation = ConversationDeepLink.take(win);
    const voiceRequested = VoiceLaunch.take(win);
    const app = WebApp.build(win, parts);
    ServiceWorkerRegistrar.register(win);
    app.drawer.prepare();
    await app.gate.start();
    await app.gate.whenMounted();
    await ConversationDeepLink.open(app.chatMode, linkedConversation);
    await VoiceLaunch.install(win, app.chatMode, voiceRequested);
    return app;
  }

  static _publish(win, { api, chatApi, chatMode }) {
    win.LumaAPI = api;
    win.llmDiagAPI = chatApi;
    win.LumaChatMode = chatMode;
  }
}

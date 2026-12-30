import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SearchEngineChoice from '../omnibox/SearchEngineChoice.js';
import ThemeToggle from '../theme/ThemeToggle.js';
import SearchEngineList from './SearchEngineList.js';
import WakeWordStatus from './WakeWordStatus.js';

export default class BrowserDataSettings {
  static ENGINE_KEY = 'bd.searchEngine';

  static LOGIN_LAUNCH_EVENT = 'settings:login-launch-changed';

  static ENGINES_CHANGED = 'settings:search-engines-changed';

  static LEGACY_BAR_KEY = 'bd.showBookmarksBar';

  constructor({ tabActions, engine, addressBar, bookmarksBar, feedback }) {
    this._tabActions = tabActions;
    this._engine = engine;
    this._addressBar = addressBar;
    this._bookmarksBar = bookmarksBar;
    this._feedback = feedback;
    this._engineList = new SearchEngineList();
    this._browsing = new ResonantView({
      state: { newTabMode: 'newtab', startPage: '', engine: SearchEngineChoice.DEFAULT, engines: BrowserDataSettings.engineOptions(engine.engines), showBookmarksBar: true, recentTabs: false, darkMode: true },
      handlers: {
        saveNewTabMode: () => this._saveNewTabMode(),
        saveStartPage: () => this._saveStartPage(),
        saveEngine: () => this._saveEngine(),
        saveBookmarksBar: this._toggleHandler(() => this._browsing, 'showBookmarksBar', (show) => {
          this._bookmarksBar.applyVisibility(show);
          return window.ipcBridge.invoke('core.settings.setShowBookmarksBar', show);
        }),
        saveRecentTabs: this._toggleHandler(() => this._browsing, 'recentTabs', (on) => window.ipcBridge.invoke('core.settings.setRecentTabSwitching', on)),
        saveDarkMode: (_item, event) => this._saveDarkMode(event.target),
      },
    });
    this._lumaLive = new ResonantView({
      state: { onDemand: true, autoListen: true, wakeWord: false, wakeAlwaysOn: false, wakeHelp: WakeWordStatus.OFF },
      handlers: {
        saveWakeWord: this._toggleHandler(() => this._lumaLive, 'wakeWord', (on) => this._saveWakeWord('wake-word:set-enabled', on)),
        saveWakeAlwaysOn: this._toggleHandler(() => this._lumaLive, 'wakeAlwaysOn', (on) => this._saveWakeWord('wake-word:set-always-on', on)),
        saveOnDemand: this._toggleHandler(() => this._lumaLive, 'onDemand', (on) => window.ipcBridge.invoke('on-demand:set-enabled', on)),
        saveAutoListen: this._toggleHandler(() => this._lumaLive, 'autoListen', (on) => window.ipcBridge.invoke('on-demand:set-auto-listen', on)),
      },
    });
  }

  static engineOptions(engines) {
    return engines.map((engine) => ({ value: engine.id, label: engine.name }));
  }

  async load() {
    this._mount(this._browsing, 'gsBrowsingPrefs');
    this._mount(this._lumaLive, 'gsLumaLivePrefs');
    this._engineList.mount();
    await this._loadStartPage();
    await this._loadSearchEngine();
    this._followSearchEngines();
    await this._loadOnDemand();
    await this._loadWakeWord();
    await this._loadBookmarksBar();
    await this._loadRecentTabs();
    await this._loadDarkMode();
  }

  _mount(view, hostId) {
    const host = document.getElementById(hostId);
    if (host) view.mount(host);
  }

  async _loadStartPage() {
    const api = window.browserSettingsAPI;
    if (!this._browsing.isMounted || !api) return;
    try {
      this._browsing.state.startPage = await api.getStartPage();
    } catch (_) {}
    await this._loadNewTabMode();
  }

  _saveStartPage() {
    if (!window.browserSettingsAPI) return;
    window.browserSettingsAPI.setStartPage(String(this._browsing.state.startPage || '').trim()).then((saved) => {
      this._browsing.state.startPage = saved;
      this._syncNewTabUrl();
    }).catch(() => {});
  }

  async _loadNewTabMode() {
    const bridge = window.ipcBridge;
    if (!bridge) return;
    try { this._browsing.state.newTabMode = (await bridge.invoke('core.newtab.getMode')) || 'newtab'; } catch (_) {}
    await this._syncNewTabUrl();
  }

  async _saveNewTabMode() {
    try { await window.ipcBridge.invoke('core.newtab.setMode', this._browsing.state.newTabMode); } catch (_) {}
    this._syncNewTabUrl();
  }

  async _syncNewTabUrl() {
    try {
      const url = window.ipcBridge && await window.ipcBridge.invoke('core.newtab.url');
      if (url) this._tabActions.startPageUrl = url;
    } catch (_) {}
  }

  async _loadSearchEngine() {
    const api = window.browserSettingsAPI;
    let engines = this._engine.engines;
    let stored = null;
    try { [engines, stored] = await Promise.all([api.listSearchEngines(), api.getSearchEngine()]); } catch (_) {}
    this._engine.use(engines, stored || localStorage.getItem(BrowserDataSettings.ENGINE_KEY));
    if (this._browsing.isMounted) this._browsing.set({ engines: BrowserDataSettings.engineOptions(engines), engine: this._engine.id });
    this._engineList.show(engines);
    this._addressBar.setPlaceholder(this._engine.placeholder());
  }

  _followSearchEngines() {
    if (window.ipcBridge) window.ipcBridge.on(BrowserDataSettings.ENGINES_CHANGED, () => this._loadSearchEngine());
  }

  _saveEngine() {
    const api = window.browserSettingsAPI;
    const chosen = this._browsing.state.engine;
    const engine = this._engine.isKnown(chosen) ? chosen : SearchEngineChoice.DEFAULT;
    this._engine.select(engine);
    localStorage.setItem(BrowserDataSettings.ENGINE_KEY, engine);
    if (api && typeof api.setSearchEngine === 'function') api.setSearchEngine(engine).catch(() => {});
    this._addressBar.setPlaceholder(this._engine.placeholder());
  }

  async _loadOnDemand() {
    if (!this._lumaLive.isMounted) return;
    const state = this._lumaLive.state;
    try { state.onDemand = (await window.ipcBridge.invoke('on-demand:get-enabled')) !== false; } catch (_) { state.onDemand = true; }
    try { state.autoListen = (await window.ipcBridge.invoke('on-demand:get-auto-listen')) !== false; } catch (_) { state.autoListen = true; }
  }

  async _loadWakeWord() {
    if (!this._lumaLive.isMounted) return;
    window.ipcBridge.on('wake-word:state', (state) => this._showWakeWord(state));
    try { this._showWakeWord(await window.ipcBridge.invoke('wake-word:get-state')); } catch (_) {}
  }

  async _saveWakeWord(channel, on) {
    this._showWakeWord(await window.ipcBridge.invoke(channel, on));
    document.dispatchEvent(new CustomEvent(BrowserDataSettings.LOGIN_LAUNCH_EVENT));
  }

  _showWakeWord(state) {
    this._lumaLive.set({ wakeWord: !!(state && state.enabled), wakeAlwaysOn: !!(state && state.alwaysOn), wakeHelp: WakeWordStatus.textFor(state) });
  }

  async _loadBookmarksBar() {
    const show = await BrowserDataSettings.bookmarksBarPreference();
    if (this._browsing.isMounted) this._browsing.state.showBookmarksBar = show;
    this._bookmarksBar.applyVisibility(show);
  }

  async _loadRecentTabs() {
    if (!this._browsing.isMounted) return;
    try { this._browsing.state.recentTabs = !!(await window.ipcBridge.invoke('core.settings.getRecentTabSwitching')); } catch (_) {}
  }

  _toggleHandler(view, name, write) {
    return async (_item, event) => {
      try {
        await write(view().state[name]);
        this._feedback.markSaved(event.target, true);
      } catch (e) {
        this._feedback.markSaved(event.target, false, e.message);
      }
    };
  }

  static async bookmarksBarPreference() {
    try {
      const stored = await window.ipcBridge.invoke('core.settings.getShowBookmarksBar');
      if (stored != null) return !!stored;
      const legacy = localStorage.getItem(BrowserDataSettings.LEGACY_BAR_KEY);
      if (legacy == null) return true;
      const show = legacy === 'true';
      await window.ipcBridge.invoke('core.settings.setShowBookmarksBar', show);
      localStorage.removeItem(BrowserDataSettings.LEGACY_BAR_KEY);
      return show;
    } catch (_) {
      const legacy = localStorage.getItem(BrowserDataSettings.LEGACY_BAR_KEY);
      return legacy == null ? true : legacy === 'true';
    }
  }

  async _loadDarkMode() {
    const api = window.browserSettingsAPI;
    if (!this._browsing.isMounted || !api || !api.getDarkMode) return;
    try { this._browsing.state.darkMode = await api.getDarkMode(); } catch (_) {}
    this._followTheme();
  }

  _followTheme() {
    if (typeof window.matchMedia !== 'function') return;
    window.matchMedia(ThemeToggle.LIGHT_QUERY).addEventListener('change', (event) => { this._browsing.state.darkMode = !event.matches; });
  }

  _saveDarkMode(control) {
    const api = window.browserSettingsAPI;
    if (!api || !api.setDarkMode) return;
    api.setDarkMode(this._browsing.state.darkMode)
      .then((saved) => { this._browsing.state.darkMode = saved; this._feedback.markSaved(control, true); })
      .catch((e) => this._feedback.markSaved(control, false, e.message));
  }
}

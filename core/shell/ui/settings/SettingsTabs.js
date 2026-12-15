import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';

export default class SettingsTabs {
  static PANE_IDS = {
    extensions: 'extSubpaneExtensions',
    inactiveExtensions: 'extSubpaneInactive',
    browseExtensions: 'extSubpaneBrowse',
    chromeExtensions: 'extSubpaneChrome',
    about: 'aboutSubpaneAbout',
    license: 'aboutSubpaneLicense',
  };

  static STATIC_TABS = ['general', 'privacy', 'passwords', 'aiproviders', 'integrations', 'apimcp', 'sharing'];

  static EXTENSION_SUBTABS = [
    ['extensions', 'Extensions', 'extensionsSettingsBody'],
    ['inactiveExtensions', 'Inactive', 'inactiveExtensionsSettingsBody'],
    ['browseExtensions', 'Browse Extensions', 'browseExtensionsSettingsBody'],
    ['chromeExtensions', 'Chrome Extensions', 'chromeExtensionsSettingsBody'],
  ];

  static ABOUT_SUBTABS = ['about', 'license'];

  static SUBTAB_VARIABLE = { extensions: 'subtab', about: 'aboutSubtab' };

  static NAV_TAB = '<button class="settings-tab" res-attr="{ \'data-tab\': id, \'data-extension-tab\': extension ? \'1\' : null }" '
    + 'res-style="currentTab === id ? \'active\' : \'\'" res-onclick="res.pickTab" res-prop="label"></button>';

  static NAV_GAP = '<div class="settings-nav-gap" aria-hidden="true"></div>';

  static SECTION = '<div class="settings-section" res-scope res-attr="{ id: sectionId }" '
    + 'res-style="currentTab === name ? \'active\' : \'\'"></div>';

  static TEMPLATES = {
    settingsNavTab: SettingsTabs.NAV_TAB,
    'settingsNavTab:gap': SettingsTabs.NAV_GAP,
    settingsSection: SettingsTabs.SECTION,
  };

  static EXTENSIONS_MARKUP = '<div class="settings-subtabs">'
    + SettingsTabs.EXTENSION_SUBTABS.map(([id, label]) => SettingsTabs._subtabButton('extensions', id, label)).join('')
    + '<span class="settings-subtabs-end" id="extAddMenuHost" res-scope></span></div>'
    + SettingsTabs.EXTENSION_SUBTABS.map(([id, , bodyId]) => `<div class="settings-subpane" id="${SettingsTabs.PANE_IDS[id]}" `
      + `res-style="subtab === '${id}' ? 'active' : ''"><div id="${bodyId}" res-scope>`
      + (id === 'extensions' ? '<div class="ext-list-host"></div><div class="ext-config-host"></div>' : '')
      + '</div></div>').join('');

  constructor({ onTab, onSubtab }) {
    this._onTab = onTab;
    this._onSubtab = onSubtab;
    this._frame = null;
    this._extensionsView = null;
    this._activeSubtab = { extensions: 'extensions', about: 'about' };
  }

  init() {
    const content = document.querySelector('.settings-content');
    if (!content || !content.querySelector('.settings-tabs') || !document.getElementById('extensionsSettings')) return null;
    this._frame = this._mountFrame(content);
    const panes = this._mountExtensionsSection();
    panes.license = document.getElementById('aboutPrivacyBody') || null;
    return panes;
  }

  switchTab(tabName) {
    if (!this._frame) return;
    this._frame.set({ currentTab: tabName }).flush();
    if (this._extensionsView) this._extensionsView.set({ open: tabName === 'extensions' }).flush();
    this._onTab(tabName);
    if (tabName === 'extensions' || tabName === 'about') this.switchSubtab(tabName, this._activeSubtab[tabName]);
  }

  hasStrip() {
    return !!this._frame;
  }

  hasTab(tabName) {
    return SettingsTabs.STATIC_TABS.includes(tabName) || !!this._navRow(tabName);
  }

  setActiveCount(count) {
    if (this._extensionsView) this._extensionsView.set({ activeCount: String(count) });
  }

  addExtensionTab(tabName, label) {
    if (!this._frame) return null;
    if (!this.hasTab(tabName)) this._addTabRows(tabName, label);
    return document.getElementById(`${tabName}Settings`);
  }

  removeExtensionTab(tabName) {
    if (!this._frame) return;
    const { navTabs, extensionSections, currentTab } = this._frame.state;
    this._frame.set({
      navTabs: navTabs.filter((row) => row.id !== tabName),
      extensionSections: extensionSections.filter((row) => row.name !== tabName),
    }).flush();
    if (currentTab === tabName) this.switchTab('general');
  }

  switchSubtab(parent, subtab) {
    this._activeSubtab[parent] = subtab;
    const view = parent === 'about' ? this._frame : this._extensionsView;
    if (!view) return;
    view.set({ [SettingsTabs.SUBTAB_VARIABLE[parent]]: subtab }).flush();
    this._onSubtab(subtab);
  }

  static _subtabButton(parent, id, label) {
    const badge = id === 'extensions' ? ' <span class="settings-subtab-badge" id="extActiveCountBadge" res="activeCount"></span>' : '';
    return `<button class="settings-subtab" data-subtab="${id}" data-parent="${parent}" res-style="subtab === '${id}' ? 'active' : ''" `
      + `res-onclick="res.${SettingsTabs._handlerName(id)}">${label}${badge}</button>`;
  }

  static _handlerName(subtab) {
    return `show${subtab.charAt(0).toUpperCase()}${subtab.slice(1)}`;
  }

  static _tabHandlerName(tab) {
    return `open${tab.charAt(0).toUpperCase()}${tab.slice(1)}`;
  }

  static _navTabRow(id, label, extension) {
    return { key: `tab:${id}`, kind: 'tab', id, label, extension };
  }

  static _sectionRow(name) {
    return { key: `section:${name}`, name, sectionId: `${name}Settings` };
  }

  _mountFrame(content) {
    const view = new ResonantView({
      templates: SettingsTabs.TEMPLATES,
      state: {
        currentTab: 'general',
        aboutSubtab: this._activeSubtab.about,
        navTabs: [
          SettingsTabs._navTabRow('extensions', 'Manage extensions', false),
          { key: 'gap', kind: 'gap' },
          SettingsTabs._navTabRow('about', 'About', false),
        ],
        extensionSections: [],
      },
      handlers: {
        pickTab: (row) => this.switchTab(row.id),
        ...this._staticTabHandlers(),
        ...this._subtabHandlers('about', SettingsTabs.ABOUT_SUBTABS),
      },
    }).mount(content);
    view.flush();
    return view;
  }

  _staticTabHandlers() {
    return Object.fromEntries(SettingsTabs.STATIC_TABS.map((tab) => [SettingsTabs._tabHandlerName(tab), () => this.switchTab(tab)]));
  }

  _subtabHandlers(parent, subtabs) {
    return Object.fromEntries(subtabs.map((id) => [SettingsTabs._handlerName(id), () => this.switchSubtab(parent, id)]));
  }

  _addTabRows(tabName, label) {
    const navTabs = [...this._frame.state.navTabs];
    navTabs.splice(navTabs.findIndex((row) => row.id === 'extensions'), 0, SettingsTabs._navTabRow(tabName, label, true));
    this._frame.set({ navTabs, extensionSections: [...this._frame.state.extensionSections, SettingsTabs._sectionRow(tabName)] }).flush();
  }

  _navRow(tabName) {
    return this._frame ? this._frame.state.navTabs.find((row) => row.kind === 'tab' && row.id === tabName) || null : null;
  }

  _mountExtensionsSection() {
    const section = document.getElementById('extensionsSettings');
    this._extensionsView = new ResonantView({
      markup: SettingsTabs.EXTENSIONS_MARKUP,
      state: { open: false, subtab: this._activeSubtab.extensions, activeCount: '' },
      handlers: this._subtabHandlers('extensions', SettingsTabs.EXTENSION_SUBTABS.map(([id]) => id)),
    }).mount(section);
    this._extensionsView.flush();
    const byId = (id) => section.querySelector(`#${id}`);
    const body = byId('extensionsSettingsBody');
    return {
      extensions: body,
      extensionsList: body.querySelector('.ext-list-host'),
      extensionConfig: body.querySelector('.ext-config-host'),
      inactive: byId('inactiveExtensionsSettingsBody'),
      browse: byId('browseExtensionsSettingsBody'),
      chrome: byId('chromeExtensionsSettingsBody'),
      addMenuHost: byId('extAddMenuHost'),
    };
  }
}

import ResonantView from '../resonant/ResonantView.js';
import UiParts from '../templates/UiParts.js';
import CodeIcons from './CodeIcons.js';
import StartText from './start/StartText.js';

export default class CodeEditorLayout {
  static DIFF_TITLE = 'Compare with the text before the agent last wrote this file';
  static SEARCH_TITLE = 'Search in files (Ctrl+Shift+F)';
  static PREVIEW_TITLE = 'Preview the project in a browser tab beside the editor';

  static TREE_HEAD = '<div class="ce-tree-head"><b class="ce-title" res="titleLabel"></b><div class="ce-actions">'
    + CodeEditorLayout._icon(CodeIcons.NEW_FILE, 'New file', 'newFile')
    + CodeEditorLayout._icon(CodeIcons.NEW_FOLDER, 'New folder', 'newDir')
    + CodeEditorLayout._icon(CodeIcons.REFRESH, 'Refresh', 'refresh')
    + CodeEditorLayout._icon(CodeIcons.SEARCH, 'Search', 'search', `title: '${CodeEditorLayout.SEARCH_TITLE}'`, "sideView === 'search' ? 'active' : ''")
    + '</div></div>';

  static BAR_ACTIONS = '<div class="ce-actions">'
    + '<span class="ce-badged">'
    + CodeEditorLayout._icon(CodeIcons.PREVIEW, 'Preview', 'preview', `title: '${CodeEditorLayout.PREVIEW_TITLE}'`, "previewOpen ? 'active' : ''")
    + '<span class="ce-badge" res="previewErrors" res-display="previewErrors"></span></span>'
    + CodeEditorLayout._icon(CodeIcons.DIFF, 'Diff', 'diff', `title: '${CodeEditorLayout.DIFF_TITLE}', disabled: !diffEnabled`, "diffActive ? 'active' : ''")
    + CodeEditorLayout._icon(CodeIcons.SAVE, 'Save', 'save', "title: saveLabel + ' (Ctrl+S)', disabled: !saveEnabled")
    + CodeEditorLayout._icon(CodeIcons.CHAT_PANEL, 'Chat', 'chat', 'title: chatTitle', "chatActive ? 'active' : ''")
    + '</div>';

  static FOOT = '<div class="ce-foot"><span class="ce-path" res="titlePath" res-display="titlePath"></span>'
    + '<span class="ce-status" res="statusText" res-style="statusKind ? \'ce-status--\' + statusKind : \'\'"></span>'
    + '<button type="button" class="ce-foot-btn" aria-label="Problems" title="Problems (Ctrl+Shift+M)" res-onclick="res.problems">'
    + `<span class="ce-foot-count ce-foot-count--error" res-style="errorCount !== '0' ? 'ce-foot-count--found' : ''">${CodeIcons.ERROR}<span res="errorCount"></span></span>`
    + `<span class="ce-foot-count ce-foot-count--warning" res-style="warningCount !== '0' ? 'ce-foot-count--found' : ''">${CodeIcons.WARNING}<span res="warningCount"></span></span></button>`
    + '<span class="ce-foot-item" res="cursorText" res-display="cursorText"></span>'
    + '<span class="ce-foot-item" res="languageText" res-display="languageText"></span></div>';

  static START = '<div class="ce-start" res-attr="{ hidden: shownPane !== \'start\' }"><div class="ce-start-box">'
    + '<b class="ce-start-title" res="startTitle"></b><p class="ce-start-text" res="startText"></p>'
    + '<div class="ce-start-actions">'
    + UiParts.button({ label: StartText.NEW_FILE, on: 'newFile', tone: 'primary' })
    + UiParts.button({ label: StartText.GO_TO_FILE, on: 'quickOpen', title: 'Go to file (Ctrl+P)', display: 'startHasFiles' })
    + '</div></div></div>';

  static BODY = '<div class="ce-body">'
    + '<div class="ce-tree">' + CodeEditorLayout.TREE_HEAD
    + '<div class="ce-tree-list" res-oncontextmenu="res.treeMenu" res-attr="{ hidden: sideView !== \'files\' }">'
    + '<div class="ce-empty" res="treeMessage" res-display="treeMessage"></div>'
    + '<div class="ce-tree-rows" res="treeRows" res-use="codeTreeRow" res-container></div></div>'
    + '<div class="ce-search" res-scope res-attr="{ hidden: sideView !== \'search\' }"></div></div>'
    + '<div class="ce-main">'
    + '<div class="ce-bar"><div class="ce-tabs" res="tabRows" res-use="codeTab" res-container res-attr="{ hidden: !tabsShown }"></div>'
    + CodeEditorLayout.BAR_ACTIONS + '</div>'
    + '<div class="ce-work"><div class="ce-panes">'
    + '<div class="ce-editor" res-scope res-attr="{ hidden: shownPane !== \'editor\' }"></div>'
    + '<div class="ce-editor ce-diff" res-scope res-attr="{ hidden: shownPane !== \'diff\' }"></div>'
    + '<div class="ce-image" res-attr="{ hidden: shownPane !== \'image\' }"><img res-attr="{ src: imageSrc || null, alt: imagePath }">'
    + '<div class="ce-image-cap" res="imageCaption"></div></div>'
    + CodeEditorLayout.START + '</div>'
    + '<div class="ce-preview" res-scope res-attr="{ hidden: !previewOpen }"></div></div>'
    + '<div class="ce-panel" res-scope res-attr="{ hidden: !panelOpen }"></div>'
    + '</div></div>'
    + CodeEditorLayout.FOOT
    + '<div class="ce-menu" res-display="menuOpen" res-attr="{ style: menuPlace }">'
    + '<div class="ce-menu-items" res="menuItems" res-use="codeMenuItem" res-container></div></div>'
    + '<div class="ce-quick" res-scope res-attr="{ hidden: !quickShown }"></div>';

  static TREE_ROW = '<div class="ce-row" res-style="active ? \'ce-row--active\' : \'\'" res-onclick="res.treeClick" '
    + 'res-oncontextmenu="res.rowMenu" res-attr="{ \'data-path\': path, \'data-type\': type, style: \'padding-left:\' + padding + \'px\' }">'
    + '<span class="ce-tw" res-style="twistClasses" res-prop="icon" res-html></span><span class="ce-name" res-prop="name"></span></div>';

  static TAB = '<div class="ce-tab" res-style="active ? \'ce-tab--active\' : \'\'" res-onclick="res.tabClick" '
    + 'res-attr="{ \'data-path\': path, title: path }"><span class="ce-tab-name" res-prop="name"></span>'
    + '<span class="ce-tab-dot" res-attr="{ hidden: !dirty }">●</span>'
    + `<button type="button" class="ce-tab-x" title="Close" res-onclick="res.tabClose" res-attr="{ 'data-close': path }">${CodeIcons.CLOSE}</button></div>`;

  static MENU_ITEM = '<button type="button" class="ce-menu-item" res-prop="label" res-onclick="res.menuPick" '
    + 'res-style="danger ? \'ce-menu-item--danger\' : \'\'"></button>';

  static STATE = {
    titleLabel: 'Code', titlePath: '', statusText: '', statusKind: '',
    diffEnabled: false, diffActive: false, chatActive: false, chatTitle: '', saveLabel: 'Save', saveEnabled: false,
    treeMessage: '', treeRows: [], tabRows: [], tabsShown: false, shownPane: 'editor', imageSrc: '', imagePath: '', imageCaption: '',
    menuOpen: false, menuPlace: '', menuItems: [],
    sideView: 'files', quickShown: false, panelOpen: false, previewOpen: false, previewErrors: '',
    cursorText: '', languageText: '', errorCount: '0', warningCount: '0',
    startTitle: '', startText: '', startHasFiles: false,
  };

  constructor(root, handlers) {
    this.view = new ResonantView({
      markup: CodeEditorLayout.BODY,
      templates: { codeTreeRow: CodeEditorLayout.TREE_ROW, codeTab: CodeEditorLayout.TAB, codeMenuItem: CodeEditorLayout.MENU_ITEM },
      state: { ...CodeEditorLayout.STATE },
      handlers,
    }).mount(root);
    this.view.flush();
    this._tabs = root.querySelector('.ce-tabs');
    this.editorHost = root.querySelector('.ce-editor:not(.ce-diff)');
    this.diffHost = root.querySelector('.ce-diff');
    this.menu = root.querySelector('.ce-menu');
    this.searchHost = root.querySelector('.ce-search');
    this.previewHost = root.querySelector('.ce-preview');
    this.panelHost = root.querySelector('.ce-panel');
    this.quickHost = root.querySelector('.ce-quick');
  }

  set(values) {
    this.view.set(values).flush();
  }

  get state() {
    return this.view.state;
  }

  revealActiveTab() {
    const tab = this._tabs.querySelector('.ce-tab--active');
    if (tab && tab.scrollIntoView) tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  static _icon(iconHtml, name, on, attrs, styleExpression) {
    return UiParts.iconButton({ iconHtml, name, on, attrs, style: styleExpression });
  }
}

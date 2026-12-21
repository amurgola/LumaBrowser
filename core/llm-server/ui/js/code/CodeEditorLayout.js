import ResonantView from '../resonant/ResonantView.js';
import UiParts from '../templates/UiParts.js';
import CodeIcons from './CodeIcons.js';

export default class CodeEditorLayout {
  static DIFF_TITLE = 'Compare with the text before the agent last wrote this file';

  static TREE_HEAD = '<div class="ce-tree-head"><b class="ce-title" res="titleLabel"></b><div class="ce-actions">'
    + CodeEditorLayout._icon(CodeIcons.NEW_FILE, 'New file', 'newFile')
    + CodeEditorLayout._icon(CodeIcons.NEW_FOLDER, 'New folder', 'newDir')
    + CodeEditorLayout._icon(CodeIcons.REFRESH, 'Refresh', 'refresh')
    + '</div></div>';

  static BAR_ACTIONS = '<div class="ce-actions">'
    + CodeEditorLayout._icon(CodeIcons.DIFF, 'Diff', 'diff', `title: '${CodeEditorLayout.DIFF_TITLE}', disabled: !diffEnabled`, "diffActive ? 'active' : ''")
    + CodeEditorLayout._icon(CodeIcons.SAVE, 'Save', 'save', "title: saveLabel + ' (Ctrl+S)', disabled: !saveEnabled")
    + CodeEditorLayout._icon(CodeIcons.CHAT_PANEL, 'Chat', 'chat', 'title: chatTitle', "chatActive ? 'active' : ''")
    + '</div>';

  static FOOT = '<div class="ce-foot"><span class="ce-path" res="titlePath" res-display="titlePath"></span>'
    + '<span class="ce-status" res="statusText" res-style="statusKind ? \'ce-status--\' + statusKind : \'\'"></span></div>';

  static BODY = '<div class="ce-body">'
    + '<div class="ce-tree">' + CodeEditorLayout.TREE_HEAD
    + '<div class="ce-tree-list" res-oncontextmenu="res.treeMenu">'
    + '<div class="ce-empty" res="treeMessage" res-display="treeMessage"></div>'
    + '<div class="ce-tree-rows" res="treeRows" res-use="codeTreeRow" res-container></div></div></div>'
    + '<div class="ce-main">'
    + '<div class="ce-bar"><div class="ce-tabs" res="tabRows" res-use="codeTab" res-container res-attr="{ hidden: !tabsShown }"></div>'
    + CodeEditorLayout.BAR_ACTIONS + '</div>'
    + '<div class="ce-editor" res-scope res-attr="{ hidden: shownPane !== \'editor\' }"></div>'
    + '<div class="ce-editor ce-diff" res-scope res-attr="{ hidden: shownPane !== \'diff\' }"></div>'
    + '<div class="ce-image" res-attr="{ hidden: shownPane !== \'image\' }"><img res-attr="{ src: imageSrc || null, alt: imagePath }">'
    + '<div class="ce-image-cap" res="imageCaption"></div></div>'
    + '</div></div>'
    + CodeEditorLayout.FOOT
    + '<div class="ce-menu" res-display="menuOpen" res-attr="{ style: menuPlace }">'
    + '<div class="ce-menu-items" res="menuItems" res-use="codeMenuItem" res-container></div></div>';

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
    const button = UiParts.iconButton({ iconHtml, name, on, attrs });
    return styleExpression ? button.replace('<button ', `<button res-style="${styleExpression}" `) : button;
  }
}

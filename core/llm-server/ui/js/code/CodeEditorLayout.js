import ResonantView from '../resonant/ResonantView.js';
import UiParts from '../templates/UiParts.js';
import CodeIcons from './CodeIcons.js';

export default class CodeEditorLayout {
  static TITLES = {
    newFile: 'Create a file in the selected folder',
    newDir: 'Create a folder',
    refresh: 'Re-read the folder from disk',
    diff: 'Compare with the text before the agent last wrote this file',
    save: 'Save the open file (Ctrl+S)',
  };

  static HEAD = '<div class="ce-head">'
    + '<div class="ce-title"><b res="titleLabel"></b><span class="ce-path" res="titlePath" res-display="titlePath"></span></div>'
    + '<div class="ce-status" res="statusText" res-style="statusKind ? \'ce-status--\' + statusKind : \'\'"></div>'
    + '<div class="ce-actions">'
    + CodeEditorLayout._button('New file', 'newFile', `title: '${CodeEditorLayout.TITLES.newFile}'`)
    + CodeEditorLayout._button('New folder', 'newDir', `title: '${CodeEditorLayout.TITLES.newDir}'`)
    + CodeEditorLayout._button('Refresh', 'refresh', `title: '${CodeEditorLayout.TITLES.refresh}'`)
    + CodeEditorLayout._button('Diff', 'diff', `title: '${CodeEditorLayout.TITLES.diff}', disabled: !diffEnabled`, "diffActive ? 'active' : ''")
    + CodeEditorLayout._button('Chat', 'chat', 'title: chatTitle', "chatActive ? 'active' : ''")
    + UiParts.button({ label: '', on: 'save', small: true, tone: 'primary', attrs: `title: '${CodeEditorLayout.TITLES.save}', disabled: !saveEnabled` })
      .replace('<button ', '<button res="saveLabel" ')
    + '</div></div>';

  static BODY = '<div class="ce-body">'
    + '<div class="ce-tree" res-oncontextmenu="res.treeMenu">'
    + '<div class="ce-empty" res="treeMessage" res-display="treeMessage"></div>'
    + '<div class="ce-tree-rows" res="treeRows" res-use="codeTreeRow" res-container></div></div>'
    + '<div class="ce-main">'
    + '<div class="ce-tabs" res="tabRows" res-use="codeTab" res-container res-attr="{ hidden: !tabsShown }"></div>'
    + '<div class="ce-editor" res-scope res-attr="{ hidden: shownPane !== \'editor\' }"></div>'
    + '<div class="ce-editor ce-diff" res-scope res-attr="{ hidden: shownPane !== \'diff\' }"></div>'
    + '<div class="ce-image" res-attr="{ hidden: shownPane !== \'image\' }"><img res-attr="{ src: imageSrc || null, alt: imagePath }">'
    + '<div class="ce-image-cap" res="imageCaption"></div></div>'
    + '</div></div>'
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
      markup: CodeEditorLayout.HEAD + CodeEditorLayout.BODY,
      templates: { codeTreeRow: CodeEditorLayout.TREE_ROW, codeTab: CodeEditorLayout.TAB, codeMenuItem: CodeEditorLayout.MENU_ITEM },
      state: { ...CodeEditorLayout.STATE },
      handlers,
    }).mount(root);
    this.view.flush();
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

  static _button(label, on, attrs, styleExpression) {
    const button = UiParts.button({ label, on, small: true, attrs });
    return styleExpression ? button.replace('<button ', `<button res-style="${styleExpression}" `) : button;
  }
}

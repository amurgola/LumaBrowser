export default class MonacoThemes {
  static THEME_ID = 'luma-dark';

  static LIGHT_QUERY = '(prefers-color-scheme: light)';

  static RULES = [
    { token: '', foreground: 'e6e9f2' },
    { token: 'comment', foreground: '5b6478', fontStyle: 'italic' },
    { token: 'keyword', foreground: 'c792ea' },
    { token: 'keyword.control', foreground: 'c792ea' },
    { token: 'operator', foreground: '89ddff' },
    { token: 'delimiter', foreground: '8a95ad' },
    { token: 'string', foreground: '9ece6a' },
    { token: 'string.escape', foreground: '89ddff' },
    { token: 'regexp', foreground: 'f7768e' },
    { token: 'number', foreground: 'f59e0b' },
    { token: 'constant', foreground: 'f59e0b' },
    { token: 'type', foreground: '2dd4bf' },
    { token: 'type.identifier', foreground: '2dd4bf' },
    { token: 'namespace', foreground: '2dd4bf' },
    { token: 'function', foreground: '7aa2f7' },
    { token: 'identifier', foreground: 'e6e9f2' },
    { token: 'variable', foreground: 'e6c07b' },
    { token: 'variable.predefined', foreground: 'f7768e' },
    { token: 'tag', foreground: '7aa2f7' },
    { token: 'metatag', foreground: '7aa2f7' },
    { token: 'attribute.name', foreground: 'f59034' },
    { token: 'attribute.value', foreground: '9ece6a' },
    { token: 'annotation', foreground: 'f59034' },
    { token: 'key', foreground: '7aa2f7' },
    { token: 'string.key', foreground: '7aa2f7' },
    { token: 'string.value', foreground: '9ece6a' },
  ];

  static LIGHT_RULES = [
    { token: '', foreground: '172033' },
    { token: 'comment', foreground: '5b677e', fontStyle: 'italic' },
    { token: 'keyword', foreground: '7c3aad' },
    { token: 'keyword.control', foreground: '7c3aad' },
    { token: 'operator', foreground: '0c6577' },
    { token: 'delimiter', foreground: '4c5870' },
    { token: 'string', foreground: '3d6b14' },
    { token: 'string.escape', foreground: '0c6577' },
    { token: 'regexp', foreground: 'b3265a' },
    { token: 'number', foreground: 'a8420f' },
    { token: 'constant', foreground: 'a8420f' },
    { token: 'type', foreground: '0b6f64' },
    { token: 'type.identifier', foreground: '0b6f64' },
    { token: 'namespace', foreground: '0b6f64' },
    { token: 'function', foreground: '2457b8' },
    { token: 'identifier', foreground: '172033' },
    { token: 'variable', foreground: '80560a' },
    { token: 'variable.predefined', foreground: 'b3265a' },
    { token: 'tag', foreground: '2457b8' },
    { token: 'metatag', foreground: '2457b8' },
    { token: 'attribute.name', foreground: 'a64f0a' },
    { token: 'attribute.value', foreground: '3d6b14' },
    { token: 'annotation', foreground: 'a64f0a' },
    { token: 'key', foreground: '2457b8' },
    { token: 'string.key', foreground: '2457b8' },
    { token: 'string.value', foreground: '3d6b14' },
  ];

  static COLORS = {
    'editor.background': '#0b1220',
    'editor.foreground': '#e6e9f2',
    'editorGutter.background': '#0b1220',
    'editorLineNumber.foreground': '#39404f',
    'editorLineNumber.activeForeground': '#8a95ad',
    'editorCursor.foreground': '#f59034',
    'editor.selectionBackground': '#26314f',
    'editor.selectionHighlightBackground': '#26314f66',
    'editor.lineHighlightBackground': '#111a2b',
    'editor.findMatchBackground': '#f5903455',
    'editor.findMatchHighlightBackground': '#f5903433',
    'editorBracketMatch.background': '#26314f',
    'editorBracketMatch.border': '#f59034',
    'editorWidget.background': '#121a2b',
    'editorWidget.border': '#2a3550',
    'editorWidget.foreground': '#e6e9f2',
    'input.background': '#0b1220',
    'input.border': '#2a3550',
    'scrollbarSlider.background': '#f5903426',
    'scrollbarSlider.hoverBackground': '#f590344d',
    'scrollbarSlider.activeBackground': '#f590344d',
  };

  static LIGHT_COLORS = {
    'editor.background': '#eef1f6',
    'editor.foreground': '#172033',
    'editorGutter.background': '#eef1f6',
    'editorLineNumber.foreground': '#8791a5',
    'editorLineNumber.activeForeground': '#4c5870',
    'editorCursor.foreground': '#d66c10',
    'editor.selectionBackground': '#c3d0e8',
    'editor.selectionHighlightBackground': '#c3d0e866',
    'editor.lineHighlightBackground': '#e3e7ee',
    'editor.findMatchBackground': '#d66c1055',
    'editor.findMatchHighlightBackground': '#d66c1033',
    'editorBracketMatch.background': '#c3d0e8',
    'editorBracketMatch.border': '#d66c10',
    'editorWidget.background': '#ffffff',
    'editorWidget.border': '#c4cad5',
    'editorWidget.foreground': '#172033',
    'input.background': '#ffffff',
    'input.border': '#c4cad5',
    'scrollbarSlider.background': '#17203326',
    'scrollbarSlider.hoverBackground': '#1720334d',
    'scrollbarSlider.activeBackground': '#1720334d',
  };

  static _defined = false;

  static define(monaco) {
    if (MonacoThemes._defined || !monaco || !monaco.editor || !monaco.editor.defineTheme) return;
    MonacoThemes._defined = true;
    MonacoThemes._apply(monaco);
    MonacoThemes._followScheme(monaco);
  }

  static _apply(monaco) {
    const light = MonacoThemes._isLight();
    monaco.editor.defineTheme(MonacoThemes.THEME_ID, {
      base: light ? 'vs' : 'vs-dark',
      inherit: true,
      rules: light ? MonacoThemes.LIGHT_RULES : MonacoThemes.RULES,
      colors: light ? MonacoThemes.LIGHT_COLORS : MonacoThemes.COLORS,
    });
  }

  static _followScheme(monaco) {
    const scheme = MonacoThemes._schemeQuery();
    if (scheme) scheme.addEventListener('change', () => MonacoThemes._apply(monaco));
  }

  static _isLight() {
    if (document.documentElement.dataset.theme === 'dark') return false;
    const scheme = MonacoThemes._schemeQuery();
    return !!scheme && scheme.matches;
  }

  static _schemeQuery() {
    return typeof window.matchMedia === 'function' ? window.matchMedia(MonacoThemes.LIGHT_QUERY) : null;
  }

  static reset() {
    MonacoThemes._defined = false;
  }
}

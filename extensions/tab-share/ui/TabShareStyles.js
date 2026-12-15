export default class TabShareStyles {
  static STYLE_ID = 'ext-ts-style';

  static CSS = `
.tab-strip .tab .tab-flag-share { display: none; }
.tab-strip .tab.ext-ts-shared .tab-flag-share { display: inline; color: var(--accent); }
.ext-ts-modal { max-width: 480px; width: min(480px, calc(100vw - 32px)); gap: var(--space-4); }
.ext-ts-head { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.ext-ts-head .lm-title { margin-bottom: 2px; }
.ext-ts-tab-title, .ext-ts-tab-url { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ext-ts-tab-title { font-size: var(--text-sm); color: var(--text-secondary); }
.ext-ts-tab-url { font-family: var(--font-mono); font-size: var(--text-xs); color: var(--text-muted); }
.ext-ts-modes { display: flex; flex-direction: column; gap: var(--space-2); }
.ext-ts-mode {
  position: relative; display: flex; flex-direction: column; gap: 2px;
  padding: var(--space-3) var(--space-3) var(--space-3) calc(var(--space-3) + 22px);
  border: 1px solid var(--border-soft); border-radius: var(--radius-lg); cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease), border-color var(--dur-fast) var(--ease);
}
.ext-ts-mode:hover { background: var(--surface-hover); }
.ext-ts-mode.is-on { background: var(--bg-surface-2); border-color: var(--border-strong); }
.ext-ts-mode:has(input:focus-visible) { box-shadow: var(--focus-ring); }
.ext-ts-mode input { position: absolute; top: calc(var(--space-3) + 1px); left: var(--space-3); width: 14px; height: 14px; margin: 0; outline: none; cursor: pointer; accent-color: var(--accent); }
.ext-ts-mode-name { font-size: var(--text-md); font-weight: var(--weight-medium); line-height: var(--leading-tight); color: var(--text-primary); }
.ext-ts-mode-help { font-size: var(--text-sm); line-height: var(--leading); color: var(--text-secondary); text-wrap: pretty; }
.ext-ts-link { display: flex; flex-direction: column; gap: var(--space-2); }
.ext-ts-link[hidden] { display: none; }
.ext-ts-linkrow { display: flex; gap: var(--space-2); align-items: center; }
.ext-ts-linkrow .lm-input { flex: 1 1 auto; min-width: 0; font-size: var(--text-sm); }
.ext-ts-meta { font-size: var(--text-sm); color: var(--text-secondary); line-height: var(--leading); display: flex; align-items: center; gap: var(--space-2); }
.ext-ts-meta .luma-dot { flex: 0 0 auto; }
.ext-ts-link .ext-ts-meta { align-items: flex-start; }
.ext-ts-link .ext-ts-meta .luma-dot { margin-top: 5px; }
.ext-ts-modal .lm-actions { margin-top: 0; }
.ext-ts-modal .lm-actions .luma-btn { min-width: 80px; }
.ext-ts-row-title { font-weight: var(--weight-medium); font-size: var(--text-md); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ext-ts-row-url { font-family: var(--font-mono); font-size: var(--text-xs); color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ext-ts-row { display: flex; flex-direction: column; gap: var(--space-2); }
.ext-ts-row-actions { display: flex; gap: var(--space-2); align-items: center; flex-wrap: wrap; }
.ext-ts-row-actions .luma-field-select { width: auto; }
`;

  static ensure() {
    if (document.getElementById(TabShareStyles.STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = TabShareStyles.STYLE_ID;
    style.textContent = TabShareStyles.CSS;
    document.head.appendChild(style);
  }
}

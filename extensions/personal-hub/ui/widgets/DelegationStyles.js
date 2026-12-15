export default class DelegationStyles {
  static STYLE_ID = 'hub-delegation-styles';

  static CSS = `
.hub-waiting { display: flex; flex-direction: column; }
.hub-waiting-row { display: flex; align-items: flex-start; gap: var(--space-3); padding: var(--space-2) var(--space-4); border-bottom: 1px solid var(--hub-border); }
.hub-waiting-row:last-child { border-bottom: 0; }
.hub-waiting-main { flex: 1; min-width: 0; }
.hub-waiting-title { font-weight: var(--weight-medium); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--hub-text); }
.hub-waiting-who { color: var(--hub-dim); font-size: var(--text-sm); }
.hub-waiting-when { color: var(--hub-dim); font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
.hub-waiting-when.is-overdue { color: var(--hub-warn); font-weight: var(--weight-medium); }
.hub-waiting-row .hub-snapshot { margin-top: var(--space-1); }
.hub-waiting-row .hub-row-action { flex: 0 0 auto; margin-top: 2px; }
.hub-handoff { display: flex; flex-direction: column; gap: var(--space-2); }
.hub-handoff-row { display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); }
.hub-handoff-row > label { flex: 0 0 76px; color: var(--hub-dim); }
.hub-handoff-row.is-top { align-items: flex-start; }
.hub-handoff-row.is-top > label { padding-top: var(--space-2); }
.hub-handoff-row select { flex: 1; min-width: 0; height: 28px; border: 1px solid var(--hub-border); background: var(--hub-input); color: var(--hub-text);
  border-radius: var(--radius-md); padding: 0 var(--space-2); font: inherit; }
.hub-handoff-row select:focus, .hub-handoff textarea:focus { outline: none; border-color: var(--hub-accent); box-shadow: var(--focus-ring); }
.hub-handoff-row option { background: var(--hub-pop); color: var(--hub-text); }
.hub-handoff textarea { flex: 1; min-width: 0; min-height: 56px; resize: vertical; border: 1px solid var(--hub-border); background: var(--hub-input); color: var(--hub-text);
  border-radius: var(--radius-md); padding: var(--space-2); font: inherit; font-size: var(--text-sm); }
.hub-handoff-hint { color: var(--hub-muted); font-size: var(--text-xs); padding-left: calc(76px + var(--space-2)); }
.hub-handoff-actions { display: flex; gap: var(--space-2); align-items: center; }
.hub-handoff-state { color: var(--hub-text); font-size: var(--text-sm); }
.hub-handoff-notice { border-radius: var(--radius-md); background: var(--warning-dim); padding: var(--space-2) var(--space-3); font-size: var(--text-sm); color: var(--hub-text); }
.hub-handoff-notice-title { color: var(--hub-warn); font-weight: var(--weight-medium); }
`;

  static ensure(doc = document) {
    if (!doc || doc.getElementById(DelegationStyles.STYLE_ID)) return;
    const style = doc.createElement('style');
    style.id = DelegationStyles.STYLE_ID;
    style.textContent = DelegationStyles.CSS;
    (doc.head || doc.documentElement).appendChild(style);
  }
}

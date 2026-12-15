export default class FocusStyles {
  static STYLE_ID = 'hub-focus-styles';

  static CSS = `
.hub-fx { position: relative; flex: 1; min-height: 0; overflow: auto; background: var(--bg-root); --hub-fx-zoom: 1; }
.hub-fx:fullscreen { background: var(--bg-root); }
.hub-fx::backdrop { background: var(--bg-root); }
.hub-fx-bar { position: absolute; top: var(--space-3); right: var(--space-3); display: flex; gap: var(--space-1); z-index: 1; }
.hub-fx-column { zoom: var(--hub-fx-zoom); max-width: 760px; margin: 0 auto; padding: 12vh var(--space-6) var(--space-8); box-sizing: content-box; }
@media (min-width: 1100px) { .hub-fx { --hub-fx-zoom: 1.35; } }
@media (min-width: 1700px) { .hub-fx { --hub-fx-zoom: 1.6; } }
@media (max-width: 640px) { .hub-fx-column { padding: calc(var(--space-8) + var(--space-6)) var(--space-4) var(--space-6); } }

.hub-fx-task { margin: 0; font-size: calc(var(--text-xl) * 1.8); font-weight: var(--weight-semibold); line-height: 1.2; color: var(--text-primary); overflow-wrap: anywhere; }
.hub-fx-task.is-quiet { color: var(--text-secondary); font-weight: var(--weight-medium); }
.hub-fx-where { margin: var(--space-2) 0 0; color: var(--text-secondary); font-size: var(--text-md); }
.hub-fx-timer { margin: var(--space-5) 0 0; color: var(--text-secondary); font-size: var(--text-xl); font-variant-numeric: tabular-nums; }
.hub-fx-hint { margin: var(--space-3) 0 0; color: var(--text-secondary); font-size: var(--text-lg); line-height: var(--leading); }
.hub-fx-context { margin: 0 0 var(--space-4); color: var(--text-muted); font-size: var(--text-md); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.hub-fx-actions { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-8); }
.hub-fx .hub-fx-btn { height: 36px; padding: 0 var(--space-4); font-size: var(--text-md); }
.hub-fx-key { font-family: var(--font-mono); font-size: var(--text-xs); color: var(--text-muted); border: 1px solid var(--border-soft); border-radius: var(--radius-sm); padding: 0 5px; line-height: 16px; margin-left: var(--space-1); }
.hub-fx .hub-primary .hub-fx-key { color: var(--on-accent); border-color: transparent; }

.hub-fx-card { background: var(--bg-surface); border: 1px solid var(--border-soft); border-radius: var(--radius-xl); padding: var(--space-6) var(--space-6) var(--space-5); }
.hub-fx-card .hub-fx-actions { margin-top: var(--space-6); }
.hub-fx-card-label { margin: 0 0 var(--space-1); font-size: var(--text-sm); color: var(--text-secondary); }
.hub-fx-card-title { margin: 0; font-size: var(--text-xl); font-weight: var(--weight-semibold); line-height: 1.3; color: var(--text-primary); overflow-wrap: anywhere; }
.hub-fx-card-lines { margin-top: var(--space-3); display: flex; flex-direction: column; gap: var(--space-1); }
.hub-fx-card-lines p { margin: 0; font-size: var(--text-lg); line-height: var(--leading); color: var(--text-primary); overflow-wrap: anywhere; }
.hub-fx-why { margin: var(--space-4) 0 0; font-size: var(--text-md); color: var(--text-secondary); line-height: var(--leading); }
.hub-fx-evidence { margin-top: var(--space-3); font-size: var(--text-md); color: var(--text-secondary); }
.hub-fx-evidence summary { cursor: pointer; width: max-content; border-radius: var(--radius-sm); padding: 2px 0; }
.hub-fx-evidence summary:focus-visible { outline: none; box-shadow: var(--focus-ring); }
.hub-fx-evidence ul { margin: var(--space-2) 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: var(--space-2); }
.hub-fx-evidence-item { display: flex; gap: var(--space-2); align-items: baseline; flex-wrap: wrap; border-top: 1px solid var(--border-soft); padding-top: var(--space-2); }
.hub-fx-evidence-source { color: var(--text-muted); font-size: var(--text-sm); }
.hub-fx-evidence-text { color: var(--text-primary); flex: 1 1 260px; overflow-wrap: anywhere; }

.hub-fx-input { margin-top: var(--space-5); display: flex; flex-direction: column; gap: var(--space-2); }
.hub-fx-input-label { font-size: var(--text-md); font-weight: var(--weight-medium); color: var(--text-secondary); }
.hub-fx-input-row { display: flex; gap: var(--space-2); align-items: center; }
.hub-fx-input-row .hub-fx-field { flex: 1 1 auto; width: auto; max-width: 420px; }
.hub-fx-field { height: 36px; min-width: 0; flex: none; width: 420px; max-width: 100%; box-sizing: border-box; border: 1px solid var(--border-soft); background: var(--bg-surface-2); color: var(--text-primary);
  border-radius: var(--radius-md); padding: 0 var(--space-3); font: inherit; font-size: var(--text-lg); color-scheme: dark; }
.hub-fx-input-row .hub-fx-field[type="time"], .hub-fx-input-row .hub-fx-field[type="number"] { flex: 0 0 auto; width: 140px; font-variant-numeric: tabular-nums; }
.hub-fx-field::placeholder { color: var(--text-muted); }
.hub-fx-field:focus { outline: none; border-color: var(--accent); box-shadow: var(--focus-ring); }
.hub-fx-input-unit { color: var(--text-secondary); font-size: var(--text-md); }
.hub-fx-choices { display: flex; flex-wrap: wrap; gap: var(--space-2); }

.hub-fx-corrections { display: flex; flex-wrap: wrap; gap: var(--space-4); margin-top: var(--space-5); padding-top: var(--space-3); border-top: 1px solid var(--border-soft); }
.hub-fx-quiet-btn { border: 0; background: transparent; padding: 2px 0; font: inherit; font-size: var(--text-sm); color: var(--text-muted); cursor: pointer; border-radius: var(--radius-sm);
  transition: color var(--dur-fast) var(--ease); }
.hub-fx-quiet-btn:hover { color: var(--text-primary); }

.hub-fx-offer { display: flex; align-items: center; gap: var(--space-4); margin-top: var(--space-6); padding: var(--space-4) var(--space-5);
  background: var(--bg-surface); border: 1px solid var(--border-soft); border-radius: var(--radius-lg); }
.hub-fx-offer-text { flex: 1; min-width: 0; }
.hub-fx-offer-title { font-size: var(--text-lg); font-weight: var(--weight-medium); color: var(--text-primary); overflow-wrap: anywhere; }
.hub-fx-offer .hub-fx-where { margin-top: 2px; font-size: var(--text-sm); }
.hub-fx-idle .hub-fx-input { margin-top: var(--space-6); }
.hub-fx-matches { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; max-width: 420px; }
.hub-fx-matches .hub-fx-hint { font-size: var(--text-md); margin: var(--space-1) 0 0; }
.hub-fx-match { width: 100%; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; text-align: left; border: 0; background: transparent; cursor: pointer;
  border-radius: var(--radius-md); padding: var(--space-2) var(--space-3); font: inherit; color: var(--text-primary); transition: background-color var(--dur-fast) var(--ease); }
.hub-fx-match:hover, .hub-fx-match:focus-visible { background: var(--bg-surface-2); }
.hub-fx-match-title { font-size: var(--text-md); font-weight: var(--weight-medium); }
.hub-fx-digest-slot { margin-top: var(--space-8); }
.hub-fx-digest-slot:empty { display: none; }
.hub-fx-match-where { font-size: var(--text-sm); color: var(--text-secondary); }

.hub-fx-error { margin-top: var(--space-4); padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); background: var(--danger-dim); color: var(--text-primary); font-size: var(--text-md); }
.hub-fx-error:empty { display: none; }
`;

  static ensure(doc = document) {
    if (!doc || doc.getElementById(FocusStyles.STYLE_ID)) return;
    const style = doc.createElement('style');
    style.id = FocusStyles.STYLE_ID;
    style.textContent = FocusStyles.CSS;
    (doc.head || doc.documentElement).appendChild(style);
  }
}

export default class WorkLogStyles {
  static STYLE_ID = 'hub-worklog-page-styles';

  static CSS = `
.hub-wl { flex: 1; min-height: 0; height: 100%; display: flex; flex-direction: column; border: 1px solid var(--hub-border); border-radius: var(--radius-lg); background: var(--bg-surface); overflow: hidden; }
.hub-wl-head { display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap; padding: var(--space-4) var(--space-5) var(--space-2); }
.hub-wl-title { margin: 0; font-size: var(--text-xl); font-weight: var(--weight-semibold); line-height: var(--leading-tight); }
.hub-wl-range { color: var(--hub-dim); font-size: var(--text-sm); }
.hub-wl-notice { min-height: 18px; padding: 0 var(--space-5); font-size: var(--text-sm); color: var(--hub-dim); }
.hub-wl-notice.is-error { color: var(--hub-bad); }
.hub-wl-body { flex: 1; min-height: 0; overflow-y: auto; padding: 0 var(--space-5) var(--space-6); }
.hub-wl-column { max-width: 860px; }

.hub-wl-group { margin-top: var(--space-5); }
.hub-wl-group:first-child { margin-top: var(--space-2); }
.hub-wl-group-head { display: flex; align-items: center; gap: var(--space-2); margin: 0 0 var(--space-1); font-size: var(--text-lg); font-weight: var(--weight-semibold); color: var(--hub-text); }
.hub-wl-group-sub { color: var(--hub-dim); font-size: var(--text-sm); font-weight: var(--weight-regular); }
.hub-wl-day { padding: var(--space-3) 0 var(--space-1); color: var(--hub-dim); font-size: var(--text-sm); font-weight: var(--weight-semibold); }
.hub-wl-group > .hub-wl-day:first-of-type { padding-top: var(--space-1); }
.hub-wl-day-head { padding: var(--space-4) 0 var(--space-1); color: var(--hub-text); font-size: var(--text-lg); font-weight: var(--weight-semibold); }
.hub-wl-days > .hub-wl-day-head:first-child { padding-top: var(--space-2); }
.hub-wl-empty { color: var(--hub-dim); font-size: var(--text-sm); padding: var(--space-1) 0 var(--space-2); }
.hub-wl-quiet { padding-top: var(--space-4); color: var(--hub-muted); }

.hub-wl-entry { display: grid; grid-template-columns: 56px minmax(0, 1fr) auto; column-gap: var(--space-3); padding: 6px 0; border-bottom: 1px solid var(--hub-border); }
.hub-wl-entry:last-child { border-bottom: 0; }
.hub-wl-entry.has-date { grid-template-columns: 112px minmax(0, 1fr) auto; }
.hub-wl-time { color: var(--hub-muted); font-size: var(--text-xs); line-height: 20px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.hub-wl-what { font-size: var(--text-md); line-height: 20px; color: var(--hub-text); min-width: 0; overflow-wrap: anywhere; }
.hub-wl-detail { grid-column: 2 / 3; color: var(--hub-dim); font-size: var(--text-sm); margin-top: 2px; overflow-wrap: anywhere;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.hub-wl-side { display: flex; align-items: center; gap: var(--space-2); align-self: start; padding-top: 1px; }
.hub-wl-tag { display: inline-flex; align-items: center; gap: 5px; border-radius: var(--radius-sm); padding: 0 6px; font-size: var(--text-xs); line-height: 18px;
  background: var(--hub-active); color: var(--hub-dim); white-space: nowrap; }
.hub-wl-swatch { display: inline-block; width: 8px; height: 8px; border-radius: 2px; flex: 0 0 auto; background: var(--hub-muted); }

.hub-wl-handoffs { margin: var(--space-1) 0 var(--space-3); }
.hub-wl-handoffs-title { color: var(--hub-dim); font-size: var(--text-sm); font-weight: var(--weight-semibold); padding: var(--space-1) 0; }
.hub-wl-handoff { display: grid; grid-template-columns: 160px minmax(0, 1fr) auto; column-gap: var(--space-3); padding: 4px 0; border-bottom: 1px solid var(--hub-border); font-size: var(--text-sm); }
.hub-wl-handoff:last-child { border-bottom: 0; }
.hub-wl-handoff-who { font-weight: var(--weight-medium); color: var(--hub-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hub-wl-handoff-task { color: var(--hub-dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hub-wl-handoff-outcome { color: var(--hub-dim); white-space: nowrap; }
.hub-wl-handoff-outcome.is-overdue { color: var(--hub-warn); }

.hub-wl-foot { display: flex; justify-content: center; padding: var(--space-4) 0 0; }

@media (max-width: 640px) {
  .hub-wl-head, .hub-wl-notice { padding-left: var(--space-3); padding-right: var(--space-3); }
  .hub-wl-body { padding: 0 var(--space-3) var(--space-5); }
  .hub-wl-title { font-size: var(--text-lg); }
  .hub-wl-entry, .hub-wl-entry.has-date { grid-template-columns: minmax(0, 1fr) auto; }
  .hub-wl-time { grid-column: 1 / 3; }
  .hub-wl-detail { grid-column: 1 / 3; }
  .hub-wl-handoff { grid-template-columns: minmax(0, 1fr) auto; }
  .hub-wl-handoff-task { grid-column: 1 / 3; grid-row: 2; }
}
`;

  static ensure(doc = document) {
    if (!doc || doc.getElementById(WorkLogStyles.STYLE_ID)) return;
    const style = doc.createElement('style');
    style.id = WorkLogStyles.STYLE_ID;
    style.textContent = WorkLogStyles.CSS;
    (doc.head || doc.documentElement).appendChild(style);
  }
}

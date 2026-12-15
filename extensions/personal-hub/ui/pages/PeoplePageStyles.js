export default class PeoplePageStyles {
  static STYLE_ID = 'hub-people-page-styles';

  static CSS = `
.hub-pp { flex: 1; min-height: 0; height: 100%; display: flex; flex-direction: row; border: 1px solid var(--hub-border); border-radius: var(--radius-lg); background: var(--bg-surface); overflow: hidden; }
.hub-pp-index { flex: 0 0 280px; display: flex; flex-direction: column; min-height: 0; border-right: 1px solid var(--hub-border); }
.hub-pp-search { padding: var(--space-3); border-bottom: 1px solid var(--hub-border); display: flex; flex-direction: column; gap: var(--space-2); }
.hub-pp-input, .hub-pp-select { height: 28px; border: 1px solid var(--hub-border); background: var(--hub-input); color: var(--hub-text); border-radius: var(--radius-md);
  padding: 0 var(--space-2); font: inherit; font-size: var(--text-sm); min-width: 0; }
.hub-pp-input:focus, .hub-pp-select:focus { outline: none; border-color: var(--hub-accent); }
.hub-pp-select option { background: var(--hub-pop); color: var(--hub-text); }
.hub-pp-list { flex: 1; min-height: 0; overflow-y: auto; padding: var(--space-1) 0 var(--space-3); }
.hub-pp-group { padding: var(--space-3) var(--space-3) var(--space-1); color: var(--hub-muted); font-size: var(--text-xs); font-weight: var(--weight-semibold); }
.hub-pp-row { display: flex; align-items: center; gap: var(--space-2); width: 100%; border: 0; background: transparent; color: var(--hub-text); text-align: left; cursor: pointer;
  font: inherit; padding: 6px var(--space-3); border-radius: 0; transition: background-color var(--hub-fast); }
.hub-pp-row:hover { background: var(--hub-hover); }
.hub-pp-row.is-on { background: var(--hub-selected); }
.hub-pp-row:focus-visible { outline: none; box-shadow: inset var(--focus-ring); }
.hub-pp-row-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.hub-pp-row-name { font-size: var(--text-sm); font-weight: var(--weight-medium); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hub-pp-row-meta { font-size: var(--text-xs); color: var(--hub-dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hub-pp-empty { color: var(--hub-dim); font-size: var(--text-sm); padding: var(--space-3); }

.hub-pp-detail { flex: 1; min-width: 0; min-height: 0; overflow-y: auto; }
.hub-pp-notice { min-height: 18px; padding: var(--space-2) var(--space-5) 0; font-size: var(--text-sm); color: var(--hub-dim); }
.hub-pp-notice.is-error { color: var(--hub-bad); }
.hub-pp-blank { color: var(--hub-dim); padding: var(--space-8, 48px) var(--space-6); max-width: 520px; font-size: var(--text-md); }
.hub-pp-blank h2 { margin: 0 0 var(--space-2); color: var(--hub-text); font-size: var(--text-lg); font-weight: var(--weight-semibold); }
.hub-pp-view { padding: var(--space-2) var(--space-5) var(--space-6); max-width: 1100px; }
.hub-pp-split { display: flex; gap: var(--space-5); align-items: flex-start; }
.hub-pp-main { flex: 1 1 auto; min-width: 0; }
.hub-pp-aside { flex: 0 0 320px; position: sticky; top: var(--space-2); }
.hub-pp-head { display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap; }
.hub-pp-name { margin: 0; font-size: var(--text-xl); font-weight: var(--weight-semibold); line-height: var(--leading-tight); }
.hub-pp-name-input { font-size: var(--text-lg); height: 34px; width: min(360px, 100%); }
.hub-pp-sub { color: var(--hub-dim); font-size: var(--text-sm); margin-top: 2px; }
.hub-pp-head .hub-pp-select { max-width: 200px; margin-left: auto; }
.hub-pp-section { margin-top: var(--space-5); }
.hub-pp-section-head { display: flex; align-items: center; gap: var(--space-2); margin-bottom: var(--space-2); }
.hub-pp-section-title { margin: 0; font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--hub-text); }
.hub-pp-note { color: var(--hub-muted); font-size: var(--text-xs); }
.hub-pp-line { display: flex; align-items: center; gap: var(--space-2); padding: 5px 0; border-bottom: 1px solid var(--hub-border); flex-wrap: wrap; font-size: var(--text-sm); }
.hub-pp-line:last-child { border-bottom: 0; }
.hub-pp-line .hub-pp-grow { flex: 1; min-width: 120px; }
.hub-pp-line .hub-pp-input { flex: 0 1 auto; }
.hub-pp-role { width: 180px; }
.hub-pp-date { width: 132px; }
.hub-pp-adder { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; margin-top: var(--space-2); }
.hub-pp-swatch { display: inline-block; width: 8px; height: 8px; border-radius: 2px; flex: 0 0 auto; background: var(--hub-muted); }
.hub-pp-tag { display: inline-flex; align-items: center; gap: 5px; border-radius: var(--radius-sm); padding: 0 6px; font-size: var(--text-xs); line-height: 18px;
  background: var(--hub-active); color: var(--hub-dim); white-space: nowrap; }
.hub-pp-check { display: inline-flex; align-items: center; gap: 4px; font-size: var(--text-xs); color: var(--hub-dim); }
.hub-pp-link { border: 0; background: transparent; padding: 0; font: inherit; color: var(--hub-text); cursor: pointer; text-decoration: underline;
  text-decoration-color: var(--hub-border-strong); text-underline-offset: 2px; }
.hub-pp-link:hover { text-decoration-color: currentColor; }
.hub-pp-identity { display: flex; flex-direction: column; min-width: 0; }
.hub-pp-identity-handle { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hub-pp-identity-meta { color: var(--hub-muted); font-size: var(--text-xs); }
/* The wrapper a nested list needs (tags, messages, a line's error), out of the layout. */
.hub-pp-contents { display: contents; }
.hub-pp-line > .hub-pp-contents > .hub-error { flex-basis: 100%; padding: 0; }
.hub-pp-about .ext-hub-profile { margin: 0 !important; }
.hub-pp-about .ext-form-row-inline, .hub-pp-rules .ext-form-row-inline { display: flex; gap: var(--space-2); align-items: center; }
.hub-pp-about .ext-form-row-inline > .luma-field-input, .hub-pp-about .ext-form-row-inline > .luma-field-select,
.hub-pp-rules .ext-form-row-inline > .luma-field-input { flex: 1; min-width: 0; }
.hub-pp-about .ext-mt-8, .hub-pp-rules .ext-mt-8 { margin-top: var(--space-2); }
.hub-pp-rules .ext-mb-8 { margin-bottom: var(--space-2); }
.hub-pp-rules .luma-section-label, .hub-pp-rules > #ext-hub-ctxSection > .luma-field-help { display: none; }
.hub-pp-card { border: 1px solid var(--hub-border); border-radius: var(--radius-md); background: var(--hub-sunken); padding: var(--space-3); font-size: var(--text-sm); }
.hub-pp-card-head { font-weight: var(--weight-medium); margin-bottom: 4px; }

.hub-pp-graph { border: 1px solid var(--hub-border); border-radius: var(--radius-md); background: var(--hub-sunken); }
.hub-pp-graph svg { display: block; width: 320px; height: 230px; }
.hub-pp-graph .gn { cursor: pointer; }
.hub-pp-graph .gn.is-center { cursor: default; }
.hub-pp-graph .gn:hover .gl { fill: var(--hub-text); }
.hub-pp-graph .gl { fill: var(--hub-dim); font-size: 11px; font-family: var(--font-sans); }
.hub-pp-graph .gn.is-center .gl { fill: var(--hub-text); font-weight: 600; }
.hub-pp-graph .ge { stroke: var(--hub-border-strong); }
.hub-pp-graph .ge.k-seen { stroke-dasharray: 2 3; }
.hub-pp-graph .ge.k-described { stroke-dasharray: 5 3; }
.hub-pp-graph .ge.k-relation { stroke: var(--hub-dim); }
.hub-pp-graph .gel { fill: var(--hub-muted); font-size: 10px; font-family: var(--font-sans); }
.hub-pp-graph-key { display: flex; gap: var(--space-3); padding: 0 var(--space-3) var(--space-2); color: var(--hub-muted); font-size: var(--text-xs); }

.hub-pp-tl-bar { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; margin-bottom: var(--space-2); }
.hub-pp-day { display: inline-flex; align-items: center; gap: var(--space-2); }
.hub-pp-day-label { color: var(--hub-dim); font-size: var(--text-sm); white-space: nowrap; }
.hub-pp-tl-day { padding: var(--space-3) 0 var(--space-1); color: var(--hub-dim); font-size: var(--text-xs); font-weight: var(--weight-semibold); }
.hub-pp-entry { border-bottom: 1px solid var(--hub-border); padding: 6px 0; }
.hub-pp-entry-top { display: flex; align-items: center; gap: 6px; min-width: 0; cursor: pointer; }
.hub-pp-entry-time { color: var(--hub-muted); font-size: var(--text-xs); width: 64px; flex: 0 0 auto; white-space: nowrap; font-variant-numeric: tabular-nums; }
.hub-pp-entry-title { font-weight: var(--weight-medium); font-size: var(--text-sm); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; flex: 1; }
.hub-pp-entry-from { color: var(--hub-dim); font-size: var(--text-xs); margin: 2px 0 0 70px; }
.hub-pp-entry-text { color: var(--hub-dim); font-size: var(--text-sm); margin: 2px 0 0 70px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.hub-pp-entry-more { margin: 6px 0 2px 70px; display: flex; flex-direction: column; gap: 4px; }
.hub-pp-msg { font-size: var(--text-sm); color: var(--hub-text); white-space: pre-wrap; overflow-wrap: anywhere; }
.hub-pp-msg-at { color: var(--hub-muted); font-size: var(--text-xs); margin-right: 6px; }
.hub-pp-entry-actions { display: flex; gap: 2px; }
.hub-pp-tl-foot { display: flex; justify-content: center; padding: var(--space-3) 0; }

/* Activity or Details, under the head. */
.hub-pp-switch { flex: 0 0 auto; }
.hub-pp-pane { margin-top: var(--space-3); }
.hub-pp-pane[hidden] { display: none; }
.hub-pp-back { display: none; }

/* A phone (the Dashboard mirrored to it, or a narrow window): the list and the open detail take turns, with a
   way back; the graph shows with Details only, so Activity starts right under the name. */
@media (max-width: 640px) {
  .hub-pp-index { flex: 1 1 auto; border-right: 0; }
  .hub-pp.has-open .hub-pp-index { display: none; }
  .hub-pp:not(.has-open) .hub-pp-detail { display: none; }
  .hub-pp-back { display: inline-flex; margin: var(--space-2) var(--space-3) 0; }
  .hub-pp-notice { padding: var(--space-1) var(--space-3) 0; }
  .hub-pp-view { padding: var(--space-1) var(--space-3) var(--space-5); }
  .hub-pp-split { flex-direction: column; gap: var(--space-3); }
  .hub-pp-main { width: 100%; }
  .hub-pp-aside { flex: none; width: 100%; position: static; }
  .hub-pp-graph svg { width: 100%; height: auto; }
  .hub-pp-view:has(.hub-pp-pane[data-pane="activity"]:not([hidden])) .hub-pp-aside { display: none; }
  .hub-pp-name { font-size: var(--text-lg); }
  .hub-pp-section-head { flex-wrap: wrap; }
  .hub-pp-head .hub-pp-select { max-width: none; margin-left: 0; width: 100%; }
  .hub-pp-line .hub-pp-role, .hub-pp-adder .hub-pp-role { width: 100%; }
  .hub-pp-line .hub-pp-select { max-width: 100%; }
  .hub-pp-entry-top { flex-wrap: wrap; row-gap: 2px; }
  .hub-pp-entry-time { width: auto; }
  .hub-pp-entry-from, .hub-pp-entry-text, .hub-pp-entry-more { margin-left: 0; }
  .hub-pp-tl-bar .hub-spacer { display: none; }
}
`;

  static ensure(doc = document) {
    if (!doc || doc.getElementById(PeoplePageStyles.STYLE_ID)) return;
    const style = doc.createElement('style');
    style.id = PeoplePageStyles.STYLE_ID;
    style.textContent = PeoplePageStyles.CSS;
    (doc.head || doc.documentElement).appendChild(style);
  }
}

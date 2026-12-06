import HtmlEscaper from '../../../core/llm-server/ui/js/format/HtmlEscaper.js';

export default class SiteSetupIslandHtml {
  static PILL_WIDTH = 344;
  static CARD_WIDTH = 444;
  static PLAN_CHROME = 150;
  static PLAN_BODY_MIN = 80;
  static PLAN_BODY_MAX = 460;
  static DEFAULT_ROOM = 700;

  static CLOSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  static STOP_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
  static LINK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><path d="M8 12h8"/></svg>';

  static PAD_TOP = 10;
  static PAD_BOTTOM = 16;
  static PILL_HEIGHT = 44;
  static PILL_VIEW_HEIGHT = SiteSetupIslandHtml.PAD_TOP + SiteSetupIslandHtml.PILL_HEIGHT + SiteSetupIslandHtml.PAD_BOTTOM;
  static STYLE = '<style>'
    + `.bd-setup { padding: ${SiteSetupIslandHtml.PAD_TOP}px 14px ${SiteSetupIslandHtml.PAD_BOTTOM}px; }`
    + '.bd-setup-surface { background: var(--surface-pop); box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.06); color: var(--text-primary); }'
    + `.bd-setup-pill { display: flex; align-items: center; gap: var(--space-2); height: ${SiteSetupIslandHtml.PILL_HEIGHT}px; padding: 0 6px 0 14px; border-radius: 22px; box-sizing: border-box; }`
    + '.bd-setup-mark { flex: none; width: 16px; height: 16px; color: var(--accent); }'
    + '.bd-setup-mark svg { width: 16px; height: 16px; display: block; }'
    + '.bd-setup-spin { flex: none; width: 14px; height: 14px; border-radius: 50%; color: var(--accent); background: conic-gradient(from 0deg, transparent 0 25%, currentColor);'
    + ' -webkit-mask: radial-gradient(circle, transparent 4.5px, #000 5px); mask: radial-gradient(circle, transparent 4.5px, #000 5px); animation: bd-setup-rot .9s linear infinite; }'
    + '@keyframes bd-setup-rot { to { transform: rotate(360deg); } }'
    + '@media (prefers-reduced-motion: reduce) { .bd-setup-spin { animation-duration: 2.4s; } }'
    + '.bd-setup-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; justify-content: center; text-align: left; }'
    + '.bd-setup-title { font-size: var(--text-md); font-weight: 600; line-height: 17px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }'
    + '.bd-setup-detail { font-size: var(--text-sm); line-height: 15px; color: var(--text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }'
    + '.bd-setup-detail:empty { display: none; }'
    + '.bd-setup button { font-family: var(--font-sans); cursor: pointer; }'
    + '.bd-setup-open { all: unset; flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: var(--space-2); height: 100%; cursor: pointer; }'
    + '.bd-setup-icon { all: unset; flex: none; width: 32px; height: 32px; border-radius: 16px; display: flex; align-items: center; justify-content: center; color: var(--text-secondary); cursor: pointer; }'
    + '.bd-setup-icon svg { width: 16px; height: 16px; }'
    + '.bd-setup-icon:hover { background: var(--bg-elevated); color: var(--text-primary); }'
    + '.bd-setup-card { padding: 14px 16px; border-radius: var(--radius-xl); }'
    + '.bd-setup-card .bd-setup-title { white-space: normal; margin-bottom: 4px; }'
    + '.bd-setup-source { font-size: var(--text-xs); color: var(--text-muted); margin-bottom: 8px; }'
    + '.bd-setup-body { font-size: var(--text-sm); line-height: 1.45; color: var(--text-secondary); max-height: 300px; overflow-y: auto; user-select: text; }'
    + '.bd-setup-body p { margin: 0 0 8px; }'
    + '.bd-setup-body ol { margin: 0 0 8px; padding-left: 20px; color: var(--text-primary); }'
    + '.bd-setup-body li { margin-bottom: 4px; }'
    + '.bd-setup-warning { margin: 0 0 8px; padding: 8px 10px; border-radius: var(--radius-md); background: var(--warning-dim); color: var(--text-primary); }'
    + '.bd-setup-failed .bd-setup-title { color: var(--danger); }'
    + '.bd-setup-failed.bd-setup-surface { background: linear-gradient(var(--danger-dim), var(--danger-dim)), var(--surface-pop); }'
    + '.bd-setup-asking { animation: bd-setup-ask 2.4s ease-in-out infinite; }'
    + '@keyframes bd-setup-ask { 0%, 100% { box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(245, 144, 52, 0.45); } 50% { box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35), 0 0 0 2px rgba(255, 176, 107, 0.95), 0 0 9px rgba(245, 144, 52, 0.55); } }'
    + '.bd-setup-entry { display: flex; gap: 6px; margin-top: 2px; }'
    + '.bd-setup-entry-label { display: block; margin: 0 0 4px; font-size: var(--text-xs); color: var(--text-muted); }'
    + '.bd-setup-input { flex: 1 1 auto; min-width: 0; height: 30px; box-sizing: border-box; padding: 0 10px; font-family: var(--font-sans); font-size: var(--text-sm); color: var(--text-primary); background: var(--bg-surface-2); border: 1px solid var(--border-strong); border-radius: var(--radius-md); outline: none; }'
    + '.bd-setup-input:focus { border-color: var(--accent); }'
    + '.bd-setup-entry button { flex: none; height: 30px; padding: 0 12px; font-size: var(--text-sm); border-radius: var(--radius-md); background: transparent; border: 1px solid var(--border-strong); color: var(--text-primary); }'
    + '.bd-setup-entry button:hover { background: var(--bg-elevated); }'
    + '.bd-setup-actions { display: flex; gap: 6px; margin-top: 10px; }'
    + '.bd-setup-actions button { flex: 1; height: 30px; padding: 0 10px; font-size: var(--text-sm); border-radius: var(--radius-md); background: transparent; border: 1px solid var(--border-strong); color: var(--text-primary); }'
    + '.bd-setup-actions button:hover { background: var(--bg-elevated); }'
    + '.bd-setup-actions button.bd-setup-primary { border-color: var(--accent); color: var(--accent); }'
    + '</style>';

  static render(state, expanded, room = SiteSetupIslandHtml.DEFAULT_ROOM) {
    const view = SiteSetupIslandHtml._view(state, expanded, room);
    return { ...view, html: `${SiteSetupIslandHtml.STYLE}<div class="bd-setup">${view.html}</div>` };
  }

  static _view(state, expanded, room) {
    switch (state.phase) {
      case 'running': return SiteSetupIslandHtml._running(state);
      case 'needs-user': return SiteSetupIslandHtml._needsUser(state);
      case 'done': return SiteSetupIslandHtml._done(state);
      case 'failed': return SiteSetupIslandHtml._failed(state);
      default: return expanded ? SiteSetupIslandHtml._plan(state, room) : SiteSetupIslandHtml._pill(state);
    }
  }

  static _pill(state) {
    const esc = HtmlEscaper.escape;
    const html = `<div class="bd-setup-surface bd-setup-pill" role="status">`
      + `<button class="bd-setup-open" data-bd-action="setup-open" title="See what this does">`
      + `<span class="bd-setup-mark">${SiteSetupIslandHtml.LINK_ICON}</span>`
      + `<span class="bd-setup-text"><span class="bd-setup-title">${esc(state.label)}</span><span class="bd-setup-detail">${esc(state.source || '')}</span></span></button>`
      + SiteSetupIslandHtml._iconButton('setup-dismiss', 'Dismiss', SiteSetupIslandHtml.CLOSE_ICON)
      + '</div>';
    return SiteSetupIslandHtml._sized(html, SiteSetupIslandHtml.PILL_WIDTH, SiteSetupIslandHtml.PILL_VIEW_HEIGHT);
  }

  static _plan(state, room) {
    const bodyMax = Math.max(SiteSetupIslandHtml.PLAN_BODY_MIN, Math.min(SiteSetupIslandHtml.PLAN_BODY_MAX, room - SiteSetupIslandHtml.PLAN_CHROME));
    const esc = HtmlEscaper.escape;
    const plan = state.plan || {};
    const steps = (plan.steps || []).map((step) => `<li>${esc(step)}</li>`).join('');
    const warnings = (plan.warnings || []).map((text) => `<div class="bd-setup-warning">${esc(text)}</div>`).join('');
    const html = '<div class="bd-setup-surface bd-setup-card" role="dialog" aria-label="Setup steps">'
      + `<div class="bd-setup-title">${esc(state.label)}</div>`
      + (state.source ? `<div class="bd-setup-source">Offered by ${esc(state.source)}</div>` : '')
      + `<div class="bd-setup-body" style="max-height: ${bodyMax}px">`
      + (plan.summary ? `<p>${esc(plan.summary)}</p>` : '')
      + (steps ? `<ol>${steps}</ol>` : '')
      + warnings
      + SiteSetupIslandHtml._modelLine(state.model)
      + '</div><div class="bd-setup-actions">'
      + SiteSetupIslandHtml._button('setup-start', 'Start', true)
      + SiteSetupIslandHtml._button('setup-collapse', 'Not now')
      + SiteSetupIslandHtml._button('setup-dismiss', "Don't offer here")
      + '</div></div>';
    return SiteSetupIslandHtml._sized(html, SiteSetupIslandHtml.CARD_WIDTH, 320, bodyMax + SiteSetupIslandHtml.PLAN_CHROME);
  }

  static _modelLine(model) {
    if (!model) return '';
    const name = HtmlEscaper.escape(model.label);
    return model.remote
      ? `<p>Carried out by ${name}, which runs outside this computer: what it reads on the page is sent to it.</p>`
      : `<p>Carried out by ${name} on this computer.</p>`;
  }

  static _running(state) {
    const esc = HtmlEscaper.escape;
    const html = '<div class="bd-setup-surface bd-setup-pill" role="status">'
      + '<span class="bd-setup-spin"></span>'
      + `<span class="bd-setup-text"><span class="bd-setup-title">${esc(state.label)}</span><span class="bd-setup-detail">${esc(state.activity || 'Working')}</span></span>`
      + SiteSetupIslandHtml._iconButton('setup-stop', 'Stop', SiteSetupIslandHtml.STOP_ICON)
      + '</div>';
    return SiteSetupIslandHtml._sized(html, SiteSetupIslandHtml.PILL_WIDTH, SiteSetupIslandHtml.PILL_VIEW_HEIGHT);
  }

  static _needsUser(state) {
    const esc = HtmlEscaper.escape;
    const html = '<div class="bd-setup-surface bd-setup-card bd-setup-asking" role="alert">'
      + '<div class="bd-setup-title">Your turn</div>'
      + '<div class="bd-setup-body">'
      + (state.message ? `<div class="bd-setup-warning">${esc(state.message)}</div>` : '')
      + `<p>${esc(state.question || '')}</p>`
      + SiteSetupIslandHtml._entry(state.input)
      + '</div><div class="bd-setup-actions">'
      + SiteSetupIslandHtml._button('setup-continue', "I'm there, continue", true)
      + SiteSetupIslandHtml._button('setup-stop', 'Exit')
      + '</div></div>';
    return { ...SiteSetupIslandHtml._sized(html, SiteSetupIslandHtml.CARD_WIDTH, state.input ? 210 : 150, 380), focusable: !!state.input };
  }

  static _entry(input) {
    if (!input) return '';
    const esc = HtmlEscaper.escape;
    return (input.label ? `<label class="bd-setup-entry-label">${esc(input.label)}</label>` : '')
      + '<div class="bd-setup-entry">'
      + `<input class="bd-setup-input" type="text" autocomplete="off" spellcheck="false" placeholder="${esc(input.placeholder || '')}" data-bd-submit="setup-submit">`
      + '<button data-bd-action="setup-submit" data-bd-value-from=".bd-setup-input">Submit</button>'
      + '</div>';
  }

  static _done(state) {
    const esc = HtmlEscaper.escape;
    const html = '<div class="bd-setup-surface bd-setup-card" role="status">'
      + `<div class="bd-setup-title">${esc(state.label)}</div>`
      + `<div class="bd-setup-body"><p>${esc(state.message || 'Done.')}</p></div>`
      + `<div class="bd-setup-actions">${SiteSetupIslandHtml._button('setup-close', 'Close')}</div></div>`;
    return SiteSetupIslandHtml._sized(html, SiteSetupIslandHtml.CARD_WIDTH, 140, 320);
  }

  static _failed(state) {
    const esc = HtmlEscaper.escape;
    const html = '<div class="bd-setup-surface bd-setup-card bd-setup-failed" role="alert">'
      + '<div class="bd-setup-title">The setup did not finish</div>'
      + `<div class="bd-setup-body"><p>${esc(state.message || '')}</p></div>`
      + '<div class="bd-setup-actions">'
      + SiteSetupIslandHtml._button('setup-retry', 'Try again', true)
      + SiteSetupIslandHtml._button('setup-close', 'Close')
      + '</div></div>';
    return SiteSetupIslandHtml._sized(html, SiteSetupIslandHtml.CARD_WIDTH, 150, 320);
  }

  static _button(action, label, primary = false) {
    return `<button${primary ? ' class="bd-setup-primary"' : ''} data-bd-action="${action}">${HtmlEscaper.escape(label)}</button>`;
  }

  static _iconButton(action, name, icon) {
    return `<button class="bd-setup-icon" data-bd-action="${action}" title="${name}" aria-label="${name}">${icon}</button>`;
  }

  static _sized(html, width, estHeight, maxHeight = estHeight) {
    return { html, width, estHeight, maxHeight, focusable: false };
  }
}

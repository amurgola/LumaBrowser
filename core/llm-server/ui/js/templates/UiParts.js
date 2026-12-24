import HtmlEscaper from '../format/HtmlEscaper.js';

export default class UiParts {
  static BUTTON_TONES = ['primary', 'ghost', 'danger', 'link'];

  static button({ label, labelProp, labelVar, on, tone, small, attrs, cls, iconHtml, ...hooks }) {
    const classes = ['luma-btn', UiParts.BUTTON_TONES.includes(tone) ? tone : '', small ? 'luma-btn--sm' : '', cls || '']
      .filter(Boolean).join(' ');
    const opening = `<button${UiParts._hooks(hooks)} type="button" class="${classes}"${UiParts._on('click', on)}`;
    const binding = labelVar ? ` res="${labelVar}"` : UiParts._prop(labelProp);
    if (iconHtml) {
      const words = binding ? `<span${binding}></span>` : (label ? `<span>${HtmlEscaper.escape(label)}</span>` : '');
      return `${opening}${UiParts._attrs(attrs)}>${iconHtml}${words}</button>`;
    }
    return `${opening}${binding}${UiParts._attrs(attrs)}>${binding ? '' : HtmlEscaper.escape(label)}</button>`;
  }

  static iconButton({ iconHtml, name, on, attrs, cls, ...hooks }) {
    const escapedName = HtmlEscaper.escape(name);
    return `<button${UiParts._hooks(hooks)} type="button" class="luma-icon-btn luma-icon-btn--sq${cls ? ` ${cls}` : ''}" title="${escapedName}" `
      + `aria-label="${escapedName}"${UiParts._on('click', on)}${UiParts._attrs(attrs)}>${iconHtml}</button>`;
  }

  static switch(prop, { name, title, on, attrs } = {}) {
    const tooltip = title || name;
    return `<label class="luma-switch"${tooltip ? ` title="${HtmlEscaper.escape(tooltip)}"` : ''}>`
      + `<input type="checkbox" res-prop="${prop}"${name ? ` aria-label="${HtmlEscaper.escape(name)}"` : ''}`
      + `${UiParts._on('change', on)}${UiParts._attrs(attrs)}><span class="luma-switch-track"></span></label>`;
  }

  static check(prop, { label, labelProp, on, attrs, cls, ...hooks } = {}) {
    return `<label${UiParts._hooks(hooks)} class="luma-check${cls ? ` ${cls}` : ''}"><input type="checkbox" res-prop="${prop}"${UiParts._on('change', on)}${UiParts._attrs(attrs)}>`
      + `<span${UiParts._prop(labelProp)}>${labelProp ? '' : HtmlEscaper.escape(label)}</span></label>`;
  }

  static badge(prop, toneExpr, attrs) {
    return `<span class="luma-badge" res-prop="${prop}"${UiParts._style(toneExpr)}${UiParts._attrs(attrs)}></span>`;
  }

  static dot(toneExpr, titleExpr) {
    return `<span class="luma-dot"${UiParts._style(toneExpr)}${titleExpr ? UiParts._attrs(`title: ${titleExpr}`) : ''}></span>`;
  }

  static chip(prop) {
    return `<span class="luma-chip" res-prop="${prop}"></span>`;
  }

  static progress(percentExpr, { indeterminateExpr, cls, shownExpr } = {}) {
    return `<div class="luma-progress${cls ? ` ${cls}` : ''}" role="progressbar" aria-valuemin="0" aria-valuemax="100"`
      + `${shownExpr ? ` res-display="${HtmlEscaper.escape(shownExpr)}"` : ''}`
      + `${indeterminateExpr ? UiParts._style(`${indeterminateExpr} ? 'indeterminate' : ''`) : ''}`
      + `${UiParts._attrs(`'aria-valuenow': Math.round(${percentExpr})`)}>`
      + `<div class="luma-progress-fill"${UiParts._attrs(`style: 'width:' + Math.max(0, Math.min(100, ${percentExpr})) + '%'`)}></div></div>`;
  }

  static choice({ on, selectedExpr, cls, extra }) {
    return `<button type="button" class="luma-choice${cls ? ` ${cls}` : ''}"${UiParts._on('click', on)}`
      + `${UiParts._style(`${selectedExpr} ? 'sel' : ''`)}><b res-prop="title"></b><span res-prop="desc"></span>${extra || ''}</button>`;
  }

  static spinner({ large, cls } = {}) {
    return `<span class="luma-spinner${large ? ' luma-spinner--lg' : ''}${cls ? ` ${cls}` : ''}" aria-hidden="true"></span>`;
  }

  static empty(text, { plain } = {}) {
    return `<div class="luma-empty${plain ? ' luma-empty--plain' : ''}">${HtmlEscaper.escape(text)}</div>`;
  }

  static callout(prop, toneExpr) {
    return `<div class="luma-callout" res-prop="${prop}"${UiParts._style(toneExpr)}></div>`;
  }

  static caret({ openExpr, on, name }) {
    const escapedName = HtmlEscaper.escape(name || 'Show more');
    return `<button type="button" class="luma-caret-btn" aria-label="${escapedName}"${UiParts._on('click', on)}`
      + `${UiParts._style(`${openExpr} ? 'is-open' : ''`)}${UiParts._attrs(`'aria-expanded': ${openExpr} ? 'true' : 'false'`)}>`
      + '<span class="luma-caret" aria-hidden="true"></span></button>';
  }

  static _hooks({ id, title, display, style, data, ...unknown }) {
    const stray = Object.keys(unknown);
    if (stray.length) throw new Error(`UiParts: unknown option ${stray.join(', ')}`);
    return (id ? ` id="${id}"` : '')
      + Object.entries(data || {}).map(([name, value]) => ` data-${name}${value === '' ? '' : `="${HtmlEscaper.escape(value)}"`}`).join('')
      + (title ? ` title="${HtmlEscaper.escape(title)}"` : '')
      + (display ? ` res-display="${HtmlEscaper.escape(display)}"` : '')
      + UiParts._style(style);
  }

  static _on(event, handlerName) {
    return handlerName ? ` res-on${event}="res.${handlerName}"` : '';
  }

  static _prop(prop) {
    return prop ? ` res-prop="${prop}"` : '';
  }

  static _style(expression) {
    return expression ? ` res-style="${HtmlEscaper.escape(expression)}"` : '';
  }

  static _attrs(body) {
    return body ? ` res-attr="${HtmlEscaper.escape(`{ ${body} }`)}"` : '';
  }
}

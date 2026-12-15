import HtmlEscaper from '../../../../core/llm-server/ui/js/format/HtmlEscaper.js';

export default class PeopleTemplates {
  static CONTENTS = 'hub-pp-contents';

  static SWATCH = '<span class="hub-pp-swatch" res-display="item.color" res-attr="{ style: \'background:\' + item.color }"></span>';

  static IDENTITY = '<div class="hub-pp-identity hub-pp-grow">'
    + '<span class="hub-pp-identity-handle" res-prop="handle" res-attr="{ title: item.handleTitle || null }"></span>'
    + '<span class="hub-pp-identity-meta" res-prop="meta" res-display="meta" res-attr="{ title: item.metaTitle || null }"></span></div>';

  static MAKE_TIE = '<button class="hub-row-action" title="Tie them to this context, so a role and dates can be added" '
    + 'res-onclick="res.makeTie">Make it a tie</button>';

  static GROUP = '<div class="hub-pp-group" style="padding-left:0" res-prop="text"></div>';

  static ERRORS = `<div class="${PeopleTemplates.CONTENTS}" res-prop="errors" res-use="lineError"></div>`;
  static ERROR_TEMPLATES = { lineError: '<div class="hub-error" role="alert" res-prop="text"></div>' };

  static section({ title, note = '', body, attrs = '' }) {
    const noteHtml = note ? `<span class="hub-pp-note">${HtmlEscaper.escape(note)}</span>` : '';
    return `<section class="hub-pp-section"${attrs ? ` ${attrs}` : ''}><div class="hub-pp-section-head">`
      + `<h3 class="hub-pp-section-title">${HtmlEscaper.escape(title)}</h3>${noteHtml}</div>${body}</section>`;
  }

  static error(err) {
    return [{ key: 'error', text: (err && err.message) || String(err) }];
  }
}

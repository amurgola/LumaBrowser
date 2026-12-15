import HtmlEscaper from '../../../../core/llm-server/ui/js/format/HtmlEscaper.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';

export default class HubSettingsTemplates {
  static host(id) {
    return `<div id="ext-hub-${id}" res-scope></div>`;
  }

  static heading(title, { countVar = '', countId = '' } = {}) {
    const count = countVar ? ` <span class="luma-badge muted" id="ext-hub-${countId}" res="${countVar}"></span>` : '';
    return `<h4 class="luma-section-label">${HtmlEscaper.escape(title)}${count}</h4>`;
  }

  static buttons(buttonsHtml, spacing = 'ext-mt-8') {
    return `<div class="luma-form-actions ext-form-buttons--start ${spacing}">${buttonsHtml}</div>`;
  }

  static button(label, on, { action = '', title = '', id = '', display = '', tone = '', small = true, attrs = '', cls = '' } = {}) {
    const hooks = [id && `id="${id}"`, action && `data-action="${action}"`, title && `title="${HtmlEscaper.escape(title)}"`,
      display && `res-display="${display}"`].filter(Boolean).join(' ');
    const button = UiParts.button({ label, on, tone, small, attrs, cls });
    return hooks ? button.replace('<button ', `<button ${hooks} `) : button;
  }

  static action(id, label, target, { tone = '' } = {}) {
    return { key: id, id, label, target, tone, title: '', disabled: false };
  }

  static badge(label) {
    return { key: String(label), label: String(label), tone: 'muted' };
  }

  static line(kind, text, more = {}) {
    return { key: `${kind}|${text}`, kind, text: String(text), ...more };
  }

  static SWATCH = '<span class="hub-swatch" res-attr="{ style: \'display:inline-block;width:10px;height:10px;border-radius:3px;background:\' + swatch }"></span>';

  static SOURCE_ROW = HubSettingsTemplates._sourceRow({ dot: true });
  static SOURCE_ROW_PLAIN = HubSettingsTemplates._sourceRow({ dot: false });
  static SOURCE_ROW_CALENDAR = HubSettingsTemplates._sourceRow({ dot: true, swatch: true });

  static LINE_META = '<div class="luma-dockpanel-rowmeta" res-prop="text"></div>';

  static INTERVAL_SLOT = '<div style="display:contents" data-interval-slot></div>';

  static TEMPLATES = {
    hubSourceRow: HubSettingsTemplates.SOURCE_ROW,
    'hubSourceRow:plain': HubSettingsTemplates.SOURCE_ROW_PLAIN,
    'hubSourceRow:calendar': HubSettingsTemplates.SOURCE_ROW_CALENDAR,
    hubRowLine: HubSettingsTemplates.LINE_META,
  };

  static _sourceRow({ dot, swatch = false }) {
    return '<div class="luma-dockpanel-row" res-attr="item.attrs"><div class="luma-dockpanel-rowhead">'
      + (dot ? '<span class="luma-dot" res-style="item.dot || \'\'"></span>' : '')
      + (swatch ? HubSettingsTemplates.SWATCH : '')
      + '<span class="luma-dockpanel-rowname" res-prop="name"></span>'
      + '<span style="display:contents" res-prop="badges" res-use="badge"></span>'
      + '<span class="luma-dockpanel-rowactions" res-prop="actions" res-use="action"></span></div>'
      + '<div style="display:contents" res-prop="lines" res-use="hubRowLine" res-use-by="kind"></div></div>';
  }
}

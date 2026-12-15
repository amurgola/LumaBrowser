import HtmlEscaper from '../../../core/llm-server/ui/js/format/HtmlEscaper.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class SettingsListTemplates {
  static RECORD_BUTTON = 'gs-copy-btn';
  static TABLE_BUTTON = 'gs-action-btn';

  static button({ label, labelProp, on, attrs, table = false }) {
    return UiParts.button({ label, labelProp, on, attrs, cls: SettingsListTemplates._buttonClass(table) });
  }

  static empty(text) {
    return `<div class="gs-list-empty">${HtmlEscaper.escape(text)}</div>`;
  }

  static action(id, label, target, { title = '', disabled = false } = {}) {
    return { key: id, id, label, target, title, disabled };
  }

  static meta(text, title = '') {
    return { key: `${title}|${text}`, text, title };
  }

  static ACTION = SettingsListTemplates._actionTemplate(false);
  static TABLE_ACTION = SettingsListTemplates._actionTemplate(true);

  static META = '<span class="gs-item-meta" res-prop="text" res-attr="{ title: item.title || null }"></span>';

  static RECORD = '<div class="gs-item-card gs-item-row" res-style="item.dim ? \'is-revoked\' : \'\'">'
    + '<span class="gs-item-main" res-prop="title"></span>'
    + '<span class="gs-item-slot" res-prop="metas" res-use="settingsMeta"></span>'
    + '<span class="gs-item-slot" res-prop="actions" res-use="settingsAction"></span></div>';

  static TEMPLATES = {
    settingsRecord: SettingsListTemplates.RECORD,
    settingsMeta: SettingsListTemplates.META,
    settingsAction: SettingsListTemplates.ACTION,
    settingsTableAction: SettingsListTemplates.TABLE_ACTION,
  };

  static _buttonClass(table) {
    return table ? SettingsListTemplates.TABLE_BUTTON : SettingsListTemplates.RECORD_BUTTON;
  }

  static _actionTemplate(table) {
    return `<button type="button" class="luma-btn ${SettingsListTemplates._buttonClass(table)}" res-prop="label" `
      + 'res-onclick="res.action" res-attr="{ title: item.title || null, disabled: item.disabled === true, \'data-action\': item.id }"></button>';
  }
}

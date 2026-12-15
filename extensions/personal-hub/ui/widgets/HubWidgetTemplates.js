import HtmlEscaper from '../../../../core/llm-server/ui/js/format/HtmlEscaper.js';
import TaskChrome from './TaskChrome.js';

export default class HubWidgetTemplates {
  static ERROR_LINE = '<div class="hub-error" res="error" res-display="error"></div>';

  static SNAPSHOT = '<div class="hub-snapshot"><div class="hub-snapshot-from" res-prop="from"></div>'
    + '<div class="hub-snapshot-text" res-prop="text"></div></div>';

  static SNAPSHOT_NOTE = '<div class="hub-snapshot is-note" res-prop="text"></div>';

  static SNAPSHOT_TEMPLATES = { snapshot: HubWidgetTemplates.SNAPSHOT, 'snapshot:note': HubWidgetTemplates.SNAPSHOT_NOTE };

  static SNAPSHOT_LIST = '<div res-prop="snapshot" res-use="snapshot" res-use-by="kind"></div>';

  static CONTEXT_TAG = '<span class="hub-wl-tag" res-display="hasContext"><span class="hub-wl-swatch" res-attr="{ style: \'background:\' + item.contextColor }"></span>'
    + '<span res-prop="contextName"></span></span>';

  static contextTagFields(context) {
    return { hasContext: !!context, contextName: context ? context.name : '', contextColor: (context && context.color) || 'var(--hub-muted)' };
  }

  static head(title, rest = '') {
    return `<div class="hub-head"><h2 class="hub-title">${HtmlEscaper.escape(title)}</h2>${rest}</div>`;
  }

  static icon(name) {
    return `<span style="display:inline-flex">${TaskChrome.ICONS[name] || ''}</span>`;
  }

  static settingsButton(on) {
    return `<button class="hub-icon-btn hub-open-settings" title="Hub settings" aria-label="Hub settings" res-onclick="res.${on}">`
      + `${HubWidgetTemplates.icon('settings')}</button>`;
  }

  static closeButton(on) {
    return `<button type="button" class="hub-btn hub-close" title="Close" aria-label="Close" res-onclick="res.${on}">`
      + `${HubWidgetTemplates.icon('close')}</button>`;
  }
}

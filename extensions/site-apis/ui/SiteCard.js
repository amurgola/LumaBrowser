import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import StatusText from './StatusText.js';
import EndpointRow from './EndpointRow.js';

export default class SiteCard {
  static CARD = '<div class="luma-card sapi-site" res-attr="{ \'data-site-id\': id }">'
    + '<div class="luma-card-main">'
    + '<div class="sapi-site-head">'
    + '<span class="sapi-site-name" res-prop="name"></span>'
    + '<span class="luma-badge sapi-site-status" res-prop="pillLabel" res-style="pillTone" res-attr="{ title: pillTitle }"></span>'
    + '</div>'
    + '<div class="sapi-site-origin" res-prop="origin"></div>'
    + '<div class="sapi-site-note" res-display="note" res-prop="note"></div>'
    + '<div class="sapi-actions">'
    + UiParts.button({ label: 'Open tab', on: 'openTab', small: true, cls: 'sapi-open-tab-btn' })
    + UiParts.button({ label: 'Edit in chat', on: 'editSite', small: true, cls: 'sapi-edit-btn' })
    + UiParts.button({ label: 'Delete', on: 'deleteSite', small: true, tone: 'danger', cls: 'sapi-delete-site-btn' })
    + '</div>'
    + '<div class="sapi-endpoints">'
    + '<div class="sapi-endpoint-list" res-prop="endpoints" res-use="sapiEndpoint"></div>'
    + '<div class="luma-empty luma-empty--plain" res-display="!endpoints.length">No endpoints yet. Edit in chat to record one.</div>'
    + '</div>'
    + '</div>'
    + '</div>';

  static TEMPLATES = {
    sapiSite: SiteCard.CARD,
    sapiNoSites: UiParts.empty('No site APIs yet. Click New site API, pick a persisted tab, and record the first endpoint in the builder chat.'),
    ...EndpointRow.TEMPLATES,
  };

  constructor({ invoke, reload }) {
    this._invoke = invoke;
    this._reload = reload;
  }

  static row(site, endpoints) {
    const pill = StatusText.sitePill(site);
    return {
      key: site.id,
      id: site.id,
      name: site.name || '',
      endpointCount: (site.endpoints || []).length,
      pillLabel: pill.label,
      pillTone: pill.cls,
      pillTitle: pill.title,
      origin: site.origin || '',
      note: site.statusNote || '',
      endpoints,
    };
  }

  async showTab(row) {
    try {
      const result = await this._invoke('showSiteTab', row.id);
      if (result && result.success === false) await Dialogs.alert(result.error || 'Could not open the tab.');
      else SiteCard._closeSettings();
    } catch (err) {
      console.error('site-apis: show tab failed:', err);
    }
  }

  async remove(row) {
    const count = row.endpointCount;
    const ok = await Dialogs.confirm(`Delete "${row.name}" with its ${count} endpoint${count === 1 ? '' : 's'} and their run history?`, { okLabel: 'Delete', danger: true });
    if (!ok) return;
    try {
      const result = await this._invoke('deleteSite', row.id);
      if (result && result.success === false) await Dialogs.alert(`Could not delete the site: ${result.error || 'unknown error'}`);
    } catch (err) {
      console.error('site-apis: delete site failed:', err);
    }
    await this._reload();
  }

  static _closeSettings() {
    const modal = document.getElementById('settingsModal');
    if (modal) modal.classList.remove('active');
  }
}

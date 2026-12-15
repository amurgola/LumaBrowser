import Dialogs from '../../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';
import SettingsListTemplates from '../SettingsListTemplates.js';

export default class SharingPeersList {
  static GPUS_TITLE = "Borrow this peer's GPUs for local model runs (llama.cpp RPC). The next server start splits the model across both machines.";
  static UNENCRYPTED_TITLE = 'This host does not offer an encrypted listener. Update the host, then hit Refresh to upgrade.';

  static ROW = '<div class="gs-item-card">'
    + '<div class="gs-item-row">'
    + '<span class="gs-item-main gs-item-title" res-prop="name"></span>'
    + UiParts.check('gpusAttached', { label: 'Attach GPUs', on: 'attachGpus' })
      .replace('<label class="luma-check">', `<label class="luma-check gs-item-meta" title="${SharingPeersList.GPUS_TITLE.replace(/'/g, '&#39;')}" res-display="hasGpus">`)
    + UiParts.switch('enabled', { on: 'enable' }).replace('<label class="luma-switch">', '<label class="luma-switch" title="Use this peer\'s resources">')
    + '<span class="gs-item-slot" res-prop="actions" res-use="settingsAction"></span>'
    + '</div>'
    + '<div class="gs-item-details">'
    + '<span res-prop="endpoint"></span>'
    + '<span res-prop="capabilities"></span>'
    + UiParts.badge('securityLabel', 'securityTone').replace('></span>', ' res-attr="{ title: securityTitle }"></span>')
    + '<span class="gs-inline-error" res-prop="error" res-display="error"></span>'
    + '</div>'
    + '</div>';

  constructor({ sharingApi, renderProviders }) {
    this._api = sharingApi;
    this._renderProviders = renderProviders;
    this._host = document.getElementById('gsPeersList');
    this._view = new ResonantView({
      templates: { ...SettingsListTemplates.TEMPLATES, peerRow: SharingPeersList.ROW, noPeers: SettingsListTemplates.empty('No peers paired yet.') },
      state: { peers: [] },
      handlers: {
        action: (entry) => this._act(entry),
        enable: (row) => this._enable(row),
        attachGpus: (row) => this._api.setPeerGpusAttached(row.id, row.gpusAttached),
      },
    });
  }

  install() {
    if (!this._host) return;
    this._view.mount(this._host);
    document.addEventListener('sharing:peers-changed', () => this.load());
  }

  async load() {
    if (!this._view.isMounted) return;
    try {
      const peers = await this._api.listPeers();
      this._view.set({ peers: (peers || []).map((peer) => SharingPeersList._row(peer)) });
    } catch (e) { console.error('sharing peers load failed:', e); }
  }

  static capabilities(p) {
    const gpus = p.gpuCount ? `, ${p.gpuCount} GPU${p.gpuCount === 1 ? '' : 's'}${p.gpusBusy ? ' (busy)' : ''}` : '';
    return `${p.llmCount} LLM${p.llmCount === 1 ? '' : 's'}${p.imageGen ? ', image-gen' : ''}${p.imageEdit ? ', image-edit' : ''}${p.videoGen ? ', video-gen' : ''}${gpus}`;
  }

  static security(p) {
    if (p.secure) return ['encrypted', 'ok', p.tlsFingerprint ? `Pinned certificate ${p.tlsFingerprint}` : 'TLS'];
    return ['unencrypted', 'warn', SharingPeersList.UNENCRYPTED_TITLE];
  }

  static _row(peer) {
    const [securityLabel, securityTone, securityTitle] = SharingPeersList.security(peer);
    return {
      key: peer.id,
      id: peer.id,
      name: peer.name,
      hasGpus: !!peer.gpuCount,
      gpusAttached: peer.gpusAttached === true,
      enabled: peer.enabled === true,
      actions: [SettingsListTemplates.action('refresh', 'Refresh', peer.id), SettingsListTemplates.action('remove', 'Remove', peer.id)],
      endpoint: peer.endpoint || '',
      capabilities: SharingPeersList.capabilities(peer),
      securityLabel,
      securityTone,
      securityTitle,
      error: peer.error || '',
    };
  }

  async _act(entry) {
    if (entry.id === 'refresh') {
      entry.label = '...';
      await this._api.refreshPeer(entry.target);
    } else if (entry.id === 'remove') {
      if (!(await Dialogs.confirm('Remove this peer and its shared resources?', { okLabel: 'Remove', danger: true }))) return;
      await this._api.removePeer(entry.target);
    } else {
      return;
    }
    this.load();
    this._renderProviders();
  }

  async _enable(row) {
    await this._api.setPeerEnabled(row.id, row.enabled);
    this._renderProviders();
  }
}

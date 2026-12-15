import Dialogs from '../../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import ProviderCardShell from './ProviderCardShell.js';

export default class PeerProviderCard {
  static SECURE_TITLE = 'Traffic is encrypted with a certificate pinned at pair time';
  static INSECURE_TITLE = 'This host does not offer an encrypted listener';

  static TEMPLATE = ProviderCardShell.template('<div class="form-help">'
    + 'Another LumaBrowser shared over your network. <span res-prop="summaryText"></span> '
    + '<span res-prop="secureText" res-style="secure ? \'gs-status-ok\' : \'gs-status-warn\'" res-attr="{ title: secureTitle }"></span>'
    + '<span class="gs-status-bad" res-display="error" res-prop="errorText"></span>'
    + '</div>'
    + '<div class="form-group">'
    + '<label class="form-label">Endpoint</label>'
    + '<span class="gs-url-display provider-managed-value" res-prop="endpointText"></span>'
    + '</div>'
    + '<div class="form-group">'
    + '<label class="form-label">Model</label>'
    + '<select class="form-select" data-field="selectedModel" res-prop="selectedModel" res-options="modelOptions" res-onchange="res.pickPeerModel"></select>'
    + '</div>'
    + '<div class="form-buttons provider-card-actions">'
    + '<button class="btn btn-secondary provider-peer-refresh-btn" res-prop="refreshText" res-onclick="res.refreshPeer" res-attr="{ disabled: refreshing }"></button>'
    + '<button class="btn btn-danger provider-peer-remove-btn" res-onclick="res.removePeer">Remove</button>'
    + '</div>'
    + '<div class="form-help">'
    + 'Enable, disable or inspect this connection under <button type="button" class="luma-btn link gs-inline-link" data-gs-goto="sharing">Network Sharing</button>.'
    + '</div>');

  static summary(config, peer) {
    const n = (config.models || []).length;
    const bits = [`${n} shared LLM${n === 1 ? '' : 's'}`];
    if (peer && peer.imageGen) bits.push('image generation');
    if (peer && peer.imageEdit) bits.push('image editor');
    if (peer && peer.videoGen) bits.push('video generation');
    return bits.join(', ');
  }

  static row(config, peer, open) {
    const secure = !!(peer && peer.secure);
    const error = (peer && peer.error) || '';
    return {
      ...ProviderCardShell.row(config, 'peer', PeerProviderCard.parts(config, peer), open),
      summaryText: `${PeerProviderCard.summary(config, peer)}.`,
      secure,
      secureText: secure ? 'Encrypted' : 'Unencrypted',
      secureTitle: secure ? PeerProviderCard.SECURE_TITLE : PeerProviderCard.INSECURE_TITLE,
      error,
      errorText: error ? ` ${error}` : '',
      endpointText: config.endpoint || '',
      selectedModel: config.selectedModel || '',
      modelOptions: ProviderCardShell.modelOptions(config.models),
      refreshing: false,
      refreshText: 'Refresh',
    };
  }

  static parts(config, peer) {
    const online = !peer || peer.online !== false;
    return {
      name: config.name || 'Shared peer',
      meta: PeerProviderCard.summary(config, peer),
      status: online ? 'Connected' : 'Offline',
      ok: online,
    };
  }

  static async pickModel(config, model, ctx) {
    config.selectedModel = model;
    await ctx.list.save();
    ctx.log.add(`Model for "${config.name}" set to ${model}`, 'success');
    ctx.pingChat();
  }

  static async refresh(config, row, ctx) {
    row.refreshing = true;
    row.refreshText = 'Refreshing...';
    try { await window.sharingAPI.refreshPeer(config.peerId); } catch (_) {}
    document.dispatchEvent(new CustomEvent('sharing:peers-changed'));
    await ctx.list.render();
  }

  static async remove(config, ctx) {
    const ok = await Dialogs.confirm(`Disconnect from "${config.name}" and remove its shared resources?`, { okLabel: 'Disconnect', danger: true });
    if (!ok) return;
    try { await window.sharingAPI.removePeer(config.peerId); } catch (_) {}
    document.dispatchEvent(new CustomEvent('sharing:peers-changed'));
    ctx.pingChat();
    await ctx.list.render();
  }
}

import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import PeerDiscovery from './PeerDiscovery.js';

export default class AddProviderForm {
  static ANTHROPIC_ENDPOINT = 'https://api.anthropic.com';

  static DEFAULT_TYPE = 'openai';

  static NAME_HINTS = { openai: 'e.g., OpenRouter, LM Studio', anthropic: 'e.g., Claude' };

  static SEARCHING = 'Searching for LumaBrowsers on your network...';
  static FOUND = 'Discovered on your network:';

  constructor(ctx) {
    this._ctx = ctx;
    this._host = document.getElementById('addProviderArea');
    this._discovery = new PeerDiscovery({ onFound: (rows) => this._showFound(rows) });
    this._view = new ResonantView({
      templates: { discoveredPeer: PeerDiscovery.TEMPLATE },
      state: { form: AddProviderForm.emptyForm() },
      handlers: {
        open: () => this._open(),
        cancel: () => this._cancel(),
        pickType: () => this._typeChanged(),
        submit: () => this._submit(),
        usePeer: (peer) => this._pickPeer(peer.address),
      },
    });
  }

  install() {
    if (this._host && !this._view.isMounted) this._view.mount(this._host);
  }

  static emptyForm() {
    return {
      open: false, type: '', isPeer: false, nameHint: '', saveText: 'Add provider', busy: false,
      name: '', endpoint: '', apiKey: '', peerAddress: '', peerPin: '', peerMsg: '', discoveryNote: '', discovered: [],
    };
  }

  static newConfig(type, name, endpoint, apiKey, now = Date.now()) {
    return {
      id: 'provider_' + now + '_' + Math.random().toString(36).substr(2, 6),
      type, name, endpoint, apiKey,
      selectedModel: null,
      models: [],
    };
  }

  get _form() {
    return this._view.state.form;
  }

  _open() {
    const form = this._form;
    if (!form.type) form.type = AddProviderForm.DEFAULT_TYPE;
    form.open = true;
    this._setMode(form.type);
    this._view.flush();
    AddProviderForm._focus(form.type === 'peer' ? 'newPeerAddress' : 'newProviderName');
  }

  _typeChanged() {
    const form = this._form;
    form.endpoint = form.type === 'anthropic' ? AddProviderForm.ANTHROPIC_ENDPOINT : '';
    this._setMode(form.type);
  }

  _setMode(type) {
    const form = this._form;
    form.isPeer = type === 'peer';
    form.nameHint = AddProviderForm.NAME_HINTS[type] || '';
    form.saveText = form.isPeer ? 'Pair' : 'Add provider';
    if (form.isPeer) this._discovery.start(); else this._discovery.stop();
  }

  _cancel() {
    this._form.open = false;
    this._discovery.stop();
    this._resetPeerFields();
  }

  _resetPeerFields() {
    Object.assign(this._form, { peerAddress: '', peerPin: '', peerMsg: '' });
    this._discovery.clear();
  }

  _showFound(rows) {
    this._form.discoveryNote = rows === null ? '' : (rows.length ? AddProviderForm.FOUND : AddProviderForm.SEARCHING);
    this._form.discovered = rows || [];
  }

  _pickPeer(address) {
    this._form.peerAddress = address;
    this._view.flush();
    AddProviderForm._focus('newPeerPin');
  }

  async _submit() {
    const type = this._form.type;
    if (!type) { this._ctx.feedback.markSaved(document.getElementById('newProviderType'), false, 'Choose a provider type first'); return; }
    if (type === 'peer') await this._pair();
    else await this._addProvider(type);
  }

  async _pair() {
    const form = this._form;
    const addr = (form.peerAddress || '').trim();
    const pin = (form.peerPin || '').trim();
    if (!addr || !pin) { form.peerMsg = 'Enter the host address and its PIN or your access key.'; return; }
    form.peerMsg = 'Pairing...';
    form.busy = true;
    let r = null;
    try { r = await window.sharingAPI.pair(addr, pin); } catch (e) { r = { success: false, error: e && e.message }; }
    form.busy = false;
    if (!r || !r.success) { form.peerMsg = (r && r.error) || 'Pairing failed.'; return; }
    this._close();
    this._ctx.log.add(`Paired with "${r.peer ? r.peer.name : addr}"`, 'success');
    document.dispatchEvent(new CustomEvent('sharing:peers-changed'));
    await this._finish();
  }

  async _addProvider(type) {
    const form = this._form;
    const name = form.name.trim();
    const endpoint = form.endpoint.trim();
    const apiKey = form.apiKey.trim();
    if (!name) { this._ctx.feedback.markSaved(document.getElementById('newProviderName'), false, 'Enter a name for this provider'); return; }
    if (!endpoint) { this._ctx.feedback.markSaved(document.getElementById('newProviderEndpoint'), false, 'Enter the API endpoint'); return; }
    await this._ctx.list.add(AddProviderForm.newConfig(type, name, endpoint, apiKey));
    this._close();
    this._ctx.log.add(`Provider "${name}" added`, 'success');
    await this._finish();
  }

  _close() {
    this._discovery.stop();
    this._resetPeerFields();
    Object.assign(this._form, AddProviderForm.emptyForm());
    this._setMode('');
  }

  async _finish() {
    this._ctx.pingChat();
    await this._ctx.list.render();
  }

  static _focus(id) {
    const element = document.getElementById(id);
    if (element) element.focus();
  }
}

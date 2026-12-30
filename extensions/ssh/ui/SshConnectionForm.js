import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class SshConnectionForm {
  static BLANK = { name: '', host: '', port: 22, username: '', authMethod: 'key', privateKeyPath: '', hasPassword: false, hasPassphrase: false };
  static KEEP_SAVED = 'Saved. Leave empty to keep it.';

  static TEMPLATE = '<form class="luma-form" res="form" res-display="formOpen" res-onsubmit="res.save">'
    + '<h3 class="luma-form-title" res-prop="title"></h3>'
    + '<label class="luma-field"><span>Name <small>(what the AI calls this connection)</small></span>'
    + '<input name="name" type="text" res-prop="name" placeholder="web-server" /></label>'
    + '<label class="luma-field"><span>Host</span>'
    + '<input name="host" type="text" res-prop="host" placeholder="192.168.1.10 or server.example.com" /></label>'
    + '<label class="luma-field"><span>Port</span>'
    + '<input name="port" type="number" min="1" max="65535" res-prop="port" placeholder="22" /></label>'
    + '<label class="luma-field"><span>Username</span>'
    + '<input name="username" type="text" res-prop="username" placeholder="root" /></label>'
    + '<label class="luma-field"><span>Sign in with</span>'
    + '<select name="authMethod" res-prop="authMethod">'
    + '<option value="key">A private key file</option>'
    + '<option value="password">A password</option>'
    + '<option value="agent">The running ssh-agent</option>'
    + '</select></label>'
    + '<div class="ssh-signin-fields" res-display="form.authMethod === \'key\'">'
    + '<label class="luma-field"><span>Private key file</span>'
    + '<input name="privateKeyPath" type="text" res-prop="privateKeyPath" placeholder="~/.ssh/id_ed25519" /></label>'
    + '<label class="luma-field"><span>Key passphrase <small>(only for an encrypted key)</small></span>'
    + '<input name="passphrase" type="password" autocomplete="off" res-prop="passphrase" res-attr="{ placeholder: form.passphraseHint }" /></label>'
    + '</div>'
    + '<div class="ssh-signin-fields" res-display="form.authMethod === \'password\'">'
    + '<label class="luma-field"><span>Password</span>'
    + '<input name="password" type="password" autocomplete="off" res-prop="password" res-attr="{ placeholder: form.passwordHint }" /></label>'
    + '</div>'
    + '<div class="luma-form-err" res-prop="error"></div>'
    + '<div class="luma-form-actions">'
    + UiParts.button({ label: 'Cancel', on: 'cancel' })
    + '<button type="submit" class="luma-btn primary" res-prop="saveLabel" res-attr="{ disabled: form.saving }"></button>'
    + '</div></form>';

  static draft(connection) {
    const current = connection || SshConnectionForm.BLANK;
    const editing = !!(connection && connection.id);
    return {
      id: editing ? connection.id : null,
      title: editing ? 'Edit connection' : 'Add SSH connection',
      name: current.name || '',
      host: current.host || '',
      port: String(current.port || SshConnectionForm.BLANK.port),
      username: current.username || '',
      authMethod: current.authMethod || SshConnectionForm.BLANK.authMethod,
      privateKeyPath: current.privateKeyPath || '',
      passphrase: '',
      passphraseHint: current.hasPassphrase ? SshConnectionForm.KEEP_SAVED : '',
      password: '',
      passwordHint: current.hasPassword ? SshConnectionForm.KEEP_SAVED : '',
      hasPassword: current.hasPassword === true,
      error: '',
      saving: false,
      saveLabel: SshConnectionForm.saveLabel(connection),
    };
  }

  static collect(draft) {
    const patch = {
      name: String(draft.name || '').trim(),
      host: String(draft.host || '').trim(),
      port: String(draft.port || '').trim(),
      username: String(draft.username || '').trim(),
      authMethod: draft.authMethod,
    };
    const missing = SshConnectionForm._missing(patch);
    if (missing) return { error: missing };
    return draft.authMethod === 'key' ? SshConnectionForm._key(patch, draft)
      : draft.authMethod === 'password' ? SshConnectionForm._password(patch, draft)
        : { patch };
  }

  static saveLabel(connection) {
    return connection && connection.id ? 'Save' : 'Add connection';
  }

  static _missing(patch) {
    if (!patch.name) return 'Name is required.';
    if (!patch.host) return 'Host is required.';
    if (!patch.username) return 'Username is required.';
    return '';
  }

  static _key(patch, draft) {
    patch.privateKeyPath = String(draft.privateKeyPath || '').trim();
    if (!patch.privateKeyPath) return { error: 'A private key file is required.' };
    if (draft.passphrase) patch.passphrase = draft.passphrase;
    return { patch };
  }

  static _password(patch, draft) {
    if (draft.password) patch.password = draft.password;
    return patch.password || draft.hasPassword ? { patch } : { error: 'A password is required.' };
  }
}

import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class SshConnectionCard {
  static STATUS_LABEL = { connected: 'Connected', connecting: 'Connecting…', error: 'Error', idle: 'Not connected' };

  static STATUS_BADGE = { connected: 'ok', connecting: 'warn', error: 'bad', idle: 'muted' };

  static AUTH_LABEL = { key: 'key file', password: 'password', agent: 'ssh-agent' };

  static TEMPLATE = '<div class="luma-card">'
    + '<div class="luma-card-main">'
    + '<div class="luma-card-top"><span class="luma-card-name" res-prop="name"></span>'
    + UiParts.badge('statusLabel', 'statusTone')
    + UiParts.chip('authLabel') + '</div>'
    + '<div class="ssh-target" res-prop="target"></div>'
    + '<div class="ssh-hostkey" res-prop="hostKeyLine" res-display="hostKeyLine"></div>'
    + '<div class="ssh-err-line" res-prop="error" res-display="error"></div>'
    + '</div>'
    + '<div class="luma-card-actions luma-card-actions--stack">'
    + UiParts.button({ labelProp: 'toggleLabel', on: 'toggle', attrs: 'disabled: busy' })
    + UiParts.button({ label: 'Edit', on: 'edit' })
    + UiParts.button({ label: 'Forget host key', on: 'forgetHostKey', display: 'hostKeyChanged' })
    + UiParts.button({ label: 'Remove', on: 'remove', tone: 'danger' })
    + '</div></div>';

  static TEMPLATES = { sshConnection: SshConnectionCard.TEMPLATE };

  static row(connection) {
    const connected = connection.status === 'connected';
    return {
      key: connection.id,
      id: connection.id,
      connection,
      name: connection.name,
      connected,
      busy: connection.status === 'connecting',
      toggleLabel: connected ? 'Disconnect' : 'Connect',
      statusLabel: SshConnectionCard.STATUS_LABEL[connection.status] || connection.status,
      statusTone: SshConnectionCard.STATUS_BADGE[connection.status] || 'muted',
      authLabel: SshConnectionCard.AUTH_LABEL[connection.authMethod] || connection.authMethod,
      target: `${connection.username}@${connection.host}:${connection.port}`,
      hostKeyLine: connection.hostKey ? `Host key ${connection.hostKey}` : '',
      error: connection.error || '',
      hostKeyChanged: connection.hostKeyChanged === true,
    };
  }

  static markConnecting(row) {
    row.busy = true;
    row.error = '';
    row.statusLabel = SshConnectionCard.STATUS_LABEL.connecting;
    row.statusTone = SshConnectionCard.STATUS_BADGE.connecting;
  }
}

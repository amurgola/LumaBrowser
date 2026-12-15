import SettingsListTemplates from '../SettingsListTemplates.js';

export default class PasswordsTemplates {
  static TAG = '<span class="gs-vault-ai" res-prop="label" res-attr="{ title: item.title || null }"></span>';

  static ROW = '<div class="gs-ide-row gs-vault-row">'
    + '<span class="gs-ide-cell gs-ide-name gs-vault-site" res-attr="{ title: item.siteTitle || null }">'
    + '<span res-prop="site"></span><span class="gs-item-slot" res-prop="tags" res-use="vaultTag"></span></span>'
    + '<span class="gs-ide-cell gs-vault-user"><code res-display="userCode" res-prop="userCode"></code>'
    + '<span res-display="!userCode" res-prop="user"></span></span>'
    + '<span class="gs-ide-cell gs-vault-secret" res-display="hasSecret" res-prop="secret"></span>'
    + '<span class="gs-vault-acts" res-prop="actions" res-use="settingsTableAction"></span>'
    + '</div>';

  static NEVER_ROW = '<div class="gs-ide-row"><span class="gs-ide-cell gs-ide-cell--grow gs-ide-name" res-prop="origin"></span>'
    + `${SettingsListTemplates.button({ label: 'Remove', on: 'removeNever', table: true })}</div>`;

  static AUDIT_ROW = '<div class="gs-ide-row"><span class="gs-ide-cell gs-vault-site" res-prop="when"></span>'
    + '<span class="gs-ide-cell gs-ide-cell--grow"><span res-prop="what"></span> <span class="gs-row-help" res-prop="callerText"></span></span>'
    + '<span class="gs-ide-state" res-style="ok ? \'on\' : \'\'" res-prop="outcome" res-attr="{ title: reason }"></span></div>';

  static TEMPLATES = {
    ...SettingsListTemplates.TEMPLATES,
    vaultRow: PasswordsTemplates.ROW,
    vaultTag: PasswordsTemplates.TAG,
    neverRow: PasswordsTemplates.NEVER_ROW,
    auditRow: PasswordsTemplates.AUDIT_ROW,
  };

  static MASK = '••••••••';

  static tag(label, title) {
    return { key: label, label, title };
  }

  static row({ id, site, siteTitle = '', tags = [], user = '', userCode = '', hasSecret = true, secret = '', actions }) {
    return { key: id, site, siteTitle, tags, user, userCode, hasSecret, secret, actions };
  }

  static secretText(revealed) {
    return revealed == null ? PasswordsTemplates.MASK : revealed;
  }

  static revealAction(id, revealed) {
    return SettingsListTemplates.action('reveal', revealed == null ? 'Show' : 'Hide', id);
  }

  static deleteAction(id, armed) {
    return SettingsListTemplates.action('delete', armed ? 'Confirm' : 'Delete', id);
  }
}

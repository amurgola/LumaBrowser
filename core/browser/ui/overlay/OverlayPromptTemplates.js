import OverlayMenuTemplates from './OverlayMenuTemplates.js';

export default class OverlayPromptTemplates {
  static PICK = OverlayMenuTemplates.PICK;

  static PERMISSION_BUTTON = `<button ${OverlayPromptTemplates.PICK} res-style="primary ? 'bd-perm-primary' : ''" res-prop="label" `
    + 'res-attr="{ \'data-bd-action\': action, \'data-bd-id\': id }"></button>';

  static PERMISSION = '<div class="bd-context-menu bd-perm"><div class="bd-perm-title" res-prop="title"></div>'
    + '<div class="bd-perm-what" res-prop="what"></div>'
    + '<div class="bd-perm-actions" res-prop="buttons" res-use="permissionButton"></div></div>';

  static VAULT_BUTTON = `<button ${OverlayPromptTemplates.PICK} res-style="primary ? 'bd-vault-primary' : ''" res-prop="label" `
    + 'res-attr="{ \'data-bd-action\': action, \'data-bd-id\': id }"></button>';

  static VAULT = '<div class="bd-context-menu bd-vault"><div class="bd-vault-title" res-prop="title"></div>'
    + '<div class="bd-vault-login"><span class="bd-vault-user" res-prop="user"></span><span res-display="dots">••••••••</span></div>'
    + '<div class="bd-vault-actions" res-prop="buttons" res-use="vaultButton"></div></div>';

  static TIP = '<div class="bd-tip" res-prop="text" res-attr="{ style: rules }"></div>';

  static HINT = '<div class="bd-context-menu bd-fs-hint" res-prop="text"></div>';

  static TEMPLATES = {
    'surface:permission': OverlayPromptTemplates.PERMISSION,
    permissionButton: OverlayPromptTemplates.PERMISSION_BUTTON,
    'surface:vault': OverlayPromptTemplates.VAULT,
    vaultButton: OverlayPromptTemplates.VAULT_BUTTON,
    'surface:tip': OverlayPromptTemplates.TIP,
    'surface:hint': OverlayPromptTemplates.HINT,
  };
}

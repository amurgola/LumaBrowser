export default class OverlaySignInTemplates {
  static LOGIN = '<button type="button" res-onclick="res.useLogin"><span class="bd-menu-label" res-prop="label"></span>'
    + '<span class="bd-menu-hint" res-display="hint" res-prop="hint"></span></button>';

  static BOXES = '<div class="bd-auth-boxes" res-prop="draft">'
    + '<label class="bd-auth-field">Username<input class="luma-field-input" type="text" name="username" autocomplete="off" spellcheck="false" '
    + 'data-bd-autofocus res-prop="username" res-oninput="res.signInTyped"></label>'
    + '<label class="bd-auth-field">Password<input class="luma-field-input" type="password" name="password" autocomplete="off" '
    + 'res-prop="password" res-attr="{ placeholder: draft.loginId ? \'Saved password\' : null }" res-oninput="res.signInTyped"></label></div>';

  static SIGN_IN = '<div class="bd-context-menu bd-perm bd-auth" role="dialog" res-onkeydown="res.signInKey" '
    + 'res-attr="{ \'aria-label\': title, style: maxHeight ? \'max-height:\' + maxHeight + \'px\' : null }">'
    + '<div class="bd-perm-title" res-prop="title"></div>'
    + '<div class="bd-perm-what" res-display="realmText" res-prop="realmText"></div>'
    + '<div class="luma-callout bad" role="alert" res-display="problemText" res-prop="problemText"></div>'
    + '<div class="luma-callout warn" res-display="warningText" res-prop="warningText"></div>'
    + '<div class="bd-auth-logins" res-display="logins.length"><div class="bd-menu-heading">Saved logins</div>'
    + '<div class="bd-slot" res-prop="logins" res-use="signInLogin"></div></div>'
    + '<div class="bd-perm-actions" res-display="unlock.length" res-prop="unlock" res-use="permissionButton"></div>'
    + OverlaySignInTemplates.BOXES
    + '<div class="bd-perm-actions"><button type="button" class="bd-perm-primary" data-bd-action="sign-in" res-onclick="res.signIn">Sign in</button>'
    + '<button type="button" data-bd-action="cancel" res-onclick="res.signInCancel">Cancel</button></div></div>';

  static TEMPLATES = {
    'surface:signIn': OverlaySignInTemplates.SIGN_IN,
    signInLogin: OverlaySignInTemplates.LOGIN,
  };
}

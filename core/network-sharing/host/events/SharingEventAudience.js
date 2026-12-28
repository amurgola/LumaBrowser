const AuthPrincipal = require('../../../shared/auth/AuthPrincipal');

class SharingEventAudience {
  static FLAG = 'shareNotifications';
  static DASHBOARD_FLAG = 'shareDashboard';
  static DASHBOARD_PREFIX = '/dashboard-ui';
  static CHAT_PATH = '/';

  static canSee(event, credential, flags) {
    if (!event || !credential || !flags || flags[SharingEventAudience.FLAG] !== true) return false;
    if (!event.owner) return true;
    return !AuthPrincipal.isOwner(credential) && event.owner === credential.id;
  }

  static viewFor(event, flags) {
    const { owner, ...visible } = event;
    const wantsDashboard = String(visible.path || '').startsWith(SharingEventAudience.DASHBOARD_PREFIX);
    if (wantsDashboard && !(flags && flags[SharingEventAudience.DASHBOARD_FLAG] === true)) visible.path = SharingEventAudience.CHAT_PATH;
    return visible;
  }
}

module.exports = SharingEventAudience;

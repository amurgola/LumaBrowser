class AuthRealm {
  static API = 'api';
  static SHARING = 'sharing';
  static MCP = 'mcp';

  static ALL = [AuthRealm.API, AuthRealm.SHARING, AuthRealm.MCP];

  static isValid(realm) {
    return AuthRealm.ALL.includes(realm);
  }
}

module.exports = AuthRealm;

const PresentedCredential = require('./PresentedCredential');

class AuthType {
  static API_KEY = 'api-key';
  static TOKEN = 'token';
  static BASIC = 'basic';
  static PASSWORD = 'password';
  static SSO = 'sso';
  static CUSTOM = 'custom';

  static ALL = [AuthType.API_KEY, AuthType.TOKEN, AuthType.BASIC, AuthType.PASSWORD, AuthType.SSO, AuthType.CUSTOM];
  static SECRET_IS_BEARER = [AuthType.API_KEY, AuthType.TOKEN];
  static GUESSABLE = [AuthType.BASIC, AuthType.PASSWORD, AuthType.CUSTOM];
  static SIGN_IN = [AuthType.API_KEY, AuthType.PASSWORD, AuthType.SSO];

  static isValid(type) {
    return AuthType.ALL.includes(type);
  }

  static accepts(type, presented) {
    if (type === AuthType.SSO) return false;
    if (type === AuthType.BASIC) return presented.scheme === PresentedCredential.BASIC && presented.hasUsername;
    if (type === AuthType.PASSWORD) return presented.hasUsername;
    return true;
  }

  static isGuessable(type) {
    return AuthType.GUESSABLE.includes(type);
  }

  static secretIsBearer(type) {
    return AuthType.SECRET_IS_BEARER.includes(type);
  }

  static signsIn(type) {
    return AuthType.SIGN_IN.includes(type);
  }
}

module.exports = AuthType;

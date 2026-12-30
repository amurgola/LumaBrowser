export default class OverlaySignIn {
  constructor(api, current) {
    this._api = api;
    this._current = current;
  }

  handlers() {
    return {
      useLogin: (login) => this._useLogin(login),
      signInTyped: () => { this._draft().loginId = ''; },
      signInKey: (_item, e) => this._key(e),
      signIn: () => this._signIn(),
      signInCancel: () => this._cancel(),
    };
  }

  _draft() {
    return this._current().draft;
  }

  _useLogin(login) {
    Object.assign(this._draft(), { username: login.username, password: '', loginId: login.id });
  }

  _key(e) {
    if (e.key === 'Escape') this._cancel();
    else if (e.key === 'Enter' && e.target.tagName === 'INPUT') this._signIn();
    else return;
    e.preventDefault();
  }

  _signIn() {
    const draft = this._draft();
    this._api.signIn({ requestId: this._current().requestId, username: draft.username, password: draft.password, loginId: draft.loginId });
    this._forget(draft);
  }

  _cancel() {
    this._api.cancelSignIn({ requestId: this._current().requestId });
    this._forget(this._draft());
  }

  _forget(draft) {
    Object.assign(draft, { password: '', loginId: '' });
  }
}

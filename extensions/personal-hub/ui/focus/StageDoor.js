export default class StageDoor {
  static METHOD = 'assistant';

  constructor(host) {
    this._host = host;
  }

  snapshot() {
    return this._call('StageService.snapshot', []);
  }

  resolve(cardId, choice) {
    return this._call('StageService.resolve', [cardId, choice]);
  }

  start({ taskId = null, title = '' } = {}) {
    return this._call('FocusSessionService.start', [taskId ? { taskId } : { title }]);
  }

  takeBreak() {
    return this._call('FocusSessionService.takeBreak', []);
  }

  resume() {
    return this._call('FocusSessionService.resume', []);
  }

  end() {
    return this._call('FocusSessionService.end', [{}]);
  }

  skip() {
    return this._call('FocusSessionService.skip', [{}]);
  }

  advance() {
    return this._call('FocusSessionService.advance', []);
  }

  _call(name, args) {
    return this._host.call(StageDoor.METHOD, name, args);
  }
}

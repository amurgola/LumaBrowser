export default class PageChatContext {
  constructor(page) {
    this._page = page;
  }

  get state() {
    return this;
  }

  get commands() {
    return this;
  }

  get activeId() {
    return this._page.state.conversationId || '';
  }

  get messages() {
    return this._page.transcript.messages;
  }

  get modelRef() {
    return this._page.state.model;
  }

  get defaultRef() {
    return this._page.state.model;
  }

  get models() {
    return this._page.models.listed;
  }

  busy() {
    return this._page.state.streaming;
  }

  isOpen() {
    return this._page.approval.isOpen() || this._page.models.isOpen();
  }
}

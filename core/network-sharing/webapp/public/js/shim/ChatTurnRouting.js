import ConversationOwnership from './ConversationOwnership.js';

export default class ChatTurnRouting {
  constructor({ local, host, ownership }) {
    this._local = local;
    this._host = host;
    this._ownership = ownership;
  }

  async chat2(args) {
    const owner = await this._ownership.ownerOf(args && args.conversationId);
    return (owner === ConversationOwnership.HOST ? this._host : this._local).chat2(args);
  }

  async chatAbort() {
    await Promise.all([this._local.chatAbort(), this._host.chatAbort()]);
  }
}

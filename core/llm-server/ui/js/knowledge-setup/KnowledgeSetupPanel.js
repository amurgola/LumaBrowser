import KnowledgeDocumentsCard from './KnowledgeDocumentsCard.js';
import MemoryCard from './MemoryCard.js';

export default class KnowledgeSetupPanel {
  constructor({ getApi, doc = document }) {
    this._getApi = getApi;
    this._doc = doc;
    this._cards = null;
  }

  open() {
    const api = this._getApi();
    if (!api || !api.knowledge || !api.memory) return Promise.resolve();
    if (!this._cards) {
      this._cards = [new KnowledgeDocumentsCard({ api: api.knowledge, doc: this._doc }), new MemoryCard({ api: api.memory, doc: this._doc })];
    }
    return Promise.all(this._cards.map((card) => card.open()));
  }
}

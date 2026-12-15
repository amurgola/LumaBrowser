import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import AgentCard from './AgentCard.js';

export default class AgentKnowledgeSection {
  static FOLDER_TITLE = "title: 'Every PDF, Markdown, text or HTML file in the folder and its subfolders'";

  static MARKUP = '<div class="am-kb">'
    + '<div class="luma-empty" res-display="!form.kbSaved">Save the agent first, then edit it to add knowledge documents.</div>'
    + '<div class="luma-empty" res-display="form.kbSaved && form.kbDocs.length === 0">No documents yet. Add PDFs or text files to give this agent reference knowledge.</div>'
    + '<div class="am-kb-docs" res-prop="kbDocs" res-use="amKbDoc"></div>'
    + '<div class="am-kb-actions" res-display="form.kbSaved">'
    + UiParts.button({ label: 'Add documents…', on: 'kbAdd' }) + ' '
    + UiParts.button({ label: 'Add folder…', on: 'kbAddFolder', attrs: AgentKnowledgeSection.FOLDER_TITLE })
    + '</div></div>';

  static DOC = '<div class="am-kb-doc">'
    + '<span class="am-kb-name" res-prop="name" res-attr="{ title: filename }"></span>'
    + '<span class="am-kb-meta" res-prop="meta"></span>'
    + UiParts.button({ label: 'Remove', on: 'kbRemove', tone: 'danger' })
    + '</div>';

  static TEMPLATES = { amKbDoc: AgentKnowledgeSection.DOC };

  constructor({ draft, agent, inv, onDocsChanged }) {
    this._draft = draft;
    this._agent = agent;
    this._docs = [];
    this._inv = inv;
    this._onDocsChanged = onDocsChanged;
  }

  show(docs) {
    this._docs = docs || [];
    this._draft.kbDocs = this._docs.map((doc) => AgentKnowledgeSection.docRow(doc));
  }

  add() {
    return this._addVia('kb.add');
  }

  addFolder() {
    return this._addVia('kb.addFolder');
  }

  async remove(docId) {
    this._draft.error = '';
    try {
      const result = await this._inv('kb.remove', { agentId: this._agent.id, docId });
      this._changed(result.documents || []);
    } catch (e) {
      this._draft.error = 'Remove failed: ' + e.message;
    }
  }

  static docRow(doc) {
    return {
      key: String(doc.id),
      id: doc.id,
      filename: doc.filename || '',
      name: doc.filename || ('Document ' + doc.id),
      meta: AgentCard.plural(doc.pages || 1, 'page') + ' · ' + AgentCard.plural(doc.chunks || 0, 'chunk'),
    };
  }

  async _addVia(action) {
    this._draft.error = '';
    try {
      const result = await this._inv(action, { agentId: this._agent.id });
      const failed = (result.results || []).filter((entry) => !entry.success);
      if (failed.length) this._draft.error = failed.map((f) => (f.path || 'file') + ': ' + (f.error || 'failed')).join('; ');
      this._changed(!result.canceled && result.documents ? result.documents : this._docs);
    } catch (e) {
      this._draft.error = 'Add documents failed: ' + e.message;
    }
  }

  _changed(docs) {
    this.show(docs);
    this._onDocsChanged(this._docs);
  }
}

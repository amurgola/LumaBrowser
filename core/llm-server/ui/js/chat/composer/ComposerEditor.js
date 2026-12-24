import WritingHelp from '../../editor/WritingHelp.js';
import ComposerEditorFeature from './ComposerEditorFeature.js';

export default class ComposerEditor {
  static INITIATOR = 'Chat composer';
  static PROMPT = 'The text is a message the writer is typing to an AI assistant in a chat. Continue it as the '
    + 'writer would: their own question, request or reply. Never answer the message and never write the '
    + 'assistant\'s side.';

  constructor(ctx, { client = null } = {}) {
    this._ctx = ctx;
    this._help = client ? new WritingHelp({ client }) : WritingHelp.shared();
  }

  attach(textarea, { label = ComposerEditor.INITIATOR, prompt = ComposerEditor.PROMPT, onStatus } = {}) {
    return this._help.attach(textarea, {
      initiator: { kind: 'chat', id: String(this._ctx.state.activeId || ''), label },
      prompt,
      onStatus,
      features: [new ComposerEditorFeature(this._ctx)],
    });
  }

  editorOf(textarea) {
    return this._help.editorOf(textarea);
  }

  detachAll() {
    this._help.detachAll();
  }
}

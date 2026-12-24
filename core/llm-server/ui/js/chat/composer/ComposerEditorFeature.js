import EditorFeature from '../../editor/EditorFeature.js';
import ConversationPromptCache from '../ConversationPromptCache.js';

export default class ComposerEditorFeature extends EditorFeature {
  static ID = 'chat.composer';
  static RECENT_TURNS = 6;
  static TURN_CHARACTERS = 1200;
  static LABELS = { user: 'Earlier message from the writer', assistant: 'Earlier reply from the assistant' };

  constructor(ctx) {
    super();
    this._ctx = ctx;
  }

  holdsCursor() {
    return this._ctx.commands.isOpen() || this._ctx.state.busy() || this.costsPromptCache();
  }

  contexts() {
    return this._ctx.state.messages
      .filter((message) => ComposerEditorFeature.LABELS[message.role] && message.content)
      .slice(-ComposerEditorFeature.RECENT_TURNS)
      .map((message) => ({ label: ComposerEditorFeature.LABELS[message.role], text: ComposerEditorFeature._opening(message.content) }));
  }

  costsPromptCache() {
    return ConversationPromptCache.lostTo(this.editor, (modelRef) => ConversationPromptCache.livesOn(this._ctx.state, modelRef));
  }

  static _opening(text) {
    const whole = String(text).trim();
    return whole.length > ComposerEditorFeature.TURN_CHARACTERS ? `${whole.slice(0, ComposerEditorFeature.TURN_CHARACTERS)}...` : whole;
  }
}

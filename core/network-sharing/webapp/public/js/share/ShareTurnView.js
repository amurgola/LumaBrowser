import MarkdownRenderer from '../../../../../llm-server/ui/js/markdown/MarkdownRenderer.js';
import AttachmentParser from '../../../../../llm-server/ui/js/markdown/AttachmentParser.js';
import AttachmentCard from '../../../../../llm-server/ui/js/chat/turns/AttachmentCard.js';
import ShareArtifacts from './ShareArtifacts.js';

export default class ShareTurnView {
  static ARTIFACTS = '<div class="sv-media" res-prop="media" res-use="svMedia" res-use-by="type" res-display="media.length"></div>'
    + '<div class="cm-artifacts" res-prop="chips" res-use="svChip" res-use-by="tag" res-display="chips.length"></div>';

  static USER = '<div class="cm-turn user">'
    + '<div class="sv-attachments" res-prop="attachments" res-use="attachmentCard" res-use-by="kind"></div>'
    + '<div class="cm-user-bubble" res-display="showBubble" res-prop="text"></div>'
    + ShareTurnView.ARTIFACTS
    + '</div>';

  static ASSISTANT = '<div class="cm-turn assistant"><div class="cm-asst">'
    + '<div class="cm-asst-body" res-prop="html" res-html></div>'
    + ShareTurnView.ARTIFACTS
    + '<div class="sv-error" res-display="errorText" res-prop="errorText"></div>'
    + '</div></div>';

  static STATUS = '<div class="sv-status" res-prop="text"></div>';

  static TEMPLATES = {
    svTurn: ShareTurnView.STATUS,
    'svTurn:user': ShareTurnView.USER,
    'svTurn:assistant': ShareTurnView.ASSISTANT,
    ...ShareArtifacts.TEMPLATES,
    ...AttachmentCard.TEMPLATES,
  };

  constructor(artifacts) {
    this._artifacts = artifacts;
  }

  row(message, index) {
    const artifacts = Array.isArray(message.artifacts) ? message.artifacts : [];
    const base = { key: 't' + index, role: message.role, media: this._artifacts.media(artifacts), chips: this._artifacts.chips(artifacts) };
    return message.role === 'user' ? { ...base, ...ShareTurnView._user(message) } : { ...base, ...ShareTurnView._assistant(message) };
  }

  static status(text) {
    return { key: 'status', role: 'status', text };
  }

  static handlers(drawNow) {
    return AttachmentCard.handlers(drawNow);
  }

  static _user(message) {
    const parsed = AttachmentParser.parse(message.content || '');
    return {
      attachments: parsed.attachments.filter((att) => att.kind !== 'image').map((att, index) => AttachmentCard.row(att, index)),
      text: parsed.text,
      showBubble: !!parsed.text.trim() || !parsed.attachments.length,
    };
  }

  static _assistant(message) {
    return {
      html: MarkdownRenderer.render(message.content || ''),
      errorText: message.error ? '[' + message.error + ']' : '',
    };
  }
}

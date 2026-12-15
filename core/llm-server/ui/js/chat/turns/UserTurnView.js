import ArtifactChips from './ArtifactChips.js';
import AttachmentCard from './AttachmentCard.js';
import EditBox from './EditBox.js';
import TurnActions from './TurnActions.js';
import TurnView from './TurnView.js';
import UserTurnEditor from './UserTurnEditor.js';
import AttachmentStrip from '../composer/AttachmentStrip.js';
import ChatIcons from '../ChatIcons.js';
import RegionStaging from '../region/RegionStaging.js';
import AttachmentParser from '../../markdown/AttachmentParser.js';

export default class UserTurnView {
  static HOST = '<div class="cm-turn user" res-attr="{ \'data-msg-id\': msgId || null }"></div>';

  static MARKUP = '<div style="display:contents" res="attachmentCards" res-use="attachmentCard" res-use-by="kind" res-container></div>'
    + '<div class="cm-user-bubble" res-display="bubbleShown && !editing" res="bubble"></div>'
    + '<div class="cm-attachments cm-user-context" res-display="contextChips.length" res="contextChips" res-use="contextChip" res-container></div>'
    + '<div class="cm-user-images" res-display="images.length" res="images" res-use="artifact" res-use-by="kind" res-container></div>'
    + '<div class="cm-user-regions" res-display="regions.length" res="regions" res-use="sentRegion" res-container></div>'
    + TurnActions.USER_MARKUP + EditBox.markup('cm-user-edit');

  static CONTEXT_CHIP = '<span class="cm-att" res-attr="{ title: item.path }">'
    + `<span class="cm-att-ic">${ChatIcons.doc}</span><span class="cm-att-name" res-prop="label"></span></span>`;

  static TEMPLATES = {
    ...AttachmentCard.TEMPLATES,
    ...ArtifactChips.TEMPLATES,
    contextChip: UserTurnView.CONTEXT_CHIP,
    sentRegion: RegionStaging.SENT_CHIP,
    ...TurnActions.TEMPLATES,
  };

  constructor(ctx) {
    this._ctx = ctx;
  }

  render(m) {
    const ctx = this._ctx;
    const turn = new TurnView({
      message: m,
      host: UserTurnView.HOST,
      markup: UserTurnView.MARKUP,
      templates: UserTurnView.TEMPLATES,
      model: (message, view) => this._model(message, view),
      resting: { ...UserTurnEditor.closed(), ...TurnActions.resting() },
      handlers: (view) => ({
        ...AttachmentCard.handlers(() => view.draw()),
        ...ctx.artifactChips.handlers(m),
        ...ctx.turnActions.handlers(m, view, ctx.userEditor),
        ...ctx.userEditor.handlers(m, view),
      }),
    });
    turn.onMediaLoaded = () => turn.set({ images: ctx.artifactChips.userImages(m, turn) });
    turn.draw();
    ctx.turns.applyModeExtras(turn.element, m);
    return turn.element;
  }

  adoptId(m) {
    const scroll = this._ctx.els.scroll;
    const turns = scroll ? [...scroll.querySelectorAll('.cm-turn.user:not([data-msg-id])')] : [];
    const turn = TurnView.of(turns[turns.length - 1]);
    if (turn && m.id) turn.refresh();
  }

  _model(m, turn) {
    const parsed = AttachmentParser.parse(m.content);
    const cards = parsed.attachments.filter((att) => att.kind !== 'image' && att.kind !== 'region');
    return {
      msgId: m.id || null,
      attachmentCards: UserTurnView._cards(cards, turn),
      bubbleShown: !!parsed.text.trim() || !parsed.attachments.length,
      bubble: parsed.text,
      contextChips: (Array.isArray(m.context) ? m.context : []).map((c, index) => ({
        key: index + ':' + (c.path || ''), path: c.path || '', label: AttachmentStrip.contextLabel(c),
      })),
      images: this._ctx.artifactChips.userImages(m, turn),
      regions: UserTurnView._regions(m).map((r, index) => RegionStaging.sentChip(r, index)),
      ...TurnActions.userModel(m),
    };
  }

  static _cards(attachments, turn) {
    const drawn = new Map(((turn.view && turn.view.isMounted && turn.state.attachmentCards) || []).map((row) => [row.key, row.bodyHtml]));
    return attachments.map((att, index) => {
      const row = AttachmentCard.row(att, index);
      return { ...row, bodyHtml: drawn.get(row.key) || '' };
    });
  }

  static _regions(m) {
    if (Array.isArray(m.regions) && m.regions.length) return m.regions;
    return (m.toolCalls && Array.isArray(m.toolCalls.editRegions)) ? m.toolCalls.editRegions : [];
  }
}

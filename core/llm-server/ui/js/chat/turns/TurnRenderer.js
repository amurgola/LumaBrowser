import AgentRunCards from './AgentRunCards.js';
import ArtifactChips from './ArtifactChips.js';
import AssistantTurnEditor from './AssistantTurnEditor.js';
import EditBox from './EditBox.js';
import ErrorCard from './ErrorCard.js';
import ReplyChoiceChips from './ReplyChoiceChips.js';
import ReplyChoices from './ReplyChoices.js';
import RuntimeFixCard from './RuntimeFixCard.js';
import TaskNoticeView from './TaskNoticeView.js';
import ThinkPane from './ThinkPane.js';
import ToolChainView from './ToolChainView.js';
import TurnActions from './TurnActions.js';
import TurnView from './TurnView.js';
import MarkdownRenderer from '../../markdown/MarkdownRenderer.js';

export default class TurnRenderer {
  static HOST = '<div class="cm-turn assistant" res-attr="{ \'data-msg-id\': msgId || null, \'data-streaming\': live ? \'1\' : null }"></div>';

  static BODY = '<div class="cm-asst-body" res="bodyHtml" res-html res-display="!editing"></div>';
  static LIVE_BODY = '<div class="cm-asst-body" res="liveAnswer"></div>';

  static TEMPLATES = {
    ...ToolChainView.TEMPLATES,
    ...AgentRunCards.TEMPLATES,
    ...ArtifactChips.TEMPLATES,
    ...ReplyChoiceChips.TEMPLATES,
    ...TurnActions.TEMPLATES,
  };

  constructor(ctx) {
    this._ctx = ctx;
  }

  render(m) {
    if (TaskNoticeView.isNotice(m)) return this._ctx.taskNotices.render(m);
    if (m.role === 'user') return this._ctx.userTurns.render(m);
    return this._assistant(m);
  }

  applyModeExtras(turnEl, m) {
    this._ctx.modeCtx.callHook('renderTurnExtras', turnEl, m, this._ctx.modeCtx.forHooks());
  }

  static markup(live) {
    return '<div class="cm-asst">' + ThinkPane.MARKUP + ToolChainView.MARKUP + AgentRunCards.MARKUP
      + (live ? TurnRenderer.LIVE_BODY : TurnRenderer.BODY) + EditBox.markup()
      + ArtifactChips.MARKUP + ReplyChoiceChips.MARKUP + ErrorCard.MARKUP + RuntimeFixCard.MARKUP
      + TurnActions.ASSISTANT_MARKUP + '</div>';
  }

  _assistant(m) {
    const ctx = this._ctx;
    const turn = new TurnView({
      message: m,
      host: TurnRenderer.HOST,
      markup: TurnRenderer.markup(m === ctx.state.streamMsg),
      templates: TurnRenderer.TEMPLATES,
      model: (message, view) => this._model(message, view),
      resting: { ...AssistantTurnEditor.closed(), ...TurnActions.resting() },
      handlers: (view) => this._handlers(m, view),
      afterDraw: (view) => this._afterDraw(view),
    });
    turn.onMediaLoaded = () => turn.set(this._ctx.artifactChips.model(m, turn));
    turn.draw();
    this.applyModeExtras(turn.element, m);
    return turn.element;
  }

  _model(m, turn) {
    const ctx = this._ctx;
    const live = m === ctx.state.streamMsg;
    const parsed = ReplyChoices.parse(m.content);
    const choices = parsed.choices && !live && !m.error && ctx.state.isNewestMessage(m) ? parsed.choices : null;
    return {
      msgId: m.id || null,
      ...ctx.thinkPane.model(m),
      ...ctx.chain.model(m),
      ...AgentRunCards.model(m),
      ...(live ? {} : { bodyHtml: MarkdownRenderer.render(parsed.text) }),
      ...ctx.artifactChips.model(m, turn),
      choices: ReplyChoiceChips.rows(choices),
      ...ctx.errorCard.model(m),
      ...RuntimeFixCard.model(m),
      ...ctx.turnActions.model(m),
    };
  }

  _handlers(m, turn) {
    const ctx = this._ctx;
    return {
      ...ThinkPane.handlers(m, turn),
      ...ctx.chain.handlers(m, turn),
      ...AgentRunCards.handlers(m, turn),
      ...ctx.artifactChips.handlers(m),
      ...ctx.choiceChips.handlers(),
      ...ctx.errorCard.handlers(m),
      ...ctx.runtimeFix.handlers(m, turn),
      ...ctx.turnActions.handlers(m, turn, ctx.turnEditor),
      ...ctx.turnEditor.handlers(m, turn),
    };
  }

  _afterDraw(turn) {
    const ctx = this._ctx;
    ctx.artifactChips.place(turn, turn.message);
    AgentRunCards.place(turn, turn.message);
    ctx.tabPreview.place(turn);
    ctx.chain.follow(turn, turn.message);
  }
}

import ChatIcons from '../ChatIcons.js';
import HtmlPatcher from '../../dom/HtmlPatcher.js';
import ToolLabels from './ToolLabels.js';
import TurnData from './TurnData.js';
import MarkdownRenderer from '../../markdown/MarkdownRenderer.js';

export default class AgentRunCards {
  static MARKUP = '<div class="cm-agentruns" res="agentRuns" res-use="agentRun" res-container res-display="agentRuns.length"></div>';

  static CARD = '<div class="cm-agent" res-style="(item.open ? \'open\' : \'\') + (item.running ? \' running\' : \'\')" '
    + 'res-attr="{ \'data-aid\': item.aid }">'
    + '<button class="cm-agent-head" res-onclick="res.toggleAgent"><span class="cm-agent-ic" res-prop="iconHtml" res-html></span>'
    + '<span class="cm-agent-label" res-prop="label"></span>'
    + '<span class="cm-agent-open" res-display="item.conversationId" res-onclick="res.openAgentConversation" '
    + 'res-attr="{ \'data-conv\': item.conversationId || null }">Open conversation</span>'
    + `<span class="cm-chain-caret">${ChatIcons.chevron}</span></button>`
    + '<div class="cm-agent-body">'
    + '<div class="cm-agent-think" res-display="item.thinking" res-style="item.thinkOpen ? \'open\' : \'\'">'
    + '<button class="cm-agent-think-sum" res-onclick="res.toggleAgentThink">Thinking</button>'
    + '<div class="cm-agent-think-body" res-prop="thinking"></div></div>'
    + '<div class="cm-agent-steps" res-prop="steps" res-use="agentStep"></div>'
    + '<div class="cm-agent-text"></div>'
    + '<div class="cm-agent-err" res-display="item.error" res-prop="errorText"></div>'
    + '</div></div>';

  static STEP = '<span class="cm-agent-step" res-style="item.status" res-prop="label"></span>';

  static TEMPLATES = { agentRun: AgentRunCards.CARD, agentStep: AgentRunCards.STEP };

  static _drawn = new WeakMap();

  static model(m) {
    return { agentRuns: TurnData.agentRuns(m).map((run) => AgentRunCards._row(run)) };
  }

  static _row(run) {
    const running = !run.done;
    const name = run.agentName || 'Agent';
    return {
      key: run.invocationId,
      aid: run.invocationId,
      open: running || (run._userToggled ? !!run._open : false),
      running,
      iconHtml: AgentRunCards._icon(run),
      label: running ? name + ' is working…' : run.error ? name + ' failed' : 'Used ' + name,
      conversationId: run.conversationId || '',
      thinking: run.thinking || '',
      thinkOpen: run._thinkToggled ? !!run._thinkOpen : (running && !run.body),
      steps: run.steps.map((step, index) => ({ key: index + ':' + step.tool, status: step.status || 'run', label: ToolLabels.agentStepLabel(step.tool) })),
      error: !!run.error,
      errorText: run.error ? '[' + run.error + ']' : '',
    };
  }

  static _icon(run) {
    if (!run.done) return '<span class="cm-tc-spin"></span>';
    if (run.error) return '<span class="cm-chain-bang">' + ChatIcons.alert + '</span>';
    return ChatIcons.check;
  }

  static handlers(m, turn) {
    const runOf = (row) => TurnData.agentRuns(m).find((run) => run.invocationId === row.aid);
    return {
      toggleAgent: (row, event) => {
        const run = runOf(row);
        if (!run || AgentRunCards._onOpenLink(event)) return;
        run._open = !row.open;
        run._userToggled = true;
        turn.refresh();
      },
      toggleAgentThink: (row) => {
        const run = runOf(row);
        if (!run) return;
        run._thinkOpen = !row.thinkOpen;
        run._thinkToggled = true;
        turn.refresh();
      },
      openAgentConversation: (row, event) => {
        if (event) event.stopPropagation();
        if (row.conversationId) window.dispatchEvent(new CustomEvent('luma-open-conversation', { detail: { conversationId: row.conversationId } }));
      },
    };
  }

  static _onOpenLink(event) {
    return !!(event && event.target && event.target.closest && event.target.closest('.cm-agent-open'));
  }

  static place(turn, m) {
    for (const run of TurnData.agentRuns(m)) {
      const card = AgentRunCards._card(turn, run.invocationId);
      if (!card) continue;
      const running = !run.done;
      const drawn = AgentRunCards._drawn.get(card) || {};
      if (drawn.body !== run.body || drawn.running !== running) {
        HtmlPatcher.apply(card.querySelector('.cm-agent-text'), MarkdownRenderer.render(run.body || '', { streaming: running }) || (running ? ChatIcons.pulse() : ''));
      }
      if (drawn.thinking !== run.thinking) {
        const thinking = card.querySelector('.cm-agent-think-body');
        thinking.scrollTop = thinking.scrollHeight;
      }
      AgentRunCards._drawn.set(card, { body: run.body, running, thinking: run.thinking });
    }
  }

  static _card(turn, invocationId) {
    return [...turn.element.querySelectorAll('.cm-agent')].find((card) => card.getAttribute('data-aid') === String(invocationId)) || null;
  }
}

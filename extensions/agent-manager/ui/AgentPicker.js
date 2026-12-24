import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import AgentEditRequest from './AgentEditRequest.js';

export default class AgentPicker {
  static MODE_ID = 'agent-chat';
  static MARGIN = 8;

  static MARKUP = '<div class="cm-model-group">Chat with agent</div><div res="agents" res-use="agentOption"></div>';

  static GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';

  static OPTION = '<div class="cm-model-opt cm-agent-opt" res-onclick="res.pick" res-attr="{ \'data-agent\': id }">'
    + '<div class="cm-agent-text">'
    + '<div class="cm-agent-name"><span res-prop="name"></span> <span class="cm-model-sub" res-prop="docsText" res-display="docsText"></span></div>'
    + '<div class="cm-model-sub cm-agent-desc" res-prop="description" res-display="description"></div>'
    + '</div>'
    + '<button type="button" class="cm-tune-btn cm-agent-edit" res-display="canEdit" res-onclick="res.edit" res-attr="{ title: editTitle, \'aria-label\': editTitle, \'data-agent-edit\': id }">'
    + AgentPicker.GEAR + '</button></div>';

  static pick(agents, { editable = false } = {}) {
    return new Promise((resolve) => {
      const pop = AgentPicker._popover();
      document.body.appendChild(pop);
      const close = AgentPicker._closer(pop, resolve);
      new ResonantView({
        markup: AgentPicker.MARKUP,
        templates: { agentOption: AgentPicker.OPTION },
        state: { agents: agents.map((agent) => AgentPicker._row(agent, editable)) },
        handlers: {
          pick: (row) => close(agents.find((agent) => String(agent.id) === row.id) || null),
          edit: (row, event) => { event.stopPropagation(); close(null); AgentEditRequest.ask(row.id); },
        },
      }).mount(pop).flush();
      AgentPicker._position(pop);
      AgentPicker._listenOutside(pop, close);
    });
  }

  static _popover() {
    const pop = document.createElement('div');
    pop.className = 'cm-model-pop cm-agent-pop';
    pop.style.position = 'fixed';
    pop.style.bottom = 'auto';
    pop.style.right = 'auto';
    pop.setAttribute('data-cm-overlay', '');
    return pop;
  }

  static _row(agent, editable) {
    return {
      canEdit: !!editable,
      key: String(agent.id),
      id: String(agent.id),
      name: agent.name,
      docsText: agent.kbDocs ? agent.kbDocs + ' knowledge doc' + (agent.kbDocs === 1 ? '' : 's') : '',
      description: agent.description || '',
      editTitle: 'Edit ' + agent.name,
    };
  }

  static _position(pop) {
    const anchor = document.querySelector('.cm-side-mode[data-mode="' + AgentPicker.MODE_ID + '"]')
      || document.querySelector('.cm-chip-mode[data-mode="' + AgentPicker.MODE_ID + '"]');
    const r = anchor && anchor.getBoundingClientRect();
    if (!r) {
      pop.style.left = '50%';
      pop.style.top = '30%';
      pop.style.transform = 'translateX(-50%)';
      return;
    }
    const m = AgentPicker.MARGIN;
    pop.style.left = Math.max(m, Math.min(r.left, window.innerWidth - pop.offsetWidth - m)) + 'px';
    pop.style.top = Math.max(m, Math.min(r.bottom + 6, window.innerHeight - pop.offsetHeight - m)) + 'px';
  }

  static _closer(pop, resolve) {
    const close = (value) => {
      if (close.done) return;
      close.done = true;
      if (close.stop) close.stop();
      pop.remove();
      resolve(value);
    };
    return close;
  }

  static _listenOutside(pop, close) {
    const onDoc = (e) => { if (!pop.contains(e.target)) close(null); };
    const onKey = (e) => { if (e.key === 'Escape') close(null); };
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', onDoc, true);
      document.addEventListener('keydown', onKey, true);
    }, 0);
    close.stop = () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', onDoc, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }
}

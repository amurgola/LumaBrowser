import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class AgentPicker {
  static MODE_ID = 'agent-chat';
  static MARGIN = 8;

  static MARKUP = '<div class="cm-model-group">Chat with agent</div><div res="agents" res-use="agentOption"></div>';

  static OPTION = '<div class="cm-model-opt cm-agent-opt" res-onclick="res.pick" res-attr="{ \'data-agent\': id }">'
    + '<div class="cm-agent-text">'
    + '<div class="cm-agent-name"><span res-prop="name"></span> <span class="cm-model-sub" res-prop="docsText" res-display="docsText"></span></div>'
    + '<div class="cm-model-sub cm-agent-desc" res-prop="description" res-display="description"></div>'
    + '</div></div>';

  static pick(agents) {
    return new Promise((resolve) => {
      const pop = AgentPicker._popover();
      document.body.appendChild(pop);
      const close = AgentPicker._closer(pop, resolve);
      new ResonantView({
        markup: AgentPicker.MARKUP,
        templates: { agentOption: AgentPicker.OPTION },
        state: { agents: agents.map((agent) => AgentPicker._row(agent)) },
        handlers: { pick: (row) => close(agents.find((agent) => String(agent.id) === row.id) || null) },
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

  static _row(agent) {
    return {
      key: String(agent.id),
      id: String(agent.id),
      name: agent.name,
      docsText: agent.kbDocs ? agent.kbDocs + ' knowledge doc' + (agent.kbDocs === 1 ? '' : 's') : '',
      description: agent.description || '',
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

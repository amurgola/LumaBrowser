import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class AgentCard {
  static TEMPLATE = '<div class="luma-card luma-card--center" res-attr="{ \'data-agent-id\': id }">'
    + '<div class="luma-card-main">'
    + '<div class="luma-card-name" res-prop="name"></div>'
    + '<div class="luma-card-desc" res-prop="description"></div>'
    + '<div class="am-card-meta" res-prop="chips" res-use="chip"></div>'
    + '</div>'
    + '<div class="luma-card-actions">'
    + UiParts.button({ label: 'Edit', on: 'edit' })
    + UiParts.button({ label: 'Export', on: 'exportAgent' })
    + UiParts.button({ label: 'Delete', on: 'deleteAgent', tone: 'danger' })
    + '</div></div>';

  static TEMPLATES = { agentCard: AgentCard.TEMPLATE };

  static row(agent, modelLabel) {
    const toolCount = (agent.tools && agent.tools.length) || 0;
    const docCount = agent.kbDocs || 0;
    return {
      key: String(agent.id),
      id: String(agent.id),
      name: agent.name,
      description: agent.description || 'No description',
      chips: [modelLabel, AgentCard.plural(toolCount, 'tool')]
        .concat(docCount ? [AgentCard.plural(docCount, 'knowledge doc')] : [])
        .concat(agent.memory === true ? ['uses memory'] : []),
    };
  }

  static plural(n, word) {
    return n + ' ' + word + (n === 1 ? '' : 's');
  }
}

import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import AgentKnowledgeSection from './AgentKnowledgeSection.js';

export default class AgentForm {
  static BLANK = { name: '', description: '', systemPrompt: '', modelRef: null, tools: [], memory: false };

  static MEMORY_LABEL = 'Let this agent use my memory';
  static UNAVAILABLE_PREFIX = 'Unavailable: ';

  static TEMPLATE = '<form class="luma-form" res="form" res-display="formOpen" res-onsubmit="res.save">'
    + '<h3 class="luma-form-title" res-prop="title"></h3>'
    + '<label class="luma-field"><span>Name</span>'
    + '<input name="name" type="text" res-prop="name" placeholder="Research" /></label>'
    + '<label class="luma-field"><span>Description</span>'
    + '<input name="description" type="text" res-prop="description" placeholder="Searches the web and summarises findings" /></label>'
    + '<label class="luma-field"><span>System prompt</span>'
    + '<textarea name="systemPrompt" rows="5" res-prop="systemPrompt" placeholder="You are a meticulous research assistant…"></textarea></label>'
    + '<label class="luma-field"><span>Model</span>'
    + '<select name="modelRef" res-prop="modelRef" res-options="modelOptions"></select></label>'
    + '<div class="luma-field"><span>Tools <small>(LLM access is always included)</small></span>'
    + '<div class="am-tools luma-scrollbox">'
    + '<div class="luma-empty" res-display="form.toolGroups.length === 0">No tools available. The agent will be LLM-only.</div>'
    + '<div class="am-toolgroups" res-prop="toolGroups" res-use="amToolGroup"></div>'
    + '</div></div>'
    + '<div class="luma-field"><span>Memory <small>(off unless you turn it on; the agent then reads what you saved '
    + 'under Setup > Knowledge and saves when you ask it to remember something)</small></span>'
    + UiParts.check('memory', { label: AgentForm.MEMORY_LABEL }) + '</div>'
    + '<div class="luma-field"><span>Knowledge base <small>(PDF, text, Markdown, or HTML; the agent '
    + 'searches these documents before answering)</small></span>'
    + AgentKnowledgeSection.MARKUP + '</div>'
    + '<div class="luma-form-err" res-prop="error"></div>'
    + '<div class="luma-form-actions">'
    + UiParts.button({ label: 'Cancel', on: 'cancel' })
    + '<button type="submit" class="luma-btn primary" res-prop="submitLabel"></button>'
    + '</div></form>';

  static TOOL_GROUP = '<div class="am-toolgroup"><div class="am-toolgroup-label" res-prop="label"></div>'
    + '<div res-prop="tools" res-use="amTool"></div></div>';

  static TOOL = '<label class="am-tool"><input type="checkbox" res-prop="checked" res-attr="{ \'data-tool\': name }"> '
    + '<span res-prop="label"></span></label>';

  static TEMPLATES = { amToolGroup: AgentForm.TOOL_GROUP, amTool: AgentForm.TOOL, ...AgentKnowledgeSection.TEMPLATES };

  static draft(view) {
    const editing = !!view.agent;
    const current = view.agent || AgentForm.BLANK;
    const selected = new Set(current.tools || []);
    return {
      title: editing ? 'Edit agent' : 'New agent',
      submitLabel: editing ? 'Save' : 'Create agent',
      name: current.name || '',
      description: current.description || '',
      systemPrompt: current.systemPrompt || '',
      modelRef: current.modelRef || '',
      modelOptions: AgentForm._modelOptions(view, current),
      toolGroups: (view.toolGroups || []).map((group) => AgentForm._toolGroup(group, selected)),
      memory: current.memory === true,
      kbSaved: editing,
      kbDocs: [],
      error: '',
    };
  }

  static collect(draft) {
    const name = String(draft.name || '').trim();
    if (!name) return { error: 'Name is required.' };
    return {
      patch: {
        name,
        description: String(draft.description || '').trim(),
        systemPrompt: String(draft.systemPrompt || ''),
        modelRef: draft.modelRef || null,
        tools: draft.toolGroups.flatMap((group) => group.tools).filter((tool) => tool.checked).map((tool) => tool.name),
        memory: draft.memory === true,
      },
    };
  }

  static _modelOptions(view, current) {
    const first = { value: '', label: 'App default' + (view.defaultRef ? ' (' + view.modelLabel(view.defaultRef) + ')' : '') };
    const models = view.models.map((model) => ({ value: model.ref, label: model.label }));
    const missing = current.modelRef && !view.models.some((model) => model.ref === current.modelRef)
      ? [{ value: current.modelRef, label: AgentForm.UNAVAILABLE_PREFIX + current.modelRef, disabled: true }]
      : [];
    return [first].concat(models, missing);
  }

  static _toolGroup(group, selected) {
    return {
      key: String(group.id || group.label),
      label: group.label || group.id,
      tools: (group.tools || []).map((tool) => ({ key: tool.name, name: tool.name, label: tool.label || tool.name, checked: selected.has(tool.name) })),
    };
  }
}

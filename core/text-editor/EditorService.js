const EditorContext = require('./EditorContext');
const EditorTools = require('./EditorTools');
const EditorModels = require('./EditorModels');
const EditorFeatureRegistry = require('./EditorFeatureRegistry');
const SuggestionTool = require('./suggestion/SuggestionTool');
const RewriteTool = require('./rewrite/RewriteTool');
const AssistTool = require('./assist/AssistTool');
const ComposeTool = require('./compose/ComposeTool');

class EditorService {
  static AI_OFF = 'The editor\'s AI help is turned off. Turn it on in Setup.';
  static NO_MODEL = 'No model is set up for the editor yet. Open Setup to pick one.';

  constructor({ chat, capabilities, features = EditorFeatureRegistry.shared, listModels = EditorModels.list, keepsSidePrompts = EditorModels.keepsSidePrompts }) {
    this._capabilities = capabilities;
    this._features = features;
    this._listModels = listModels;
    this._keepsSidePrompts = keepsSidePrompts;
    this._tools = new EditorTools([
      new SuggestionTool({ chat }),
      new RewriteTool({ chat, findAction: (context, id) => features.selectionAction(context, id) }),
      new AssistTool({ chat }),
      new ComposeTool({ chat, lookups: (context, text) => features.lookups(context, text) }),
    ], { enrich: (context, args) => this._enriched(context, args) });
  }

  capabilities() {
    const current = this._capabilities.current(this._tools.names());
    return {
      ...current,
      mentions: this._features.hasMentions(),
      sidePromptsKept: !!this._keepsSidePrompts(current.model),
      choice: this._capabilities.choice(),
    };
  }

  chooseAi(changes) {
    this._capabilities.choose(changes);
    return this.capabilities();
  }

  models() {
    return this._listModels();
  }

  async runTool(name, rawContext, args) {
    const allowed = this._capabilities.current();
    if (!allowed.ai) throw new Error(allowed.reason === 'off' ? EditorService.AI_OFF : EditorService.NO_MODEL);
    return this._tools.run(name, rawContext, args);
  }

  selectionActions(rawContext) {
    const actions = this._features.selectionActions(EditorContext.from(rawContext));
    return { actions: actions.map(({ id, label, working }) => ({ id, label, working })) };
  }

  searchMentions(query, rawContext) {
    return this._features.searchMentions(query, EditorContext.from(rawContext));
  }

  mentionContext(item, rawContext) {
    return this._features.mentionContext(item, EditorContext.from(rawContext));
  }

  _enriched(context, args) {
    const model = context.model || this._capabilities.current().model;
    return this._features.enrich({ ...context, model }, args);
  }
}

module.exports = EditorService;

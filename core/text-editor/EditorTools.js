const EditorContext = require('./EditorContext');

class EditorTools {
  constructor(tools, { enrich = (context) => context } = {}) {
    this._byName = new Map(tools.map((tool) => [tool.constructor.NAME, tool]));
    this._enrich = enrich;
  }

  names() {
    return [...this._byName.keys()];
  }

  async run(name, rawContext, args) {
    const tool = this._byName.get(name);
    if (!tool) throw new Error(`The editor has no tool named ${name}`);
    const context = EditorContext.from(rawContext);
    if (!EditorContext.allows(context, name)) throw new Error(`This editor was not given the ${name} tool`);
    return tool.run({ ...args, context: this._enriched(context, args) });
  }

  _enriched(context, args) {
    try { return this._enrich(context, args); } catch (_) { return context; }
  }
}

module.exports = EditorTools;

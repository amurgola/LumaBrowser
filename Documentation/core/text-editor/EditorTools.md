# EditorTools

`core/text-editor/EditorTools.js`

The tools an editor can call by name: suggestion, rewrite, assist and compose. [EditorService](EditorService.md) builds it. Code, story and other kinds of help join here.

## Methods

- `constructor(tools, { enrich })`: each tool's class has a static `NAME` and the instance a `run(args)`. `enrich(context, args)` adds what the registered features know ([EditorFeatureRegistry](EditorFeatureRegistry.md)`.enrich`, through [EditorService](EditorService.md)); when it throws the tool gets the plain context.
- `names()`.
- `run(name, rawContext, args)`: throws for an unknown tool or one the context does not list; otherwise runs the tool with `{ ...args, context }`, the context passed through [EditorContext](EditorContext.md)`.from` and then `enrich`.

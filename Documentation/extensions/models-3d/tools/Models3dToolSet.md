# Models3dToolSet

`extensions/models-3d/tools/Models3dToolSet.js`

Data only: the add-on's tools as chat and MCP clients see them.

## Tools

- `design_3d_part { title, code, revises? }`: `code` is a complete OpenSCAD program, `revises` the artifact id of the
  part it changes.
- `generate_3d_model { image?, imagePath?, title?, resolution?, seed?, faces?, texture? }`: a textured GLB from one
  picture, given as an artifact id of the chat or a file path.
- `show_3d_model { path?, model?, inTab? }`: a 3D file by its full path, or a saved model by its id.

## The wording

The description of `design_3d_part` is what teaches a model to write a part that comes out right: millimetres and Z up,
plain OpenSCAD with no `include`, `use` or `import` (there are no libraries or files to load), dimensions in named
variables, `$fn` between 48 and 96, joined shapes that overlap and cutting shapes that poke out (or the body is not
closed), `minkowski()` kept small, and the printing basics. It also says the tool is not for organic shapes.

The description of `generate_3d_model` covers those: characters, creatures, props. It says what a good picture is (one
whole object, a plain background, a three-quarter view), that the hidden sides are guessed, that it takes minutes and
unloads the image model, and where the user installs the engine. It also holds the way from text to 3D: generate a
picture of the object first, then pass that picture. There is no text-to-3D tool.

`show_3d_model` and `generate_3d_model` are withheld from turns run for someone else
([HostOnlyTools](../../../core/llm-server/chat/router/HostOnlyTools.md)); `design_3d_part` is not.

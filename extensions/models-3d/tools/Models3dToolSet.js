class Models3dToolSet {
  static DESIGN = 'design_3d_part';
  static SHOW = 'show_3d_model';
  static GENERATE = 'generate_3d_model';

  static TOOLS = [
    {
      name: Models3dToolSet.DESIGN,
      description:
        'Design a 3D part from a description by writing it as an OpenSCAD program: brackets, holders, enclosures, '
        + 'clips, knobs, stands, gears, name plates, anything with dimensions, also for 3D printing. The program is '
        + 'built on this computer, the user sees the part in a 3D viewer in the chat and can download it as STL, '
        + 'and you get its measurements back (size, volume, whether it is one closed body) to check against what '
        + 'was asked. Units are millimetres and Z is up. Write plain OpenSCAD: no include, use or import (no '
        + 'BOSL2, no MCAD, no files). Put the dimensions in named variables at the top. Set $fn between 48 and 96 '
        + 'for round shapes. Make shapes that are joined overlap by a little, and make cutting shapes poke out past '
        + 'the surface they cut (0.01 or more), or the body does not come out closed. Round edges with hull() of '
        + 'spheres or cylinders, or offset() on a 2D outline before linear_extrude; keep minkowski() small, it is '
        + 'slow. text() has the Liberation Sans, Serif and Mono fonts. For a printed part think about how it lies '
        + 'on the printer bed: a flat bottom, walls of 1.2 mm or more, no steep overhangs. Not for organic shapes '
        + 'such as characters, animals or faces.',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'A short name for the part, e.g. "Headphone hook, 25 mm desk".' },
          code: { type: 'string', description: 'The complete OpenSCAD program. Always the whole program, never a fragment.' },
          revises: { type: 'string', description: 'When this corrects or changes a part made earlier in this chat: the artifact id of that part (art_...), so the user gets a new version of it instead of a second part.' },
        },
        required: ['title', 'code'],
      },
    },
    {
      name: Models3dToolSet.GENERATE,
      description:
        'Make a textured 3D model (GLB) of an object from ONE picture of it, on this computer\'s graphics card: '
        + 'characters, creatures, props, furniture, vehicles, anything organic or sculpted that code cannot '
        + 'describe. It takes a few minutes and the image model is unloaded while it runs. The picture must show '
        + 'one whole object, best on a plain background and from a three-quarter view; the sides it does not show '
        + 'are guessed. To make a model from a description, first generate a picture of the object that way with '
        + 'the image tool, then pass that picture here. The user sees the result in a 3D viewer in the chat and '
        + 'can download it as GLB or, at a chosen height, as STL. For parts with exact dimensions use '
        + 'design_3d_part instead. Needs the 3D engine and its model, which the user installs in Setup, 3D Models.',
      inputSchema: {
        type: 'object',
        properties: {
          image: { type: 'string', description: 'Id of a picture in this chat (the artifact catalog lists attached and generated pictures as art_...).' },
          imagePath: { type: 'string', description: 'Alternative to image: full path of a PNG, JPEG or WebP file on this computer.' },
          title: { type: 'string', description: 'A short name for the model, e.g. "Goblin scout".' },
          resolution: { type: 'number', description: 'Detail of the shape: 512 (fast, light), 1024 (default) or 1536 (slow, needs a large card). Leave out unless the user asks.' },
          seed: { type: 'number', description: 'A whole number; another seed gives another guess at the hidden sides. Leave out for the default.' },
          faces: { type: 'number', description: 'How many triangles the finished model has at most (1000 or more). Leave out for the default; lower for a light game or web asset.' },
          texture: { type: 'boolean', description: 'false for the bare shape without colours, which is quicker.' },
        },
      },
    },
    {
      name: Models3dToolSet.SHOW,
      description:
        'Show a 3D model to the user in the 3D viewer: a 3D file on this computer (GLB, glTF, STL, OBJ, 3MF, PLY or '
        + '3DS, given by its full path) or a model saved earlier (by its model id). In a chat it appears as an '
        + 'artifact; set inTab to also open it in a browser tab.',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Full path of a 3D file on this computer.' },
          model: { type: 'string', description: 'Id of a saved model (m3d_...). Alternative to path.' },
          inTab: { type: 'boolean', description: 'true to also open the model in a browser tab.' },
        },
      },
    },
  ];
}

module.exports = Models3dToolSet;

module.exports = {
  id: 'models-3d',
  name: '3D Models',
  version: '0.1.0',
  description:
    'Design printable parts from a description, make a textured 3D model from a picture, and view 3D files '
    + '(GLB, STL, OBJ, 3MF, PLY, 3DS) in a tab. Parts are written as OpenSCAD code and built on this computer '
    + '(the OpenSCAD engine, GPL, is downloaded on first use); models from pictures use TRELLIS.2 on the '
    + 'trellis.cpp engine (MIT), installed from Setup and run on your own graphics card.',
  dependencies: {
    required: {
      'core:browser': {},
    },
  },
  main: './main.js',
  mcpTools: { file: './mcp-tools.js' },
  routes: { file: './routes.js' },
  setupTab: {
    id: 'models-3d',
    label: '3D Models',
    group: 'engines',
    file: './setup-ui.js',
    assets: ['./setup-ui.css', './ui/setup/EngineRows.js', './ui/setup/EngineSetupTab.js'],
  },
  distributable: true,
};

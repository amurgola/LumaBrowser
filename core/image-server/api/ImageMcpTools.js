const McpResult = require('../../shell/McpResult');
const EditFrames = require('../EditFrames');
const OutpaintCanvas = require('../region/OutpaintCanvas');
const ImageApiInputs = require('./ImageApiInputs');

class ImageMcpTools {
  static SOURCE = 'core.image';

  static SETTINGS = {
    seed: { type: 'number', description: 'Seed for a repeatable picture. Default: a random one, reported in the reply.' },
    steps: { type: 'number', description: 'Sampling steps. Default: the model\'s own (or what the user tuned for it).' },
    cfgScale: { type: 'number', description: 'Guidance scale. Default: the model\'s own.' },
    sampler: { type: 'string', description: 'sd.cpp sampler name, e.g. euler, euler_a, dpm++2m. Default: the model\'s own.' },
    scheduler: { type: 'string', description: 'sd.cpp scheduler name, e.g. discrete, karras, simple. Default: the model\'s own.' },
    negativePrompt: { type: 'string', description: 'What to keep out of the picture (models that read a negative prompt).' },
    timeoutSeconds: { type: 'number', description: `How long to wait, model load included (default ${ImageApiInputs.DEFAULT_TIMEOUT_SECONDS}, max ${ImageApiInputs.MAX_TIMEOUT_SECONDS}). The render is stopped when it runs out.` },
  };

  static PICTURE = 'base64 PNG or JPEG, or a data URL';

  static TOOLS = [
    {
      name: 'image_generate',
      mutating: true,
      description: 'Generate a picture from a text prompt with LumaBrowser\'s local image models (on this computer\'s graphics card, or on a paired '
        + 'LumaBrowser when the user chose one for images). The first call may load the model, which can take a minute or more. Replies with the '
        + 'picture and the model, size, seed and settings it was made with. Nothing is saved to disk. image_models lists the installed models.',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string', description: 'What to draw.' },
          model: { type: 'string', description: 'Id of an installed generation model (image_models). Default: the user\'s generation default.' },
          width: { type: 'number', description: 'Width in pixels, with height. Default: the model\'s native size.' },
          height: { type: 'number', description: 'Height in pixels, with width.' },
          aspect: { type: 'string', enum: ImageApiInputs.ASPECTS, description: 'A shape at the model\'s native area instead of a pixel size.' },
          count: { type: 'number', description: `How many pictures, 1 to ${ImageApiInputs.MAX_COUNT} (seeds count up from the first). Default 1.` },
          ...ImageMcpTools.SETTINGS,
        },
        required: ['prompt'],
      },
    },
    {
      name: 'image_edit',
      mutating: true,
      description: 'Edit a picture by instruction ("make it night", "replace the hat with a crown") with LumaBrowser\'s local image models. Runs on '
        + 'an edit model when one is installed, else as img2img on the generation model (the reply says which). A mask confines the edit to its '
        + 'white area and the rest of the source is kept pixel for pixel; a frame other than match extends the picture to that shape (outpaint). '
        + 'References are extra pictures the edit draws from (a face, an outfit). Replies with the edited picture and what was done. Nothing is saved.',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string', description: 'The edit instruction.' },
          image: { type: 'string', description: `The picture to edit: ${ImageMcpTools.PICTURE}.` },
          imagePath: { type: 'string', description: 'Instead of image: the absolute path of a PNG or JPEG file on this computer.' },
          mask: { type: 'string', description: `Optional: ${ImageMcpTools.PICTURE}, the size of the source, white where the edit goes and black elsewhere.` },
          maskPath: { type: 'string', description: 'Instead of mask: the absolute path of the mask file.' },
          references: {
            type: 'array',
            description: 'Optional extra pictures the edit draws from, in order (image 2, image 3, ...). The edit model caps how many are used.',
            items: {
              type: 'object',
              properties: {
                image: { type: 'string', description: ImageMcpTools.PICTURE },
                imagePath: { type: 'string', description: 'Absolute path of a PNG or JPEG file' },
                use: { type: 'string', description: 'What it is for, e.g. "face" or "outfit"' },
              },
            },
          },
          model: { type: 'string', description: 'Id of an installed edit-capable model (image_models). Default: the user\'s edit default.' },
          frame: { type: 'string', enum: EditFrames.NAMES, description: 'Output shape. match (default) keeps the source\'s; another shape extends the picture.' },
          anchor: { type: 'string', enum: OutpaintCanvas.ANCHORS, description: 'With a frame: where the source sits in the new shape (default center).' },
          strength: { type: 'number', description: 'img2img fallback only: 0 to 1, how far the picture may move from the source (default 0.8).' },
          keepUnchanged: { type: 'boolean', description: 'false to keep the raw render; by default the source is restored wherever the render did not visibly change.' },
          ...ImageMcpTools.SETTINGS,
        },
        required: ['prompt'],
      },
    },
    {
      name: 'image_models',
      description: 'List the image models installed in LumaBrowser and which can generate or edit, the user\'s defaults, how image_edit runs when no '
        + 'model is named (edit-model, unified, img2img or remote-editor), and whether a paired LumaBrowser serves images instead of this computer.',
      inputSchema: { type: 'object', properties: {}, required: [] },
    },
  ];

  constructor({ service }) {
    this._service = service;
    this._routes = {
      image_generate: (args, opts) => this._picture(this._service.generate(args, { signal: opts.signal || null })),
      image_edit: (args, opts) => this._picture(this._service.edit(args, { signal: opts.signal || null })),
      image_models: () => this._models(),
    };
  }

  handler() {
    return (toolName, args, opts) => this._handle(toolName, args || {}, opts || {});
  }

  async _handle(toolName, args, opts) {
    const route = this._routes[toolName];
    if (!route) return McpResult.error(`Unknown image tool: ${toolName}`);
    try {
      return await route(args, opts);
    } catch (error) {
      return McpResult.error(error.message || 'image tool failed');
    }
  }

  async _picture(pending) {
    const reply = await pending;
    if (!reply.success) return McpResult.error(reply.error);
    const pictures = reply.images.map((image) => ({ type: 'image', data: image.base64, mimeType: image.mime }));
    return { content: [...pictures, { type: 'text', text: ImageMcpTools.summary(reply) }] };
  }

  async _models() {
    const reply = await this._service.models();
    if (!reply.success) return McpResult.error(reply.error);
    return McpResult.text(reply);
  }

  static summary(reply) {
    const verb = reply.tool === 'image_edit' ? 'Edited the picture' : `Generated ${reply.images.length} picture${reply.images.length === 1 ? '' : 's'}`;
    const how = reply.mode ? ` (${reply.mode})` : '';
    const model = reply.model ? ` with "${reply.model}"${how}` : how;
    const pictures = reply.images.map((image) => `${image.width || '?'}x${image.height || '?'} seed ${image.seed}`).join('; ');
    const settings = ImageMcpTools._settingsText(reply.settings);
    const notes = reply.notes && reply.notes.length ? ` Notes: ${reply.notes.join('; ')}.` : '';
    return `${verb}${model} in ${(reply.ms / 1000).toFixed(1)} s: ${pictures}${settings}.${notes} Not saved to disk: the picture is only in this reply.`;
  }

  static _settingsText(settings) {
    const s = settings || {};
    const parts = [
      s.steps != null ? `${s.steps} steps` : null,
      s.cfgScale != null ? `cfg ${s.cfgScale}` : null,
      s.sampler ? `sampler ${s.sampler}` : null,
      s.scheduler ? `scheduler ${s.scheduler}` : null,
    ].filter(Boolean);
    return parts.length ? `, ${parts.join(', ')}` : '';
  }
}

module.exports = ImageMcpTools;

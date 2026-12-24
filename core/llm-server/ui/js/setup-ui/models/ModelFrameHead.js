import ModelRowParts from '../../models/ModelRowParts.js';
import ModelFrames from './ModelFrames.js';

export default class ModelFrameHead {
  static FORMAT_NAMES = Object.freeze({ gguf: 'GGUF', mlx: 'MLX', ninfer: 'NInfer', basalt: 'Basalt' });

  static INSTALL_ACT = 'install-runtime';

  static head(frame, frameworks) {
    return { key: `frame:${frame.key}`, kind: 'frame', frameKey: frame.key, parts: ModelFrameHead._parts(frame, frameworks) };
  }

  static label(frame, frameworks) {
    if (frame.kind === ModelFrames.UNLOADABLE) return 'Not loadable';
    if (frame.kind === ModelFrames.COMPANION) return 'Companion files';
    return ModelFrameHead._frameworkName(frame.frameworkId, frameworks);
  }

  static summary(frame) {
    if (frame.kind === ModelFrames.UNLOADABLE) return `${ModelFrameHead._holds(frame)} no framework on this PC loads`;
    if (frame.kind === ModelFrames.COMPANION) return `${ModelFrameHead._count(frame.models.length, 'file', 'files')} loaded with a model, not on their own`;
    return frame.kind === ModelFrames.MISSING ? `${ModelFrameHead._holds(frame)}; the framework is not installed` : ModelFrameHead._holds(frame);
  }

  static _parts(frame, frameworks) {
    if (frame.kind === ModelFrames.UNLOADABLE) return [ModelFrameHead._unloadable(frame)];
    if (frame.kind === ModelFrames.COMPANION) return ModelFrameHead._companions(frame);
    const name = ModelFrameHead._frameworkName(frame.frameworkId, frameworks);
    if (frame.kind === ModelFrames.MISSING) return ModelFrameHead._missing(frame, name, frameworks);
    return [ModelFrameHead._title(name), ModelFrameHead._meta(ModelFrameHead._holds(frame))];
  }

  static _missing(frame, name, frameworks) {
    const parts = [ModelFrameHead._title(`${name}: not installed`), ModelFrameHead._meta(ModelFrameHead._holds(frame))];
    if (!frame.runtimeId) return parts;
    const build = ModelFrameHead._buildName(frame.runtimeId, frameworks);
    return parts.concat(ModelRowParts.action('install', ModelFrameHead.INSTALL_ACT, `Install ${build}`, { runtimeId: frame.runtimeId }));
  }

  static _unloadable(frame) {
    const count = frame.models.length;
    const formats = ModelFrameHead._formatsText(frame.formats);
    const these = count === 1 ? `this ${formats} model` : `these ${count} ${formats} models`;
    return ModelRowParts.text('note', `No framework on this PC loads ${these}.`, 'model-frame-note');
  }

  static _companions(frame) {
    const files = ModelFrameHead._count(frame.models.length, 'file', 'files');
    return [ModelFrameHead._title('Companion files'), ModelFrameHead._meta(`${files}, loaded with a model, not on their own`)];
  }

  static _holds(frame) {
    const count = frame.models.length;
    const formats = ModelFrameHead._formatsText(frame.formats);
    return `${count} ${formats ? `${formats} ` : ''}${count === 1 ? 'model' : 'models'}`;
  }

  static _formatsText(formats) {
    return formats.map((format) => ModelFrameHead.FORMAT_NAMES[format] || format).join(' and ');
  }

  static _count(count, one, many) {
    return `${count} ${count === 1 ? one : many}`;
  }

  static _title(text) {
    return ModelRowParts.text('name', text, 'model-frame-name');
  }

  static _meta(text) {
    return ModelRowParts.text('meta', text, 'model-frame-meta');
  }

  static _frameworkName(frameworkId, frameworks) {
    return frameworks && frameworks.view ? frameworks.nameOf(frameworkId) || frameworkId : frameworkId;
  }

  static _buildName(runtimeId, frameworks) {
    return frameworks && frameworks.view ? frameworks.buildName(runtimeId) || runtimeId : runtimeId;
  }
}

import LibraryScan from './LibraryScan.js';
import ModelListController from './ModelListController.js';

export default class ModelList {
  static LLM_LIST_NS = 'mlLlmRows';

  static _controllers = new WeakMap();

  static mount(mountEl, ns, opts) {
    if (!mountEl) return null;
    const existing = ModelList._controllers.get(mountEl);
    if (existing) return existing;
    const options = opts || {};
    const controller = new ModelListController(mountEl, options);
    ModelList._controllers.set(mountEl, controller);
    ModelList._mountLibraryScan(mountEl, ns, options);
    return controller;
  }

  static mountLibraryScan(mountEl, opts) {
    return LibraryScan.mount(mountEl, opts);
  }

  static _mountLibraryScan(mountEl, ns, options) {
    const wanted = options.libraryScan || (options.libraryScan !== false && ns === ModelList.LLM_LIST_NS);
    if (!wanted) return;
    LibraryScan.mount(mountEl, typeof options.libraryScan === 'object' && options.libraryScan ? options.libraryScan : {});
  }
}

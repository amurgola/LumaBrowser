import WidgetFrame from './WidgetFrame.js';

export default class WidgetCards {
  constructor(doc, handlers) {
    this._doc = doc;
    this._handlers = handlers;
    this._frames = new Map();
  }

  card(rootId, title, { kind } = {}) {
    const frame = new WidgetFrame(this._doc, { rootId, title, kind }, this._handlers);
    this._frames.set(rootId, frame);
    return frame;
  }

  tombstone(rootId = null) {
    const frame = new WidgetFrame(this._doc, { rootId, tombstone: true }, this._handlers);
    if (rootId) this._frames.set(rootId, frame);
    return frame;
  }

  find(rootId) {
    return this._frames.get(rootId) || null;
  }

  forget(rootId) {
    this._frames.delete(rootId);
  }

  setScheduled(scheduledRootIds) {
    for (const [rootId, frame] of this._frames) frame.setScheduled(scheduledRootIds.has(rootId));
  }
}

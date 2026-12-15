export default class DropTargets {
  static DRAG_TYPE = 'text/plain';

  static start(event, itemKey) {
    event.dataTransfer.setData(DropTargets.DRAG_TYPE, itemKey);
    event.dataTransfer.effectAllowed = 'move';
  }

  static over(entry, event) {
    event.preventDefault();
    if (!entry.dropping) entry.dropping = true;
  }

  static leave(entry) {
    if (entry.dropping) entry.dropping = false;
  }

  static drop(entry, event, onDrop) {
    event.preventDefault();
    event.stopPropagation();
    entry.dropping = false;
    const itemKey = event.dataTransfer.getData(DropTargets.DRAG_TYPE);
    if (itemKey) onDrop(itemKey, entry.target);
  }
}

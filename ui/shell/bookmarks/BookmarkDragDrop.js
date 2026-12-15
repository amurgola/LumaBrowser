export default class BookmarkDragDrop {
  constructor({ tree }) {
    this._tree = tree;
    this._dragId = null;
  }

  start(row, event) {
    this._dragId = row.id;
    event.dataTransfer.effectAllowed = 'move';
    try { event.dataTransfer.setData('text/plain', row.id); } catch (_) {}
  }

  end(row) {
    this._dragId = null;
    row.dropTarget = false;
  }

  over(row, event) {
    if (!this._dragId || this._dragId === row.id) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (row.type === 'folder') row.dropTarget = true;
  }

  leave(row) {
    row.dropTarget = false;
  }

  async drop(row, event) {
    event.preventDefault();
    row.dropTarget = false;
    const dragged = this._dragId;
    this._dragId = null;
    if (!dragged || dragged === row.id) return;
    const draggedNode = this._tree.nodes.find((node) => node.id === dragged);
    if (row.type === 'folder' && draggedNode && draggedNode.type === 'bookmark') {
      await window.bookmarksAPI.move(dragged, row.id);
    } else {
      await this._tree.reorderTopLevel(dragged, row.id);
    }
    this._tree.reload();
  }
}

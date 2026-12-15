class TaskTitle {
  static MAX = 120;
  static FALLBACK = 'Follow up';

  static of(item) {
    const source = item || {};
    const firstLine = String(source.content || '').split('\n').map((line) => line.trim()).find(Boolean) || '';
    const title = String(source.title || '').trim() || firstLine || (source.senderName ? `From ${source.senderName}` : TaskTitle.FALLBACK);
    return title.length > TaskTitle.MAX ? `${title.slice(0, TaskTitle.MAX - 3).trimEnd()}...` : title;
  }
}

module.exports = TaskTitle;

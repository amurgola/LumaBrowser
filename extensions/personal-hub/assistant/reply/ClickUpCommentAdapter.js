const ChannelAdapter = require('./ChannelAdapter');
const ReplyChannel = require('../models/ReplyChannel');
const BoardService = require('../../board/BoardService');
const ClickUpClient = require('../../board/ClickUpClient');

class ClickUpCommentAdapter extends ChannelAdapter {
  static APP = 'clickup';
  static KIND = 'clickup';
  static TASK_IN_URL = /\/t\/(?:\d+\/)?([A-Za-z0-9_-]+)/;
  static ALL_TASKS = { includeArchived: true, includeHidden: true, limit: 100000 };

  constructor({ tasks, sources, secrets, fetchImpl = null }) {
    super();
    this._tasks = tasks;
    this._sources = sources;
    this._secrets = secrets;
    this._fetchImpl = fetchImpl;
  }

  get channel() {
    return ReplyChannel.SAME_THREAD;
  }

  canReach({ item = null } = {}) {
    return !!this._target(item);
  }

  async send({ text, item = null }) {
    const target = this._target(item);
    if (!target) return ClickUpCommentAdapter._failed('This item is not a ClickUp task the board imports with a token.');
    const client = new ClickUpClient({ token: target.token, fetchImpl: this._fetchImpl });
    let posted;
    try {
      posted = await client.postComment(target.taskId, text);
    } catch (error) {
      return ClickUpCommentAdapter._failed(`ClickUp refused the comment: ${(error && error.message) || error}`);
    }
    if (!await ClickUpCommentAdapter._shows(client, target.taskId, posted && posted.id, text)) {
      return ClickUpCommentAdapter._failed('ClickUp took the comment but it did not show on the task; check it by hand before anything is sent again.');
    }
    return { ok: true, error: '', threadId: item.threadId || null };
  }

  static taskIdOf(url) {
    return (String(url || '').match(ClickUpCommentAdapter.TASK_IN_URL) || [])[1] || null;
  }

  _target(item) {
    if (!item || item.channel !== ClickUpCommentAdapter.APP) return null;
    const taskId = ClickUpCommentAdapter.taskIdOf(item.url);
    if (!taskId) return null;
    const task = this._tasks.list(ClickUpCommentAdapter.ALL_TASKS).find((candidate) => candidate.remoteId === taskId && candidate.sourceId);
    const source = task ? this._sources.get(task.sourceId) : null;
    if (!source || source.kind !== ClickUpCommentAdapter.KIND) return null;
    const token = this._secrets.get(BoardService.tokenId(source.id));
    return token ? { taskId, token } : null;
  }

  static async _shows(client, taskId, commentId, text) {
    if (commentId == null) return false;
    try {
      const comments = await client.taskComments(taskId);
      return comments.some((comment) => String(comment.id) === String(commentId) && String(comment.comment_text || '').trim() === String(text).trim());
    } catch (_) {
      return false;
    }
  }

  static _failed(error) {
    return { ok: false, error, threadId: null };
  }
}

module.exports = ClickUpCommentAdapter;

const JsonColumn = require('../../../core/database/JsonColumn');

class NotificationRepository {
  static CHUNK = 400;

  constructor(db) {
    this._db = db;
  }

  insert(row) {
    this._db.run(
      `INSERT INTO hub_notifications (id, received_at, app, host, partition, tab_title, title, body, url, tag, sender, thread_key, thread_id, dedupe_key, data)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      row.id, row.receivedAt, row.app || '', row.host || '', row.partition || '', row.tabTitle || '', row.title || '', row.body || '',
      row.url || '', row.tag || '', row.sender || '', row.threadKey || '', row.threadId || null, row.dedupeKey || '',
      row.data == null ? null : JSON.stringify(row.data),
    );
    return this.get(row.id);
  }

  get(id) {
    const row = this._db.query('SELECT * FROM hub_notifications WHERE id = ?', id)[0];
    return row ? NotificationRepository.hydrate(row) : null;
  }

  hasDedupe(dedupeKey, sinceIso) {
    if (!dedupeKey) return false;
    const row = this._db.query('SELECT 1 AS ok FROM hub_notifications WHERE dedupe_key = ? AND received_at >= ? LIMIT 1', dedupeKey, sinceIso)[0];
    return !!row;
  }

  listForThread(threadId, { limit = 50 } = {}) {
    return this._db.query('SELECT * FROM hub_notifications WHERE thread_id = ? ORDER BY received_at DESC LIMIT ?', threadId, limit)
      .map(NotificationRepository.hydrate);
  }

  latestForThreads(threadIds) {
    const ids = [...new Set((Array.isArray(threadIds) ? threadIds : []).filter(Boolean).map(String))];
    const latest = {};
    for (let i = 0; i < ids.length; i += NotificationRepository.CHUNK) {
      const chunk = ids.slice(i, i + NotificationRepository.CHUNK);
      const rows = this._db.query(
        `SELECT *, MAX(received_at) AS latest_at FROM hub_notifications WHERE thread_id IN (${chunk.map(() => '?').join(', ')}) GROUP BY thread_id`,
        ...chunk,
      );
      for (const row of rows) latest[row.thread_id] = NotificationRepository.hydrate(row);
    }
    return latest;
  }

  listRecent({ limit = 100, offset = 0, app = null, since = null } = {}) {
    const where = [];
    const params = [];
    if (app) { where.push('app = ?'); params.push(app); }
    if (since) { where.push('received_at >= ?'); params.push(since); }
    const sql = `SELECT * FROM hub_notifications${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY received_at DESC LIMIT ? OFFSET ?`;
    return this._db.query(sql, ...params, limit, offset).map(NotificationRepository.hydrate);
  }

  listBetween({ from = null, to = null, senders = null, limit = 2000 } = {}) {
    const where = [];
    const params = [];
    if (from) { where.push('received_at >= ?'); params.push(from); }
    if (to) { where.push('received_at < ?'); params.push(to); }
    if (Array.isArray(senders)) {
      if (!senders.length) return [];
      where.push(`(${senders.map(() => 'lower(sender) LIKE ?').join(' OR ')})`);
      params.push(...senders.map((s) => `%${String(s).replace(/[%_]/g, '')}%`));
    }
    const filter = where.length ? ` WHERE ${where.join(' AND ')}` : '';
    return this._db.query(`SELECT * FROM hub_notifications${filter} ORDER BY received_at DESC LIMIT ?`, ...params, limit)
      .map(NotificationRepository.hydrate);
  }

  setSender(id, sender) {
    this._db.run('UPDATE hub_notifications SET sender = ? WHERE id = ?', sender || '', id);
  }

  count() {
    const row = this._db.query('SELECT COUNT(*) AS n FROM hub_notifications')[0];
    return (row && row.n) || 0;
  }

  pruneBefore(beforeIso) {
    return this._db.run('DELETE FROM hub_notifications WHERE received_at < ?', beforeIso).changes;
  }

  static hydrate(row) {
    return {
      id: row.id,
      receivedAt: row.received_at,
      app: row.app,
      host: row.host,
      partition: row.partition || '',
      tabTitle: row.tab_title || '',
      title: row.title,
      body: row.body,
      url: row.url || '',
      tag: row.tag || '',
      sender: row.sender || '',
      threadKey: row.thread_key,
      threadId: row.thread_id,
      dedupeKey: row.dedupe_key,
      data: row.data == null ? null : JsonColumn.parse(row.data, null),
    };
  }
}

module.exports = NotificationRepository;

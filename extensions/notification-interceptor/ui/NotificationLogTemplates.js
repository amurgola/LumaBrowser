import TimeText from '../../ui-kit/ui/TimeText.js';

export default class NotificationLogTemplates {
  static ENTRY = `
    <div class="luma-card ni-entry">
      <div class="luma-card-main">
        <div class="luma-card-name">
          <span class="luma-dot" res-style="dot" res-attr="{ title: label }"></span>
          <span res-prop="title"></span>
          <span class="luma-badge" res-style="badge" res-prop="label"></span>
        </div>
        <div class="luma-card-desc" res-display="body" res-prop="body"></div>
        <div class="luma-card-desc ni-entry-meta" res-prop="meta"></div>
        <div class="luma-dockpanel-rowerr" style="padding-left:0;" res-display="error" res-prop="error"></div>
      </div>
    </div>`;

  static EMPTY = '<div class="luma-empty">No notifications captured yet. They appear here as sites send them.</div>';

  static TEMPLATES = { niEntry: NotificationLogTemplates.ENTRY, niEmpty: NotificationLogTemplates.EMPTY };

  static rows(entries) {
    return entries.map((entry, index) => NotificationLogTemplates.row(entry, index));
  }

  static row(entry, index = 0) {
    return {
      key: entry.id ? String(entry.id) : `at-${index}`,
      title: String(entry.title || '(no title)'),
      dot: NotificationLogTemplates.dot(entry),
      badge: NotificationLogTemplates.badge(entry),
      label: NotificationLogTemplates.label(entry),
      body: entry.body ? String(entry.body) : '',
      meta: `${NotificationLogTemplates._origin(entry)} · ${TimeText.formatTime(entry.at)}`,
      error: entry.error ? String(entry.error) : '',
    };
  }

  static dot(entry) {
    return NotificationLogTemplates._byForward(entry, 'ok', 'bad', '');
  }

  static badge(entry) {
    return NotificationLogTemplates._byForward(entry, 'ok', 'bad', 'muted');
  }

  static label(entry) {
    return NotificationLogTemplates._byForward(entry, 'Forwarded', 'Forward failed', 'Not forwarded');
  }

  static _byForward(entry, sent, failed, other) {
    if (entry.forward === 'sent') return sent;
    if (entry.forward === 'failed') return failed;
    return other;
  }

  static _origin(entry) {
    return `${entry.tabTitle || entry.source || ''}${entry.tabTitle && entry.source ? ` (${entry.source})` : ''}`;
  }
}

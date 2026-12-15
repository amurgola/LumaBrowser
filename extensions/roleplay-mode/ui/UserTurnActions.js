import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import RoleplayTemplates from './RoleplayTemplates.js';

export default class UserTurnActions {
  static MARKUP = RoleplayTemplates.removeButton('remove', 'Remove this message');

  static on(turnEl, onRemove) {
    if (turnEl.querySelector('.rp-user-actions')) return null;
    const bubble = turnEl.querySelector('.cm-user-bubble') || turnEl;
    const host = turnEl.ownerDocument.createElement('div');
    host.className = 'rp-img-actions rp-user-actions';
    bubble.parentNode.insertBefore(host, bubble.nextSibling);
    return new UserTurnActions(onRemove).mount(host);
  }

  constructor(onRemove) {
    this._view = new ResonantView({
      markup: UserTurnActions.MARKUP,
      handlers: { remove: (_item, event) => this._remove(event, onRemove) },
    });
  }

  mount(host) {
    this._view.mount(host);
    return this;
  }

  _remove(event, onRemove) {
    if (event) event.preventDefault();
    onRemove();
  }
}

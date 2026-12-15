import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class RoleplayTemplates {
  static face(avatarClass, { editable } = {}) {
    const art = editable
      ? `<img class="${avatarClass}" res-display="src" res-onclick="res.drawArt" res-attr="{ src: src || null, title: 'Edit art for ' + name }">`
      : `<img class="${avatarClass}" res-display="src" res-attr="{ src: src || null, alt: name, title: name }">`;
    return art + `<button type="button" class="${avatarClass} rp-blank-av" res-display="!src" res-prop="initial" `
      + 'res-onclick="res.drawArt" res-attr="{ style: discStyle, title: artTitle }"></button>';
  }

  static turnButton({ label, on, title, danger, attrs }) {
    const attributes = [title ? `title: '${title}'` : '', attrs || ''].filter(Boolean).join(', ');
    return UiParts.button({ label, on, small: true, cls: danger ? 'rp-img-btn rp-img-btn-del' : 'rp-img-btn', attrs: attributes });
  }

  static removeButton(on, title) {
    return RoleplayTemplates.turnButton({ label: 'Remove', on, title, danger: true });
  }
}

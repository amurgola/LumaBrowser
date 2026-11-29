import SelectorText from '../../../../core/llm-server/ui/js/chat/common/SelectorText.js';

export default class LiteArtifactCards {
  static BOX_CLASS = 'ai-lite-artifacts';

  static line(artifact, api) {
    const a = artifact || {};
    const card = document.createElement(a.id ? 'button' : 'div');
    card.className = 'ai-msg-step success ai-lite-artifact';
    card.textContent = `${a.type || 'artifact'}: ${a.title || 'Untitled'}`;
    if (!a.id) return card;
    card.type = 'button';
    card.dataset.artifactId = a.id;
    card.title = 'Open it in a new tab';
    card.addEventListener('click', () => LiteArtifactCards._open(api, a.id));
    return card;
  }

  static addAfter(anchor, artifacts, api) {
    const fresh = (Array.isArray(artifacts) ? artifacts : []).filter((artifact) => artifact && artifact.id);
    if (!anchor || !fresh.length) return 0;
    const box = LiteArtifactCards._boxAfter(anchor);
    let added = 0;
    for (const artifact of fresh) {
      if (box.querySelector(`[data-artifact-id="${SelectorText.attrValue(artifact.id)}"]`)) continue;
      box.appendChild(LiteArtifactCards.line(artifact, api));
      added += 1;
    }
    return added;
  }

  static _boxAfter(anchor) {
    const next = anchor.nextElementSibling;
    if (next && next.classList.contains(LiteArtifactCards.BOX_CLASS)) return next;
    const box = document.createElement('div');
    box.className = LiteArtifactCards.BOX_CLASS;
    anchor.insertAdjacentElement('afterend', box);
    return box;
  }

  static _open(api, id) {
    try {
      Promise.resolve(api && api.artifact && api.artifact.open(id)).catch(() => {});
    } catch (_) {}
  }
}

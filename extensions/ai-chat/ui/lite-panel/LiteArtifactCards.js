export default class LiteArtifactCards {
  static row(artifact) {
    const a = artifact || {};
    return { key: a.id || `plain:${a.title || ''}`, kind: a.id ? 'open' : 'plain', text: `${a.type || 'artifact'}: ${a.title || 'Untitled'}`, artifactId: a.id || null };
  }

  static addTo(list, artifacts) {
    let added = 0;
    for (const artifact of Array.isArray(artifacts) ? artifacts : []) {
      if (!artifact || !artifact.id || list.some((row) => row.artifactId === artifact.id)) continue;
      list.push(LiteArtifactCards.row(artifact));
      added += 1;
    }
    return added;
  }

  static rows(artifacts) {
    const list = [];
    LiteArtifactCards.addTo(list, artifacts);
    return list;
  }

  static open(api, id) {
    try {
      Promise.resolve(api && api.artifact && api.artifact.open(id)).catch(() => {});
    } catch (_) {}
  }
}

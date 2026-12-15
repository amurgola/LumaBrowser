export default class CastFaces {
  static artFor(character, emotion) {
    const art = character && character.art;
    if (art) {
      if (emotion && art[emotion] && art[emotion].b64) return art[emotion];
      if (emotion && Array.isArray(art.extraEmotions)) {
        const key = String(emotion).toLowerCase();
        const extra = art.extraEmotions.find((entry) => entry && entry.b64
          && (String(entry.id || '').toLowerCase() === key || String(entry.name || '').toLowerCase() === key));
        if (extra) return extra;
      }
      if (art.base && art.base.b64) return art.base;
    }
    if (character && character.avatar && character.avatar.b64) return character.avatar;
    return null;
  }

  static emotionOf(text, character) {
    const lower = String(text || '').toLowerCase();
    if (character && character.art && Array.isArray(character.art.extraEmotions)) {
      const extra = character.art.extraEmotions.find((entry) => entry && entry.b64 && entry.name
        && new RegExp('\\b' + String(entry.name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').toLowerCase() + '\\b').test(lower));
      if (extra) return extra.id || extra.name;
    }
    if (/\b(laugh|grin|smile|smiling|happy|delight|cheer|joy|chuckle)/.test(lower)) return 'happy';
    if (/\b(angry|furious|snarl|glare|rage|shout|yell|growl|scowl|seethe)/.test(lower)) return 'angry';
    if (/\b(cry|tears|sob|sad|frown|sigh|somber|grief|weep|tremble)/.test(lower)) return 'sad';
    return null;
  }

  static face(character, emotion) {
    const art = CastFaces.artFor(character, emotion);
    const name = String((character && character.name) || '');
    return {
      charId: (character && character.id) || '',
      name,
      src: art && art.b64 ? CastFaces.dataUrl(art) : '',
      initial: art && art.b64 ? '' : (name.trim()[0] || '?').toUpperCase(),
      discStyle: 'background: ' + CastFaces.discColor(name),
      artTitle: 'Generate art for ' + (name || 'this character'),
    };
  }

  static discColor(name) {
    let hash = 0;
    const text = String(name || '');
    for (let index = 0; index < text.length; index++) hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
    return 'hsl(' + (hash % 360) + ' 52% 42%)';
  }

  static dataUrl(image) {
    return 'data:' + (image.mime || 'image/png') + ';base64,' + image.b64;
  }
}

export default class VoiceCard {
  static TURBO = {
    id: 'turbo', name: 'Chatterbox Turbo', description: 'Built-in English voice, fixed speaker. Fastest option, no cloning.',
    builtin: true, languageName: 'English',
  };

  static CARD = '<div class="luma-card luma-card--center"><div class="luma-card-main">'
    + '<div class="luma-card-name" res-prop="name"></div>'
    + '<div class="luma-card-desc" res-prop="description"></div>'
    + '<div class="cv-card-meta" res-prop="chips" res-use="cvChip"></div>'
    + '<div class="cv-card-meta" res-display="presetGroups.length > 0">'
    + '<select class="cv-select" data-kitten-preset res-prop="preset" res-options="presetGroups" res-onchange="res.kittenPreset"></select></div>'
    + '</div><div class="luma-card-actions">'
    + '<button type="button" class="luma-btn" title="Hear the reference recording this voice was cloned from" res-display="!builtin"'
    + ' res-prop="clipLabel" res-onclick="res.playClip"></button>'
    + '<button type="button" class="luma-btn" res-prop="previewLabel" res-attr="{ disabled: previewBusy }" res-onclick="res.preview"></button>'
    + '<button type="button" class="luma-btn" res-style="active ? \'\' : \'primary\'" res-prop="useLabel" res-attr="{ disabled: active }"'
    + ' res-onclick="res.use"></button>'
    + '<button type="button" class="luma-btn" res-display="!builtin" res-onclick="res.edit">Edit</button>'
    + '<button type="button" class="luma-btn danger" res-display="!builtin" res-onclick="res.remove">Delete</button>'
    + '</div></div>';

  static CHIP = '<span class="luma-chip" res-prop="text" res-style="cls" res-attr="{ title: title || null }"></span>';

  static EMPTY = '<div class="luma-empty" res-prop="text"></div>';

  static TEMPLATES = { cvVoice: VoiceCard.CARD, 'cvVoice:empty': VoiceCard.EMPTY, cvChip: VoiceCard.CHIP };

  static rows(status, formOpen, context) {
    const voices = status.voices || [];
    const builtins = [];
    if (status.turboAvailable) builtins.push(VoiceCard.TURBO);
    if (status.kitten && status.kitten.available) builtins.push(VoiceCard._kitten(status.kitten));
    const empty = !voices.length && !formOpen ? [VoiceCard._empty(status)] : [];
    return builtins.map((voice) => VoiceCard.row(voice, context)).concat(empty, voices.map((voice) => VoiceCard.row(voice, context)));
  }

  static row(voice, context) {
    const active = context.activeVoiceId === voice.id;
    const kitten = voice.presetPicker;
    return {
      key: voice.id,
      kind: 'voice',
      id: voice.id,
      voice,
      name: voice.name,
      description: voice.description || (voice.builtin ? '' : 'No description'),
      builtin: !!voice.builtin,
      chips: VoiceCard._chips(voice, active),
      preset: kitten ? kitten.preset : '',
      presetGroups: kitten ? (kitten.groups || []).map((group) => ({ label: group.name, options: group.voices })) : [],
      clipLabel: context.playingClipId === voice.id ? 'Stop clip' : 'Play clip',
      previewLabel: context.previewing === voice.id ? 'Synthesizing…' : 'Preview',
      previewBusy: !!context.previewing,
      active,
      useLabel: active ? 'In use' : 'Use in chat',
    };
  }

  static _kitten(kitten) {
    return {
      id: 'kitten', name: 'KittenTTS 2',
      description: 'Built-in voice "' + kitten.preset + '". 123 prepared voices in 16 languages; pick one below. Powered by KittenML.',
      builtin: true, languageName: 'Multilingual', presetPicker: kitten,
    };
  }

  static _empty(status) {
    return {
      key: 'empty',
      kind: 'empty',
      text: status.cloneModelId
        ? 'No cloned voices yet. Click “Add a voice” and record 10-20 seconds of speech.'
        : 'Install the engine and download Chatterbox or KittenTTS 2 above, then add a voice.',
    };
  }

  static _chips(voice, active) {
    const chips = [
      { key: 'kind', text: voice.builtin ? 'Built-in' : 'Cloned' },
      { key: 'language', text: voice.languageName || voice.language || 'en' },
    ];
    if (voice.refSec) chips.push({ key: 'seconds', text: voice.refSec + ' s clip' });
    if (voice.refHz) chips.push({ key: 'pitch', text: '~' + voice.refHz + ' Hz', title: 'Median pitch of the reference clip' });
    if (active) chips.push({ key: 'active', text: 'Active in chat', cls: 'cv-chip-active' });
    return chips.map((chip) => ({ title: null, cls: '', ...chip }));
  }
}

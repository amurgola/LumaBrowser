import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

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
    + UiParts.button({
      labelProp: 'clipLabel', on: 'playClip', title: 'Hear the reference recording this voice was cloned from',
      display: '!builtin',
    })
    + UiParts.button({ labelProp: 'previewLabel', on: 'preview', attrs: 'disabled: previewBusy' })
    + UiParts.button({ labelProp: 'useLabel', on: 'use', style: 'active ? \'\' : \'primary\'', attrs: 'disabled: active' })
    + UiParts.button({ label: 'Edit', on: 'edit', display: '!builtin' })
    + UiParts.button({ label: 'Delete', on: 'remove', tone: 'danger', display: '!builtin' })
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
      previewLabel: VoiceCard._previewLabel(voice.id, context),
      previewBusy: !!context.previewing && context.previewing !== voice.id,
      active,
      useLabel: active ? 'In use' : 'Use in chat',
    };
  }

  static _previewLabel(id, context) {
    if (context.previewing === id) return 'Stop (synthesizing…)';
    return context.playingPreviewId === id ? 'Stop preview' : 'Preview';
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

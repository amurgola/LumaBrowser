export default class VoiceForm {
  static RECORD_HINT = 'Read a few natural sentences at a normal pace in a quiet room, close to the microphone. '
    + 'Recording here is raw (no noise suppression or auto-gain, which thin a voice and push it up in pitch). '
    + 'Chatterbox listens to the first 10 seconds or so, so put the most typical speech first.';
  static STT_READY_NOTE = 'Uses the speech recognition you set up for voice chat.';
  static STT_MISSING_NOTE = 'Set up speech recognition first (click the microphone in the chat once).';
  static NO_CLIP = 'Record a reference clip or choose an audio file.';
  static DEFAULT_LANGUAGES = [{ code: 'en', name: 'English' }];
  static DEFAULT_LIMITS = { minRefSec: 3, maxRefSec: 40 };

  static TEMPLATE = '<form class="luma-form" res="form" res-display="formOpen" res-onsubmit="res.save">'
    + '<h3 class="luma-form-title" res-prop="title"></h3>'
    + '<label class="luma-field"><span>Name</span><input name="name" type="text" res-prop="name" placeholder="My voice" /></label>'
    + '<label class="luma-field"><span>Description</span>'
    + '<input name="description" type="text" res-prop="description" placeholder="Warm, slow, slightly raspy" /></label>'
    + '<label class="luma-field"><span>Language of the clip <small>(Chatterbox speaks 18)</small></span>'
    + '<select name="language" res-prop="language" res-options="languages"></select></label>'
    + '<div class="luma-field"><span>Reference clip <small res-prop="clipHint"></small></span>'
    + '<div class="cv-rec luma-scrollbox">'
    + '<div class="cv-rec-actions">'
    + '<button type="button" class="luma-btn" data-rec res-prop="recordLabel" res-onclick="res.record"></button>'
    + '<span class="cv-rec-timer" res-prop="timerText" res-style="form.recording ? \'live\' : \'\'"></span>'
    + '<label class="luma-btn cv-file-btn">Choose audio file…'
    + '<input type="file" class="cv-file-input" accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac" data-file res-onchange="res.chooseFile"></label>'
    + '</div>'
    + '<div class="cv-rec-level"><div res-attr="{ style: form.levelStyle }"></div></div>'
    + '<div class="cv-rec-hint">' + VoiceForm.RECORD_HINT + '</div>'
    + '<div class="cv-rec-transport"><div class="cv-rec-actions">'
    + '<button type="button" class="luma-btn" data-tp-play res-prop="playLabel" res-attr="{ disabled: !form.clipReady }" res-onclick="res.clipPlay"></button>'
    + '<button type="button" class="luma-btn" data-tp-stop res-attr="{ disabled: !form.clipReady }" res-onclick="res.clipStop">Stop</button>'
    + '<span class="cv-rec-timer" data-tp-time res-prop="clipTime"></span>'
    + '<span class="cv-rec-hint" data-tp-label res-prop="clipLabel"></span></div></div>'
    + '<div class="cv-rec-preview"><div class="cv-rec-hint" res-prop="measureText" res-display="form.measureText"></div></div>'
    + '<label class="cv-rec-actions cv-trim"><span class="cv-rec-hint">Skip the first</span>'
    + '<input name="trimStartSec" type="number" min="0" max="30" step="0.5" class="cv-trim-input" res-prop="trimStartSec" />'
    + '<span class="cv-rec-hint">seconds (cut a false start; use Play to find the spot)</span></label>'
    + '</div></div>'
    + '<div class="luma-field"><span>What the clip says <small>(optional for Chatterbox, where it helps pronunciation; required by KittenTTS 2)</small></span>'
    + '<textarea name="referenceText" rows="2" placeholder="Transcript of the reference clip" res-prop="referenceText"></textarea>'
    + '<div class="cv-rec-actions cv-transcribe">'
    + '<button type="button" class="luma-btn" data-transcribe res-attr="{ disabled: !form.sttReady || form.transcribing }"'
    + ' res-onclick="res.transcribe">Transcribe automatically</button>'
    + '<span class="cv-rec-hint" data-transcribe-note res-prop="transcribeNote"></span>'
    + '</div></div>'
    + '<label class="luma-field cv-make-default" res-display="!form.editing">'
    + '<input type="checkbox" name="makeDefault" res-prop="makeDefault" /> <span>Use this voice in chat right away</span></label>'
    + '<div class="luma-form-err" res-prop="error"></div>'
    + '<div class="luma-form-actions">'
    + '<button type="button" class="luma-btn" data-cancel res-onclick="res.cancel">Cancel</button>'
    + '<button type="submit" class="luma-btn primary" res-prop="submitLabel" res-attr="{ disabled: form.saving }"></button>'
    + '</div></form>';

  static draft(voice, status) {
    const editing = !!voice;
    const current = voice || { name: '', description: '', language: 'en', referenceText: '' };
    const limits = (status && status.limits) || VoiceForm.DEFAULT_LIMITS;
    const sttReady = !!(status && status.sttReady);
    return {
      id: editing ? voice.id : null,
      editing,
      title: editing ? 'Edit voice' : 'New voice',
      name: current.name || '',
      description: current.description || '',
      language: current.language || 'en',
      languages: ((status && status.languages) || VoiceForm.DEFAULT_LANGUAGES).map((language) => ({ value: language.code, label: language.name })),
      clipHint: '(' + limits.minRefSec + '-' + limits.maxRefSec + ' seconds of one person talking; 10-20 is best'
        + (editing ? '; leave empty to keep the current clip' : '') + ')',
      recordLabel: 'Record from microphone',
      recording: false,
      timerText: '0.0 s',
      levelStyle: null,
      clipReady: false,
      playLabel: 'Play',
      clipTime: '0.0 / 0.0 s',
      clipLabel: editing ? 'Loading the saved clip…' : 'No clip yet.',
      measureText: '',
      trimStartSec: 0,
      referenceText: current.referenceText || '',
      sttReady,
      transcribing: false,
      transcribeNote: sttReady ? VoiceForm.STT_READY_NOTE : VoiceForm.STT_MISSING_NOTE,
      makeDefault: true,
      error: '',
      saving: false,
      submitLabel: VoiceForm.submitLabel(editing),
    };
  }

  static submitLabel(editing) {
    return editing ? 'Save' : 'Create voice';
  }

  static collect(draft, clipBase64) {
    const name = String(draft.name || '').trim();
    if (!name) return { error: 'Name is required.' };
    if (!draft.editing && !clipBase64) return { error: VoiceForm.NO_CLIP };
    const payload = {
      name,
      description: String(draft.description || '').trim(),
      language: draft.language,
      referenceText: String(draft.referenceText || '').trim(),
    };
    if (clipBase64) { payload.audioBase64 = clipBase64; payload.trimStartSec = Number(draft.trimStartSec) || 0; }
    return { payload };
  }

  static measureText(analysis) {
    return 'Clip: ' + analysis.seconds + ' s, pitch ~' + (analysis.medianHz || '?') + ' Hz, level ' + analysis.rmsDb + ' dBFS'
      + (analysis.rmsDb < -32 ? ' (quiet: it will be normalized, but move closer to the microphone for a cleaner clone)' : '')
      + (analysis.medianHz === 0 ? ' (no voiced speech detected)' : '');
  }
}

export default class VoiceRadioRow {
  static TEMPLATE = '<label class="cm-voice-mic-row" res-attr="{ title: title || null }">'
    + '<input type="radio" res-attr="{ name: group, checked: checked }" res-onchange="res.pickRadio">'
    + '<span res-prop="text"></span></label>';

  static HEADING = '<div class="cm-voice-sec" res-prop="text"></div>';

  static row({ key, group, text, checked, title }) {
    return { key, kind: 'choice', group, text, checked: !!checked, title: title || '' };
  }

  static heading(key, text) {
    return { key, kind: 'sec', group: '', text, checked: false, title: '' };
  }

  static choose(rows, picked) {
    for (const row of rows) if (row.kind === 'choice') row.checked = row.key === picked.key;
  }

  static tooltip(entry) {
    const about = entry.description || entry.name;
    return entry.license ? `${about}\nLicense: ${entry.license}` : about;
  }

  static downloadSuffix(sizeBytes) {
    return ' · ' + Math.round((sizeBytes || 0) / (1024 * 1024)) + ' MB download';
  }
}

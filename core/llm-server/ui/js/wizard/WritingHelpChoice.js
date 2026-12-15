import WritingHelpSetting from '../setup/WritingHelpSetting.js';

export default class WritingHelpChoice {
  static async fill(live, setting = new WritingHelpSetting()) {
    const choice = await setting.read();
    const pane = live();
    if (!choice || !pane) return;
    pane.writingHelp = [{ key: 'writingHelp', enabled: choice.enabled === true, run: (entry) => WritingHelpChoice._save(entry, setting) }];
  }

  static async _save(entry, setting) {
    const wanted = entry.enabled === true;
    const saved = await setting.save({ enabled: wanted });
    if (!saved) entry.enabled = !wanted;
  }
}

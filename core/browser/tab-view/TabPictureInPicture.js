const TabRegistry = require('./TabRegistry');
const PictureInPictureScripts = require('../tab-manager/PictureInPictureScripts');

class TabPictureInPicture {
  static SURVEY_MS = 300;
  static ACT_MS = 5000;

  constructor(registry) {
    this._registry = registry;
  }

  async state(tabId) {
    const answers = await this._survey(this._registry.get(tabId));
    return { available: answers.some((answer) => answer.playing), active: answers.some((answer) => answer.floating) };
  }

  async toggle(tabId) {
    const entry = this._registry.get(tabId);
    if (!entry) return TabRegistry.notFound(tabId);
    const answers = await this._survey(entry);
    const floating = answers.find((answer) => answer.floating);
    if (floating) return TabPictureInPicture._act(floating.frame, PictureInPictureScripts.exit());
    const playing = answers.filter((answer) => answer.playing).sort((a, b) => b.area - a.area)[0];
    if (!playing) return { success: false, error: 'No video is playing in this tab' };
    return TabPictureInPicture._act(playing.frame, PictureInPictureScripts.enter());
  }

  async _survey(entry) {
    const frames = TabPictureInPicture._framesOf(entry);
    const answers = await Promise.all(frames.map(async (frame) => {
      const answer = await TabPictureInPicture._run(frame, PictureInPictureScripts.survey(), TabPictureInPicture.SURVEY_MS);
      return answer && { ...answer, frame };
    }));
    return answers.filter(Boolean);
  }

  static _framesOf(entry) {
    try { return entry.webContents.mainFrame.framesInSubtree; } catch (_) { return []; }
  }

  static async _act(frame, script) {
    const result = await TabPictureInPicture._run(frame, script, TabPictureInPicture.ACT_MS);
    if (result && result.success) return { success: true };
    if (result && result.error) console.warn('[TabViewManager] picture in picture failed:', result.error);
    return { success: false, error: 'This video cannot be shown in picture in picture' };
  }

  static async _run(frame, script, timeoutMs) {
    let timer = null;
    const late = new Promise((resolve) => { timer = setTimeout(() => resolve(null), timeoutMs); });
    try {
      return await Promise.race([frame.executeJavaScript(script, true), late]);
    } catch (_) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
}

module.exports = TabPictureInPicture;

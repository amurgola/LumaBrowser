const WakeScreenContext = require('./WakeScreenContext');

class WakeScreenTool {
  static NAME = 'look_at_screen';
  static DESCRIPTION = 'Look at the window in front on the user\'s screen: returns a picture of it. Use it when the '
    + 'answer is on their screen and not in the window title (which quest, level or menu they are on, what an '
    + 'error says, what is selected). Takes no arguments.';
  static FAILED = 'The screen could not be captured on this computer.';

  constructor({ capture = () => WakeScreenContext.capture(), encode }) {
    this._capture = capture;
    this._encode = encode;
  }

  definition() {
    return {
      name: WakeScreenTool.NAME,
      description: WakeScreenTool.DESCRIPTION,
      inputSchema: { type: 'object', properties: {} },
      handler: () => this.look(),
    };
  }

  async look() {
    try {
      const shot = await this._capture();
      if (!shot || !shot.png) return { success: false, error: WakeScreenTool.FAILED };
      const image = this._encode(shot.png);
      return { success: true, message: 'A picture of the window in front on the user\'s screen.', imageBase64: image.base64, mimeType: image.mimeType };
    } catch (_) {
      return { success: false, error: WakeScreenTool.FAILED };
    }
  }
}

module.exports = WakeScreenTool;

const fs = require('fs');
const path = require('path');

class SettingsGuides {
  static FILES = { extensions: 'extensions-guide.md' };
  static FOLDER = path.join(__dirname, 'guides');

  read(guideType) {
    const file = SettingsGuides.FILES[guideType];
    if (!file) return SettingsGuides._missing();
    try {
      return { success: true, content: fs.readFileSync(path.join(SettingsGuides.FOLDER, file), 'utf8') };
    } catch {
      return SettingsGuides._missing();
    }
  }

  static _missing() {
    return { success: false, error: 'Guide file not found' };
  }
}

module.exports = SettingsGuides;

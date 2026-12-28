export default class StartText {
  static NEW_FILE = 'New file';
  static GO_TO_FILE = 'Go to file';

  static for(hasFiles) {
    if (!hasFiles) return { title: 'This folder is empty', text: 'Create its first file to get started.' };
    return { title: 'No file is open', text: 'Pick a file on the left to open it, or start a new one.' };
  }
}

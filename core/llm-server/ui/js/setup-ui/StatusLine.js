export default class StatusLine {
  static on(target) {
    return (tone, text) => {
      target.statusLineTone = tone || '';
      target.statusText = text;
    };
  }
}

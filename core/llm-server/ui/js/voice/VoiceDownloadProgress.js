export default class VoiceDownloadProgress {
  static listen(api, showNote, { accept = () => true, label }) {
    return api.voice.onVoiceEvent((evt) => {
      if (!evt || !accept(evt)) return;
      if (evt.type === 'download' && evt.payload && evt.payload.total) {
        showNote('Downloading ' + label(evt) + ': ' + Math.round((evt.payload.received / evt.payload.total) * 100) + '%');
      } else if (evt.type === 'extract') {
        showNote('Unpacking…');
      }
    });
  }
}

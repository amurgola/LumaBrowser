export default class MicFailure {
  static message(err) {
    const name = (err && err.name) || '';
    if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'No microphone was found. Plug one in and reopen this panel.';
    if (name === 'NotReadableError' || name === 'AbortError') return 'The microphone could not be opened: another app may be using it.';
    if (name === 'NotAllowedError') return 'Microphone access was denied.';
    return 'Microphone error: ' + ((err && err.message) || name || 'unknown');
  }

  static async explain(api, err) {
    try {
      if (api.voice.micAccessStatus && await MicFailure._osBlocked(api)) {
        return {
          message: 'Your operating system is blocking microphone access for this app. '
            + 'Allow it under microphone privacy settings, then try again.',
          privacy: typeof api.voice.openMicPrivacySettings === 'function',
        };
      }
    } catch (_) {}
    return { message: MicFailure.message(err), privacy: false };
  }

  static async _osBlocked(api) {
    const s = await api.voice.micAccessStatus();
    return !!(s && s.success && (s.status === 'denied' || s.status === 'restricted'));
  }
}

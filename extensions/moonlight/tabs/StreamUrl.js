const MoonlightSettings = require('../settings/MoonlightSettings');

class StreamUrl {
  static LOOPBACK = '127.0.0.1';
  static STREAM_PAGE = '/stream.html';
  static SIGN_IN_PAGE = '/manifest.json';
  static TRANSPORT = 'websocket';

  static origin(port) {
    return `http://${StreamUrl.LOOPBACK}:${port}`;
  }

  static signInPage(origin) {
    return `${origin}${StreamUrl.SIGN_IN_PAGE}`;
  }

  static stream(origin, { hostId, appId, settings }) {
    const { width, height } = MoonlightSettings.sizeOf(settings.resolution);
    const query = new URLSearchParams({
      hostId: String(hostId),
      appId: String(appId),
      fps: String(settings.frameRate),
      bitrate: String(settings.bitrateKbps),
      videoSize: 'custom',
      'videoSizeCustom.width': String(width),
      'videoSizeCustom.height': String(height),
      dataTransport: StreamUrl.TRANSPORT,
    });
    return `${origin}${StreamUrl.STREAM_PAGE}?${query}`;
  }

  static parse(url, origin) {
    const text = String(url || '');
    if (!text.startsWith(`${origin}${StreamUrl.STREAM_PAGE}?`)) return null;
    const query = new URL(text).searchParams;
    const hostId = Number(query.get('hostId'));
    const appId = Number(query.get('appId'));
    return Number.isFinite(hostId) && Number.isFinite(appId) && query.has('hostId') && query.has('appId') ? { hostId, appId } : null;
  }
}

module.exports = StreamUrl;

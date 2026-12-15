export default class ShareText {
  static viewers(count) {
    return count === 1 ? '1 person watching' : `${count} people watching`;
  }

  static mode(mode) {
    return mode === 'interact' ? 'View and interact' : 'View only';
  }

  static watching(share) {
    return `${ShareText.viewers(share.viewers || 0)}${share.videoViewers ? ` (${share.videoViewers} on video)` : ''}`;
  }

  static dot(share) {
    if (!share.live) return 'bad';
    return share.viewers ? 'ok' : 'warn';
  }
}


class StreamPageScripts {
  static SCREEN = () => {
    const stream = window.app && typeof window.app.getStream === 'function' ? window.app.getStream() : null;
    const video = document.querySelector('video');
    if (!stream || !video || !video.videoWidth) return null;
    return { input: stream.getInput(), video, width: video.videoWidth, height: video.videoHeight };
  };

  static SET_SESSION = ({ name, token, maxAgeSeconds }) => {
    document.cookie = `${name}=${token}; Path=/; SameSite=Strict; Max-Age=${maxAgeSeconds}`;
    return true;
  };

  static STATUS = (_, screen) => {
    const picture = screen();
    const notice = document.querySelector('.modal-video-connect p');
    const noticeShown = !!notice && window.getComputedStyle(notice).visibility !== 'hidden';
    return {
      streaming: !!picture,
      connected: !noticeShown && !!window.app && typeof window.app.getStream === 'function',
      width: picture ? picture.width : 0,
      height: picture ? picture.height : 0,
      notice: noticeShown ? String(notice.innerText || '').trim() : '',
    };
  };

  static FRAME = (_, screen) => {
    const picture = screen();
    if (!picture) return null;
    const canvas = document.createElement('canvas');
    canvas.width = picture.width;
    canvas.height = picture.height;
    canvas.getContext('2d').drawImage(picture.video, 0, 0, picture.width, picture.height);
    return { width: picture.width, height: picture.height, dataUrl: canvas.toDataURL('image/png') };
  };

  static CLICK = async ({ x, y, button, count }, screen) => {
    const picture = screen();
    if (!picture) return null;
    if (x < 0 || y < 0 || x >= picture.width || y >= picture.height) return false;
    const pause = (milliseconds) => new Promise((resolve) => { setTimeout(resolve, milliseconds); });
    picture.input.sendMousePosition(x, y, picture.width, picture.height);
    for (let press = 0; press < count; press += 1) {
      await pause(60);
      picture.input.sendMouseButton(true, button);
      await pause(60);
      picture.input.sendMouseButton(false, button);
    }
    return true;
  };

  static SCROLL = ({ x, y, deltaX, deltaY }, screen) => {
    const picture = screen();
    if (!picture) return null;
    if (x < 0 || y < 0 || x >= picture.width || y >= picture.height) return false;
    picture.input.sendMousePosition(x, y, picture.width, picture.height);
    picture.input.sendMouseWheel(deltaX, deltaY);
    return true;
  };

  static TYPE = ({ text }, screen) => {
    const picture = screen();
    if (!picture) return null;
    picture.input.sendText(text);
    return true;
  };

  static KEYS = async ({ events }, screen) => {
    const picture = screen();
    if (!picture) return null;
    const pause = (milliseconds) => new Promise((resolve) => { setTimeout(resolve, milliseconds); });
    const modifierOf = { 16: 'shift', 17: 'ctrl', 18: 'alt', 91: 'meta' };
    const held = { shift: false, ctrl: false, alt: false, meta: false };
    for (const event of events) {
      if (modifierOf[event.vk]) held[modifierOf[event.vk]] = !event.up;
      picture.input.sendKey(!event.up, event.vk, { ...held });
      await pause(30);
    }
    return true;
  };

  static call(script, args = null) {
    return `(${script})(${JSON.stringify(args)}, ${StreamPageScripts.SCREEN})`;
  }
}

module.exports = StreamPageScripts;

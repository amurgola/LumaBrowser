const ids = new MirrorNodeIds();
const policy = new MirrorNodePolicy();
const position = new RelativePosition({ view: window, ids });
const now = () => Date.now();
const send = (message) => window.parent.postMessage({ luma: MirrorFrame.CHANNEL, m: message }, '*');
new MirrorFrame({
  view: window,
  dom: new MirrorDom({ document, ids, policy, position }),
  scroll: new MirrorScroll({ view: window, position, send, now }),
  input: new MirrorFrameInput({ view: window, ids, policy, position, send, now }),
  send,
}).start();

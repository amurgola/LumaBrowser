const ids = new MirrorNodeIds();
const policy = new MirrorNodePolicy();
const sent = new MirrorSentState();
const position = new RelativePosition({ view: window, ids });
let journal = null;
const serializer = new MirrorSerializer({
  ids, policy, sent, position,
  onShadowRoot: (root) => journal.watchRoot(root),
  onShadowless: (element) => journal.watchShadowless(element),
});
journal = new MirrorJournal({ document, ids, serializer, position, sent, Observer: MutationObserver });
globalThis.__lumaTabMirror = new PageCapture({ view: window, ids, policy, serializer, journal, position });

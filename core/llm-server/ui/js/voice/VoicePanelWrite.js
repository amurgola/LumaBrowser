export default class VoicePanelWrite {
  static to(view, values) {
    if (!view || !view.isMounted) return false;
    view.set(values);
    return true;
  }
}

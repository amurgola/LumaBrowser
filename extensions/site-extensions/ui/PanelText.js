export default class PanelText {
  static count(total) {
    return total ? String(total) : '';
  }

  static status(site, running) {
    if (!site) return 'Open a site to see what runs on it.';
    if (!running) return `Nothing is changing ${site}.`;
    return `${running} running on ${site}.`;
  }

  static hereLabel(site, count) {
    return site && count ? `On ${site}` : '';
  }

  static badge(running, failing) {
    const what = running === 1 ? '1 site extension is changing this page' : `${running} site extensions are changing this page`;
    if (!failing) return what;
    return `${what} (${failing === 1 ? '1 has an error' : `${failing} have errors`})`;
  }
}

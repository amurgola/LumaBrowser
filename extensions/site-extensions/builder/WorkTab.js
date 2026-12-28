const SiteMatch = require('../SiteMatch');
const UserTabs = require('../runtime/UserTabs');

class WorkTab {
  static async find(browser, data = {}) {
    if (!browser || !data.site) return null;
    const onSite = (await UserTabs.list(browser)).filter((tab) => SiteMatch.covers(data.site, tab.url));
    const tab = onSite.find((candidate) => candidate.id === data.tabId) || onSite[0] || null;
    return tab ? { id: tab.id, url: tab.url, title: tab.title || '' } : null;
  }
}

module.exports = WorkTab;

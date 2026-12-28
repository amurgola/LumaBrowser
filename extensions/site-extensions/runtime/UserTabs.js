class UserTabs {
  static async list(browser) {
    try {
      const listed = await browser.getTabs();
      const tabs = listed && Array.isArray(listed.tabs) ? listed.tabs : [];
      return tabs.filter((tab) => (tab.kind || 'user') === 'user' && !tab.silent);
    } catch (_) {
      return [];
    }
  }
}

module.exports = UserTabs;

class OutlookCalendarPages {
  static HOSTS = ['outlook.office.com', 'outlook.office365.com', 'outlook.cloud.microsoft', 'outlook.live.com'];
  static CALENDAR_PATH = /^\/calendar(?:\/|$)/i;
  static CLASSIC_PATH = /^\/owa\/?$/i;
  static PUBLISHED_PATH = /^\/owa\/calendar\//i;

  static isCalendar(url) {
    const parsed = OutlookCalendarPages._parse(url);
    return !!parsed && (OutlookCalendarPages._isOwn(parsed) || OutlookCalendarPages.PUBLISHED_PATH.test(parsed.pathname));
  }

  static isAccountCalendar(url) {
    const parsed = OutlookCalendarPages._parse(url);
    return !!parsed && OutlookCalendarPages._isOwn(parsed);
  }

  static _isOwn(parsed) {
    if (OutlookCalendarPages.CALENDAR_PATH.test(parsed.pathname)) return true;
    return OutlookCalendarPages.CLASSIC_PATH.test(parsed.pathname) && OutlookCalendarPages.CALENDAR_PATH.test(parsed.searchParams.get('path') || '');
  }

  static _parse(url) {
    let parsed;
    try { parsed = new URL(String(url || '')); } catch (_) { return null; }
    const host = parsed.hostname.toLowerCase();
    return OutlookCalendarPages.HOSTS.some((name) => host === name || host.endsWith(`.${name}`)) ? parsed : null;
  }
}

module.exports = OutlookCalendarPages;

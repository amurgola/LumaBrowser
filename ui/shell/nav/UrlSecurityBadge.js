import BoundElement from '../app/BoundElement.js';

export default class UrlSecurityBadge {
  static BADGE = new BoundElement('urlBarSecurity');

  static TITLES = {
    secure: 'Connection is secure (HTTPS). Click for site settings',
    insecure: 'Not secure: this page is loaded over plain HTTP. Click for site settings',
  };

  static stateFor(url) {
    if (/^https:\/\//i.test(url || '')) return 'secure';
    if (/^http:\/\//i.test(url || '')) return 'insecure';
    return '';
  }

  static update(url) {
    const state = UrlSecurityBadge.stateFor(url);
    UrlSecurityBadge.BADGE.set({
      level: state,
      title: state ? UrlSecurityBadge.TITLES[state] : '',
      glyph: state === 'secure' ? '#i-lock' : '#i-alert',
    });
  }
}

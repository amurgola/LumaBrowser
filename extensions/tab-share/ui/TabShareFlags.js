export default class TabShareFlags {
  static FLAG_SVG = '<svg class="tab-flag tab-flag-share" viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';

  static SHARED_CLASS = 'ext-ts-shared';

  static apply(shares) {
    const shared = new Set((shares || []).filter((share) => share.live).map((share) => String(share.tabId)));
    for (const tab of document.querySelectorAll('.tab-strip .tab[data-tab-id]')) {
      const on = shared.has(tab.dataset.tabId);
      if (on) TabShareFlags._ensureFlag(tab);
      tab.classList.toggle(TabShareFlags.SHARED_CLASS, on);
    }
  }

  static clear() {
    for (const tab of document.querySelectorAll(`.tab.${TabShareFlags.SHARED_CLASS}`)) tab.classList.remove(TabShareFlags.SHARED_CLASS);
  }

  static _ensureFlag(tab) {
    if (tab.querySelector('.tab-flag-share')) return;
    const flags = tab.querySelector('.tab-flags');
    if (flags) flags.insertAdjacentHTML('beforeend', TabShareFlags.FLAG_SVG);
  }
}

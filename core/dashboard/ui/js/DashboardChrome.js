import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';

export default class DashboardChrome {
  static TAB = '<button type="button" role="tab" res-prop="title" res-style="active ? \'active\' : \'\'" '
    + 'res-attr="{ \'data-tab\': pageId, \'aria-selected\': active ? \'true\' : \'false\' }" res-onclick="res.showTab"></button>';

  static PAGE_VIEW = '<div class="db-page-view" res-attr="{ \'data-page\': pageId, hidden: !shown }">'
    + '<div class="db-page-root" res-scope></div></div>';

  static STATE = {
    edit: false,
    onPage: false,
    sub: '',
    emptyShown: false,
    emptyHint: '',
    tabs: [],
    tabsShown: false,
    pageViews: [],
  };

  constructor(doc, { showLive, showEdit, showTab }) {
    this._doc = doc;
    this._view = new ResonantView({
      templates: { dbTab: DashboardChrome.TAB, dbPageView: DashboardChrome.PAGE_VIEW },
      state: { ...DashboardChrome.STATE },
      handlers: { showLive: () => showLive(), showEdit: () => showEdit(), showTab: (tab) => showTab(tab) },
    });
  }

  mount() {
    this._view.mount(this._doc.getElementById('dbRoot'));
    this._view.flush();
    return this;
  }

  set(values) {
    this._view.set(values);
    this._view.flush();
  }

  pageHost(pageId) {
    const view = [...this._doc.querySelectorAll('#dbPages .db-page-view')].find((element) => element.getAttribute('data-page') === pageId);
    return view ? view.querySelector('.db-page-root') : null;
  }
}

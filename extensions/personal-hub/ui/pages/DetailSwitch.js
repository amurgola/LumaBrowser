export default class DetailSwitch {
  static ACTIVITY = 'activity';
  static DETAILS = 'details';
  static LABELS = { activity: 'Activity', details: 'Details' };
  static HANDLERS = { activity: 'showActivity', details: 'showDetails' };

  static markup() {
    const buttons = [DetailSwitch.ACTIVITY, DetailSwitch.DETAILS].map((key) => `<button type="button" role="tab" data-mode="${key}" `
      + `res-style="mode === '${key}' ? 'is-on' : ''" res-attr="{ 'aria-selected': mode === '${key}' ? 'true' : 'false' }" `
      + `res-onclick="res.${DetailSwitch.HANDLERS[key]}">${DetailSwitch.LABELS[key]}</button>`).join('');
    return `<div class="hub-seg hub-pp-switch" role="tablist" aria-label="Show">${buttons}</div>`;
  }

  static pane(key, inner) {
    return `<div class="hub-pp-pane" data-pane="${key}" res-attr="{ hidden: mode !== '${key}' }">${inner}</div>`;
  }

  static handlers(onSwitch) {
    return {
      [DetailSwitch.HANDLERS.activity]: () => onSwitch(DetailSwitch.ACTIVITY),
      [DetailSwitch.HANDLERS.details]: () => onSwitch(DetailSwitch.DETAILS),
    };
  }
}

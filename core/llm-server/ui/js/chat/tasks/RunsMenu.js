import ResonantView from '../../resonant/ResonantView.js';
import TaskTemplates from './TaskTemplates.js';

export default class RunsMenu {
  static RESERVE_PX = 200;
  static MARKUP = '<div res="menuEntries" res-use="taskMenuItem"></div>';

  static open(ctx, event, entries, onPick) {
    ctx.popovers.closeAll();
    const menu = document.createElement('div');
    menu.className = 'cm-menu';
    new ResonantView({
      markup: RunsMenu.MARKUP,
      templates: TaskTemplates.TEMPLATES,
      transforms: TaskTemplates.TRANSFORMS,
      state: { menuEntries: entries.map((entry) => ({ key: entry.id, danger: false, ...entry })) },
      handlers: { pick: (entry, clickEvent) => onPick(entry, clickEvent) },
    }).mount(menu).flush();
    ctx.popovers.showMenuAt(menu, event, RunsMenu.RESERVE_PX);
    return menu;
  }
}

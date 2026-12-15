import BoundSave from './BoundSave.js';

export default class SettingToggle {
  static handler(state, name, write, feedback, after) {
    return async (_item, event) => {
      const next = state()[name] === true;
      let result = null;
      const kept = await BoundSave.save({
        write: async () => { result = await write(next); return result; },
        revert: () => { state()[name] = !next; },
        control: event.target,
        feedback,
      });
      if (typeof after === 'function') after(kept ? next : !next, result);
    };
  }
}

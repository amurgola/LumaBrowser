import ModelFrameHead from './ModelFrameHead.js';
import ModelFrames from './ModelFrames.js';

export default class ModelTabs {
  static ADDONS = 'addons';

  static tabs(groups, frameworks, addons = null) {
    const tabs = (groups || []).map(({ frame }) => ({
      key: frame.key,
      label: ModelFrameHead.label(frame, frameworks),
      countText: String(frame.models.length),
      title: ModelFrameHead.summary(frame),
    }));
    if (!addons || !addons.shown) return tabs;
    return tabs.concat({ key: ModelTabs.ADDONS, label: 'Add-ons', countText: String(addons.count || 0), title: 'Models contributed by extensions, with their own runtime' });
  }

  static pick(tabs, wanted, preferred = null) {
    const keys = (tabs || []).map((tab) => tab.key);
    if (keys.includes(wanted)) return wanted;
    if (keys.includes(preferred)) return preferred;
    return keys.length ? keys[0] : null;
  }

  static keyOfModel(groups, rowKey) {
    const group = (groups || []).find(({ rows }) => rows.some((row) => row.key === rowKey));
    return group ? group.frame.key : null;
  }

  static rows(group, frameworks, open = new Set()) {
    if (!group) return [];
    const head = group.frame.kind === ModelFrames.SERVED ? null : ModelFrameHead.head(group.frame, frameworks);
    return group.rows.map((row, index) => ({
      ...row,
      heads: index === 0 && head ? [head].concat(row.heads) : row.heads,
      expanded: row.expanded || open.has(row.key),
    }));
  }
}

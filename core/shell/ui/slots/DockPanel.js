export default class DockPanel {
  static TOGGLE_SLOTS = ['bottom-bar', 'right-panel'];

  static HIDDEN = 'ext-hidden';

  static isToggleSlot(slotName) {
    return DockPanel.TOGGLE_SLOTS.includes(slotName);
  }

  static toggle(panels, extensionId, toolbars) {
    panels.adoptHandEdits();
    if (!panels.has(extensionId)) return;
    const opening = panels.isHidden(extensionId);
    panels.setHidden(extensionId, !opening);
    for (const toolbar of toolbars) toolbar.setOpen(extensionId, opening);
  }
}

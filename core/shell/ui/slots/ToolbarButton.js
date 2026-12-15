export default class ToolbarButton {
  static ATTRS = 'res-attr="{ \'data-extension-id\': extensionId, \'data-icon\': icon, title: tooltip, \'aria-label\': label }" '
    + 'res-style="open ? \'is-open\' : \'\'" res-onclick="res.press"';

  static TEMPLATES = {
    'slotEntry:icon': `<button class="toolbar-btn icon-btn" ${ToolbarButton.ATTRS}>`
      + '<svg class="icon"><use res-attr="{ href: iconHref }"></use></svg></button>',
    'slotEntry:text': `<button class="toolbar-btn" ${ToolbarButton.ATTRS}><span res-prop="label"></span></button>`,
  };

  static entry(extensionId, config) {
    const label = config.label || extensionId;
    const icon = config.icon ? `i-${config.icon}` : null;
    return {
      key: `button:${extensionId}`, kind: icon ? 'icon' : 'text', extensionId, label, icon,
      iconHref: icon ? `#${icon}` : '', tooltip: config.tooltip || config.label || extensionId, open: false,
      onClick: typeof config.onClick === 'function' ? config.onClick : null,
    };
  }

  static all(container) {
    return [...container.querySelectorAll('button.toolbar-btn[data-extension-id]')];
  }

  static describe(btn) {
    return {
      extensionId: btn.getAttribute('data-extension-id'),
      label: btn.getAttribute('aria-label') || '',
      icon: btn.getAttribute('data-icon') || null,
    };
  }
}

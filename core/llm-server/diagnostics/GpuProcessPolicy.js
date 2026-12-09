class GpuProcessPolicy {
  static DESKTOP_NAMES = new Set([
    'kwin_wayland', 'kwin_x11', 'plasmashell', 'xwayland', 'xorg', 'x', 'gnome-shell', 'mutter', 'sway', 'hyprland',
    'weston', 'sddm', 'sddm-greeter', 'gdm', 'gdm-x-session', 'lightdm', 'systemd', 'nvidia-persistenced',
    'dwm.exe', 'csrss.exe', 'explorer.exe', 'winlogon.exe', 'searchhost.exe', 'shellexperiencehost.exe',
    'startmenuexperiencehost.exe', 'textinputhost.exe', 'system',
  ]);

  static REASONS = Object.freeze({
    SELF: 'LumaBrowser itself',
    OWN_SERVER: 'Started by LumaBrowser: stop it from its own card',
    DESKTOP: 'Part of the desktop session',
    OTHER_USER: 'Belongs to another user',
  });

  constructor(facts) {
    this._facts = facts;
  }

  judge(process) {
    const reason = this._refusal(process);
    return { canEnd: !reason, reason };
  }

  _refusal(process) {
    const REASONS = GpuProcessPolicy.REASONS;
    if (this._facts.selfPids.has(process.pid)) return REASONS.SELF;
    if (this._facts.isOwnChild(process.pid)) return REASONS.OWN_SERVER;
    if (GpuProcessPolicy.DESKTOP_NAMES.has(GpuProcessPolicy.executableName(process.name))) return REASONS.DESKTOP;
    if (this._facts.ownerIsCurrentUser(process.pid) === false) return REASONS.OTHER_USER;
    return null;
  }

  static executableName(name) {
    return GpuProcessPolicy.programName(name).toLowerCase();
  }

  static programName(name) {
    const parts = GpuProcessPolicy.programPath(name).split(/[\\/]/);
    return parts[parts.length - 1].trim();
  }

  static programPath(name) {
    const text = String(name || '').trim();
    const optionAt = text.search(/\s-/);
    return (optionAt > 0 ? text.slice(0, optionAt) : text).trim();
  }
}

module.exports = GpuProcessPolicy;

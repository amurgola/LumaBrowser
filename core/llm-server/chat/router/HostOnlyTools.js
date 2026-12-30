class HostOnlyTools {
  static PREFIXES = ['terminal_', 'android_', 'ssh_', 'files_', 'moonlight_'];

  static NAMES = new Set([
    'train_lora', 'lora_training_status', 'cancel_lora_training', 'apply_lora', 'show_3d_model', 'generate_3d_model',
  ]);

  static isHostOnly(toolName) {
    const name = String(toolName || '');
    return HostOnlyTools.NAMES.has(name) || HostOnlyTools.PREFIXES.some((prefix) => name.startsWith(prefix));
  }
}

module.exports = HostOnlyTools;

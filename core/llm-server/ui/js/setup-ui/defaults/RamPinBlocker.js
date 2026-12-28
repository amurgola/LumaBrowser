export default class RamPinBlocker {
  static BLOCKED = 'Blocked by the system limit on locked memory.';
  static WAITING = 'Waiting for the administrator prompt...';
  static FAILED = 'Pin failed.';
  static NOT_FIXED = 'The limit could not be raised.';

  static describe(status) {
    if (!status.fix) return { text: status.error || RamPinBlocker.FAILED, action: null };
    return {
      text: RamPinBlocker.BLOCKED,
      action: { label: status.fix.label, title: `Runs as administrator:\n${status.fix.command}` },
    };
  }

  static async resolve(api) {
    if (!api || !api.resolveRamPinBlocker) return RamPinBlocker.NOT_FIXED;
    try {
      const result = await api.resolveRamPinBlocker();
      return result && result.success ? '' : ((result && result.error) || RamPinBlocker.NOT_FIXED);
    } catch (_) {
      return RamPinBlocker.NOT_FIXED;
    }
  }
}

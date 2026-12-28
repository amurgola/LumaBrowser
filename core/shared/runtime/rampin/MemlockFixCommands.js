class MemlockFixCommands {
  static DROP_IN_NAME = '90-lumabrowser-memlock.conf';
  static LIMITS_FILE = `/etc/security/limits.d/${MemlockFixCommands.DROP_IN_NAME}`;
  static DEFAULT_SOFT_BYTES = 8 * 1024 * 1024;

  static systemdDropInDir(userId) {
    return `/etc/systemd/system/user@${MemlockFixCommands._integer(userId)}.service.d`;
  }

  static linuxScript({ userId, processId, softBytes }) {
    const uid = MemlockFixCommands._integer(userId);
    const pid = MemlockFixCommands._integer(processId);
    const soft = softBytes > 0 ? MemlockFixCommands._integer(softBytes) : MemlockFixCommands.DEFAULT_SOFT_BYTES;
    const dropInDir = MemlockFixCommands.systemdDropInDir(uid);
    return [
      'set -e',
      'if [ -d /run/systemd/system ]; then',
      `  mkdir -p ${dropInDir}`,
      `  printf '[Service]\\nLimitMEMLOCK=${soft}:infinity\\n' > ${dropInDir}/${MemlockFixCommands.DROP_IN_NAME}`,
      '  systemctl daemon-reload',
      'fi',
      'if [ -d /etc/security/limits.d ]; then',
      `  printf ':${uid} hard memlock unlimited\\n' > ${MemlockFixCommands.LIMITS_FILE}`,
      'fi',
      `for running in $(pgrep -u ${uid} 2>/dev/null); do prlimit --pid "$running" --memlock=:unlimited 2>/dev/null || true; done`,
      `prlimit --pid ${pid} --memlock=:unlimited`,
    ].join('\n');
  }

  static _integer(value) {
    const number = Number(value);
    if (!Number.isSafeInteger(number) || number < 0) throw new Error(`Not a whole number: ${value}`);
    return number;
  }
}

module.exports = MemlockFixCommands;

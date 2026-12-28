const PosixMemoryLock = require('./PosixMemoryLock');

class LinuxMemoryLock extends PosixMemoryLock {
  static LIBRARY = 'libc.so.6';
  static RLIMIT_MEMLOCK = 8;
  static RAISE_ADVICE = 'Raise it, e.g. add "* hard memlock unlimited" to /etc/security/limits.conf '
    + '(or LimitMEMLOCK=infinity for systemd) and log in again.';
}

module.exports = LinuxMemoryLock;

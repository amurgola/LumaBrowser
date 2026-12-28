const PosixMemoryLock = require('./PosixMemoryLock');

class MacMemoryLock extends PosixMemoryLock {
  static LIBRARY = 'libSystem.B.dylib';
  static RLIMIT_MEMLOCK = 6;
  static RAISE_ADVICE = 'macOS sets no such limit by default, so something lowered it for this session '
    + '(a ulimit in the shell that started the app, or a launchd limit). Remove that and start the app again.';
}

module.exports = MacMemoryLock;

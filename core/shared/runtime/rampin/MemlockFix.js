const os = require('os');
const { execFile } = require('child_process');
const MemlockFixCommands = require('./MemlockFixCommands');
const PosixMemoryLock = require('./PosixMemoryLock');

class MemlockFix {
  static LABEL = 'Raise the limit';
  static COMMAND_TIMEOUT_MS = 120000;
  static DISMISSED_EXIT_CODES = [126, 127];
  static DISMISSED = 'The administrator prompt was dismissed, so the limit is unchanged.';
  static NO_PROMPT = 'Could not ask for administrator rights (pkexec is not installed). Run the command as root yourself.';
  static DEFAULT_ERROR = 'Could not raise the locked-memory limit.';

  constructor({ platform = process.platform, userId = MemlockFix._userId(), processId = process.pid, run = MemlockFix._run } = {}) {
    this._platform = platform;
    this._userId = userId;
    this._processId = processId;
    this._run = run;
  }

  offerFor(blocker) {
    if (!this._canFix(blocker)) return null;
    return { label: MemlockFix.LABEL, command: this._script(blocker) };
  }

  async apply(blocker) {
    if (!this._canFix(blocker)) return { success: false, error: 'This host has no automatic fix for that.' };
    const result = await this._run('pkexec', ['sh', '-c', this._script(blocker)]);
    return result.ok ? { success: true } : { success: false, error: MemlockFix._failure(result) };
  }

  _canFix(blocker) {
    return this._platform === 'linux' && !!blocker && blocker.code === PosixMemoryLock.LIMIT_BLOCKER && this._userId >= 0;
  }

  _script(blocker) {
    return MemlockFixCommands.linuxScript({ userId: this._userId, processId: this._processId, softBytes: blocker.softBytes });
  }

  static _failure(result) {
    const code = result.err && result.err.code;
    if (code === 'ENOENT') return MemlockFix.NO_PROMPT;
    if (MemlockFix.DISMISSED_EXIT_CODES.includes(code)) return MemlockFix.DISMISSED;
    return result.stderr.trim() || (result.err && result.err.message) || MemlockFix.DEFAULT_ERROR;
  }

  static _userId() {
    try { return os.userInfo().uid; } catch (_) { return -1; }
  }

  static _run(file, args) {
    return new Promise((resolve) => {
      execFile(file, args, { timeout: MemlockFix.COMMAND_TIMEOUT_MS }, (err, stdout, stderr) => {
        resolve({ ok: !err, stdout: String(stdout || ''), stderr: String(stderr || ''), err });
      });
    });
  }
}

module.exports = MemlockFix;

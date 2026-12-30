const path = require('path');
const { Worker } = require('worker_threads');

class ScadCompiler {
  static WORKER_PATH = path.join(__dirname, 'ScadWorker.js');
  static TIMEOUT_MS = 120 * 1000;
  static SOURCE_LIMIT = 200 * 1024;
  static TOO_LONG = `The code is longer than ${ScadCompiler.SOURCE_LIMIT / 1024} KB.`;

  constructor({ runtime, spawn = ScadCompiler._spawnThread, timeoutMs = ScadCompiler.TIMEOUT_MS }) {
    this._runtime = runtime;
    this._spawn = spawn;
    this._timeoutMs = timeoutMs;
  }

  async compile(source, { onStep = () => {} } = {}) {
    const code = String(source == null ? '' : source);
    if (code.length > ScadCompiler.SOURCE_LIMIT) return ScadCompiler._refused(ScadCompiler.TOO_LONG);
    const layout = await this._runtime.ensure(onStep);
    onStep('Building the part');
    return this._runOnThread({ ...layout, source: code });
  }

  _runOnThread(job) {
    return new Promise((resolve) => {
      const worker = this._spawn(job);
      const finish = ScadCompiler._once((result) => {
        clearTimeout(timer);
        try { worker.terminate(); } catch (_) {}
        resolve(result);
      });
      const timer = setTimeout(() => finish(this._timedOut()), this._timeoutMs);
      worker.on('message', (message) => finish(ScadCompiler._result(message)));
      worker.on('error', (error) => finish(ScadCompiler._refused(error.message)));
      worker.on('exit', () => finish(ScadCompiler._refused('The OpenSCAD engine stopped without an answer.')));
    });
  }

  _timedOut() {
    const seconds = Math.round(this._timeoutMs / 1000);
    return { ...ScadCompiler._refused(`The part did not finish building in ${seconds} seconds. Lower $fn or simplify the shape.`), timedOut: true };
  }

  static _result(message) {
    return {
      exitCode: message.exitCode,
      lines: Array.isArray(message.lines) ? message.lines : [],
      stl: message.stl ? Buffer.from(message.stl.buffer, message.stl.byteOffset, message.stl.byteLength) : null,
      timedOut: false,
    };
  }

  static _refused(reason) {
    return { exitCode: -1, lines: [`ERROR: ${reason}`], stl: null, timedOut: false };
  }

  static _once(work) {
    let done = false;
    return (value) => {
      if (done) return;
      done = true;
      work(value);
    };
  }

  static _spawnThread(job) {
    return new Worker(ScadCompiler.WORKER_PATH, { workerData: { scadJob: job } });
  }
}

module.exports = ScadCompiler;

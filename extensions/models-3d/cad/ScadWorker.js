const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

class ScadWorker {
  static SOURCE_PATH = '/part.scad';
  static OUTPUT_PATH = '/part.stl';
  static FONTS_DIR = '/fonts';
  static FONTS_CONFIG = '<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>/fonts</dir></fontconfig>';
  static ARGS = ['--backend=manifold', '--export-format=binstl', '-o'];
  static FAILED_EXIT = -1;

  static listen(port, job) {
    ScadWorker.build(job)
      .then((result) => port.postMessage(result, result.stl ? [result.stl.buffer] : []))
      .catch((error) => port.postMessage({ exitCode: ScadWorker.FAILED_EXIT, lines: [`ERROR: ${error.message}`], stl: null }));
  }

  static async build(job) {
    const lines = [];
    const engine = await ScadWorker._startEngine(job, lines);
    ScadWorker._writeFonts(engine.FS, job.fontPaths);
    engine.FS.writeFile(ScadWorker.SOURCE_PATH, job.source);
    const exitCode = ScadWorker._run(engine, lines);
    return { exitCode, lines, stl: exitCode === 0 ? ScadWorker._readOutput(engine.FS) : null };
  }

  static async _startEngine(job, lines) {
    const loaded = await import(pathToFileURL(job.modulePath).href);
    return loaded.default({
      wasmBinary: fs.readFileSync(job.wasmPath),
      noInitialRun: true,
      print: (text) => lines.push(String(text)),
      printErr: (text) => lines.push(String(text)),
    });
  }

  static _writeFonts(files, fontPaths) {
    files.mkdir(ScadWorker.FONTS_DIR);
    files.writeFile(`${ScadWorker.FONTS_DIR}/fonts.conf`, ScadWorker.FONTS_CONFIG);
    for (const fontPath of fontPaths) files.writeFile(`${ScadWorker.FONTS_DIR}/${path.basename(fontPath)}`, fs.readFileSync(fontPath));
  }

  static _run(engine, lines) {
    try {
      return engine.callMain([ScadWorker.SOURCE_PATH, ...ScadWorker.ARGS, ScadWorker.OUTPUT_PATH]);
    } catch (error) {
      if (error && typeof error.status === 'number') return error.status;
      lines.push(`ERROR: ${error && error.message ? error.message : String(error)}`);
      return ScadWorker.FAILED_EXIT;
    }
  }

  static _readOutput(files) {
    try {
      return new Uint8Array(files.readFile(ScadWorker.OUTPUT_PATH));
    } catch (_) {
      return null;
    }
  }
}

module.exports = ScadWorker;

const { isMainThread, parentPort, workerData } = require('worker_threads');

if (!isMainThread && parentPort && workerData && workerData.scadJob) ScadWorker.listen(parentPort, workerData.scadJob);

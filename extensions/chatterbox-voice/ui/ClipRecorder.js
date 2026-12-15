import ClipAudio from './ClipAudio.js';

export default class ClipRecorder {
  static MAX_SECONDS = 30;
  static LEVEL_SCALE = 700;

  constructor({ onTick, onLimit }) {
    this._onTick = onTick;
    this._onLimit = onLimit;
    this._capture = null;
  }

  get recording() {
    return !!this._capture;
  }

  async start() {
    const stream = await this._openMicrophone();
    this._capture = this._connect(stream);
    this._tick();
  }

  stop() {
    const capture = this._capture;
    if (!capture) return null;
    this._capture = null;
    cancelAnimationFrame(capture.frame);
    try { capture.processor.disconnect(); capture.source.disconnect(); capture.sink.disconnect(); } catch (_) {}
    try { capture.stream.getTracks().forEach((track) => track.stop()); } catch (_) {}
    try { capture.context.close(); } catch (_) {}
    if (!capture.buffers.length) return null;
    return ClipAudio.resample(ClipAudio.join(capture.buffers), capture.rate, ClipAudio.RATE);
  }

  async _openMicrophone() {
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 },
      });
    } catch (e) {
      throw new Error('Microphone unavailable: ' + e.message);
    }
  }

  _connect(stream) {
    const context = new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    const processor = context.createScriptProcessor(4096, 1, 1);
    const buffers = [];
    processor.onaudioprocess = (event) => { if (this._capture) buffers.push(new Float32Array(event.inputBuffer.getChannelData(0))); };
    const sink = context.createGain();
    sink.gain.value = 0;
    source.connect(analyser);
    source.connect(processor);
    processor.connect(sink);
    sink.connect(context.destination);
    return {
      stream, context, source, processor, sink, analyser, buffers,
      rate: context.sampleRate, startedAt: Date.now(), frame: 0, levelData: new Float32Array(analyser.fftSize),
    };
  }

  _tick() {
    const capture = this._capture;
    if (!capture) return;
    const seconds = (Date.now() - capture.startedAt) / 1000;
    this._onTick(seconds, this._level(capture));
    if (seconds >= ClipRecorder.MAX_SECONDS) { this._onLimit(); return; }
    capture.frame = requestAnimationFrame(() => this._tick());
  }

  _level(capture) {
    capture.analyser.getFloatTimeDomainData(capture.levelData);
    let sum = 0;
    for (let i = 0; i < capture.levelData.length; i++) sum += capture.levelData[i] * capture.levelData[i];
    return Math.min(100, Math.round(Math.sqrt(sum / capture.levelData.length) * ClipRecorder.LEVEL_SCALE));
  }
}

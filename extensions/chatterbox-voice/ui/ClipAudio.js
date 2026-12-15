export default class ClipAudio {
  static RATE = 24000;

  static async decode(arrayBuffer) {
    const context = new AudioContext();
    try {
      const audio = await context.decodeAudioData(arrayBuffer.slice(0));
      const mono = new Float32Array(audio.length);
      for (let channel = 0; channel < audio.numberOfChannels; channel++) {
        const data = audio.getChannelData(channel);
        for (let i = 0; i < audio.length; i++) mono[i] += data[i] / audio.numberOfChannels;
      }
      return ClipAudio.resample(mono, audio.sampleRate, ClipAudio.RATE);
    } finally { context.close().catch(() => {}); }
  }

  static resample(samples, fromRate, toRate) {
    if (fromRate === toRate) return samples;
    const ratio = fromRate / toRate;
    const out = new Float32Array(Math.floor(samples.length / ratio));
    for (let i = 0; i < out.length; i++) {
      const position = i * ratio;
      const before = Math.floor(position);
      const after = Math.min(samples.length - 1, before + 1);
      const weight = position - before;
      out[i] = samples[before] * (1 - weight) + samples[after] * weight;
    }
    return out;
  }

  static join(buffers) {
    const all = new Float32Array(buffers.reduce((count, buffer) => count + buffer.length, 0));
    let offset = 0;
    for (const buffer of buffers) { all.set(buffer, offset); offset += buffer.length; }
    return all;
  }

  static encodeWav(samples, rate) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const text = (offset, value) => { for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i)); };
    text(0, 'RIFF'); view.setUint32(4, 36 + samples.length * 2, true); text(8, 'WAVE');
    text(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    text(36, 'data'); view.setUint32(40, samples.length * 2, true);
    for (let i = 0; i < samples.length; i++) {
      const sample = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(44 + i * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    }
    return buffer;
  }

  static toBase64(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(binary);
  }

  static dataUrl(wavBase64) {
    return 'data:audio/wav;base64,' + wavBase64;
  }
}

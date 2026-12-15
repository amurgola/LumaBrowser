import ByteFormatter from '../../format/ByteFormatter.js';

export default class PlacementText {
  static gb(bytes) {
    return bytes == null ? 'n/a' : ByteFormatter.gb(bytes);
  }

  static shortName(name) {
    return String(name || '').replace(/NVIDIA GeForce /, '');
  }

  static part(text, kind = '') {
    return { kind, text: String(text) };
  }

  static tag(text, problem = false) {
    return PlacementText.part(text, problem ? 'problem' : 'tag');
  }

  static remoteTag(rd) {
    return rd.online === false ? PlacementText.tag('offline', true) : PlacementText.tag('remote');
  }

  static keyed(parts) {
    return parts.map((entry, index) => ({ ...entry, key: 'p' + index }));
  }
}

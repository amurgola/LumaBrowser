import ByteFormatter from '../../format/ByteFormatter.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';

export default class PlacementText {
  static gb(bytes) {
    return bytes == null ? 'n/a' : ByteFormatter.gb(bytes);
  }

  static shortName(name) {
    return String(name || '').replace(/NVIDIA GeForce /, '');
  }

  static tag(text, problem = false) {
    return '<span class="' + (problem ? 'luma-badge bad' : 'luma-tag') + '">' + HtmlEscaper.escape(text) + '</span>';
  }

  static remoteTag(rd) {
    return rd.online === false ? PlacementText.tag('offline', true) : PlacementText.tag('remote');
  }
}

class NvidiaSmiProcessParser {
  static MIB = 1024 * 1024;

  static parse(xml) {
    const text = String(xml || '');
    return NvidiaSmiProcessParser._blocks(text, /<gpu id="([^"]*)">([\s\S]*?)<\/gpu>/g)
      .map(([busId, body]) => NvidiaSmiProcessParser._card(busId, body));
  }

  static _card(busId, body) {
    const memory = NvidiaSmiProcessParser._section(body, 'fb_memory_usage');
    return {
      busId,
      name: NvidiaSmiProcessParser._tag(body, 'product_name'),
      totalBytes: NvidiaSmiProcessParser._bytes(NvidiaSmiProcessParser._tag(memory, 'total')),
      usedBytes: NvidiaSmiProcessParser._bytes(NvidiaSmiProcessParser._tag(memory, 'used')),
      freeBytes: NvidiaSmiProcessParser._bytes(NvidiaSmiProcessParser._tag(memory, 'free')),
      processes: NvidiaSmiProcessParser._processes(NvidiaSmiProcessParser._section(body, 'processes')),
    };
  }

  static _processes(section) {
    return NvidiaSmiProcessParser._blocks(section, /<process_info>([\s\S]*?)<\/process_info>/g)
      .map(([info]) => ({
        pid: Number(NvidiaSmiProcessParser._tag(info, 'pid')),
        type: NvidiaSmiProcessParser._tag(info, 'type'),
        name: NvidiaSmiProcessParser._tag(info, 'process_name'),
        usedBytes: NvidiaSmiProcessParser._bytes(NvidiaSmiProcessParser._tag(info, 'used_memory')),
      }))
      .filter((process) => Number.isInteger(process.pid) && process.pid > 0);
  }

  static _blocks(text, pattern) {
    return Array.from(text.matchAll(pattern), (match) => match.slice(1));
  }

  static _section(text, name) {
    const match = String(text).match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
    return match ? match[1] : '';
  }

  static _tag(text, name) {
    const match = String(text).match(new RegExp(`<${name}>([^<]*)</${name}>`));
    return match ? NvidiaSmiProcessParser._unescape(match[1].trim()) : '';
  }

  static _bytes(text) {
    const match = String(text).match(/^(\d+(?:\.\d+)?)\s*MiB$/i);
    return match ? Math.round(Number(match[1]) * NvidiaSmiProcessParser.MIB) : null;
  }

  static _unescape(text) {
    return text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  }
}

module.exports = NvidiaSmiProcessParser;

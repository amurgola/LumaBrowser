class FileKinds {
  static FOLDER = 'folder';
  static OTHER = 'file';

  static EXTENSIONS = Object.freeze({
    document: ['pdf', 'doc', 'docx', 'odt', 'rtf', 'epub', 'ppt', 'pptx', 'odp', 'pages', 'key'],
    text: ['txt', 'md', 'markdown', 'log', 'rst', 'nfo', 'ini', 'conf', 'cfg', 'env', 'toml', 'yaml', 'yml', 'json', 'jsonl', 'xml', 'srt', 'vtt'],
    sheet: ['xls', 'xlsx', 'xlsm', 'ods', 'csv', 'tsv', 'numbers'],
    image: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'svg', 'bmp', 'ico', 'tif', 'tiff', 'heic', 'psd', 'raw'],
    video: ['mp4', 'mkv', 'webm', 'mov', 'avi', 'wmv', 'm4v', 'ogv'],
    audio: ['mp3', 'wav', 'flac', 'ogg', 'opus', 'm4a', 'aac', 'wma', 'mid', 'midi'],
    archive: ['zip', '7z', 'rar', 'tar', 'gz', 'tgz', 'bz2', 'xz', 'zst', 'iso', 'jar'],
    code: [
      'js', 'mjs', 'cjs', 'ts', 'tsx', 'jsx', 'html', 'htm', 'css', 'scss', 'less', 'vue', 'svelte', 'py', 'rb', 'php', 'java', 'kt',
      'kts', 'swift', 'c', 'h', 'cc', 'cpp', 'hpp', 'cs', 'go', 'rs', 'lua', 'sql', 'r', 'dart', 'gradle', 'cmake', 'fish', 'zsh',
    ],
    app: ['exe', 'msi', 'msix', 'appx', 'dmg', 'pkg', 'appimage', 'deb', 'rpm', 'apk', 'bat', 'cmd', 'ps1', 'sh', 'desktop', 'lnk'],
    model: ['gguf', 'safetensors', 'ckpt', 'onnx', 'pt', 'pth'],
  });

  static NAMES = Object.freeze([...Object.keys(FileKinds.EXTENSIONS), FileKinds.FOLDER, FileKinds.OTHER]);

  static of(name) {
    const extension = FileKinds.extension(name);
    const kind = Object.keys(FileKinds.EXTENSIONS).find((candidate) => FileKinds.EXTENSIONS[candidate].includes(extension));
    return kind || FileKinds.OTHER;
  }

  static extension(name) {
    const text = String(name || '');
    const dot = text.lastIndexOf('.');
    return dot > 0 ? text.slice(dot + 1).toLowerCase() : '';
  }

  static isKind(value) {
    return FileKinds.NAMES.includes(value);
  }
}

module.exports = FileKinds;

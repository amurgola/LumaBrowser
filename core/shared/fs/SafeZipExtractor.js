const fs = require('fs');
const path = require('path');
const { pipeline } = require('stream/promises');
const ContainedPath = require('./ContainedPath');

class SafeZipExtractor {
  static IFMT = 0o170000;
  static IFDIR = 0o040000;
  static IFLNK = 0o120000;
  static DEFAULT_FILE_MODE = 0o644;
  static DEFAULT_DIR_MODE = 0o755;
  static MAX_LINK_TARGET_BYTES = 4096;
  static SKIPPED_PREFIX = '__MACOSX/';
  static DOS_DIRECTORY_ATTR = 16;

  static async extract(zipPath, { dir }) {
    if (!path.isAbsolute(dir)) throw new Error('Target directory is expected to be absolute');
    await fs.promises.mkdir(dir, { recursive: true });
    const root = await fs.promises.realpath(dir);
    const zipfile = await SafeZipExtractor._open(zipPath);
    try {
      const links = await SafeZipExtractor._writeEntries(zipfile, root);
      await SafeZipExtractor._createLinks(links, root);
    } finally {
      zipfile.close();
    }
  }

  static _open(zipPath) {
    const yauzl = require('yauzl');
    return new Promise((resolve, reject) => {
      yauzl.open(zipPath, { lazyEntries: true, autoClose: false }, (err, zipfile) => (err ? reject(err) : resolve(zipfile)));
    });
  }

  static _writeEntries(zipfile, root) {
    const links = [];
    return new Promise((resolve, reject) => {
      zipfile.on('error', reject);
      zipfile.on('end', () => resolve(links));
      zipfile.on('entry', (entry) => {
        SafeZipExtractor._writeEntry(zipfile, entry, root, links).then(() => zipfile.readEntry(), reject);
      });
      zipfile.readEntry();
    });
  }

  static async _writeEntry(zipfile, entry, root, links) {
    if (entry.fileName.startsWith(SafeZipExtractor.SKIPPED_PREFIX)) return;
    const dest = path.join(root, entry.fileName);
    const kind = SafeZipExtractor._kind(entry);
    if (kind.isDir) {
      await SafeZipExtractor._makeDir(root, dest, kind.mode);
      return;
    }
    await SafeZipExtractor._makeDir(root, path.dirname(dest), SafeZipExtractor.DEFAULT_DIR_MODE);
    const stream = await SafeZipExtractor._openEntry(zipfile, entry);
    if (kind.isLink) {
      links.push({ dest, target: await SafeZipExtractor._readLinkTarget(stream, entry.fileName) });
      return;
    }
    await SafeZipExtractor._removeExistingLink(dest);
    await pipeline(stream, fs.createWriteStream(dest, { mode: kind.mode }));
  }

  static _kind(entry) {
    const stMode = (entry.externalFileAttributes >>> 16) & 0xffff;
    const type = stMode & SafeZipExtractor.IFMT;
    const madeByDos = (entry.versionMadeBy >> 8) === 0;
    const isDir = type === SafeZipExtractor.IFDIR
      || entry.fileName.endsWith('/')
      || (madeByDos && entry.externalFileAttributes === SafeZipExtractor.DOS_DIRECTORY_ATTR);
    const fallback = isDir ? SafeZipExtractor.DEFAULT_DIR_MODE : SafeZipExtractor.DEFAULT_FILE_MODE;
    return { isDir, isLink: !isDir && type === SafeZipExtractor.IFLNK, mode: (stMode & 0o777) || fallback };
  }

  static async _makeDir(root, dir, mode) {
    await fs.promises.mkdir(dir, { recursive: true, mode });
    const real = await fs.promises.realpath(dir);
    if (real !== root && !ContainedPath.isWithin(root, real)) {
      throw new Error(`Archive entry escapes the destination: ${path.relative(root, dir)}`);
    }
  }

  static _openEntry(zipfile, entry) {
    return new Promise((resolve, reject) => {
      zipfile.openReadStream(entry, (err, stream) => (err ? reject(err) : resolve(stream)));
    });
  }

  static async _readLinkTarget(stream, fileName) {
    const chunks = [];
    let size = 0;
    for await (const chunk of stream) {
      size += chunk.length;
      if (size > SafeZipExtractor.MAX_LINK_TARGET_BYTES) throw new Error(`Symlink target too long: ${fileName}`);
      chunks.push(chunk);
    }
    return Buffer.concat(chunks).toString('utf8');
  }

  static async _removeExistingLink(dest) {
    const stat = await fs.promises.lstat(dest).catch(() => null);
    if (stat && stat.isSymbolicLink()) await fs.promises.unlink(dest);
  }

  static async _createLinks(links, root) {
    const made = [];
    try {
      for (const link of links) {
        await SafeZipExtractor._placeLink(link, root);
        made.push(link);
      }
      for (const link of links) await SafeZipExtractor._assertLinkStaysInside(link, root);
    } catch (err) {
      for (const link of made) await fs.promises.unlink(link.dest).catch(() => {});
      throw err;
    }
  }

  static async _placeLink(link, root) {
    const stat = await fs.promises.lstat(link.dest).catch(() => null);
    if (stat && !stat.isSymbolicLink()) {
      throw new Error(`Archive symlink "${path.relative(root, link.dest)}" collides with another entry`);
    }
    if (stat) await fs.promises.unlink(link.dest);
    await fs.promises.symlink(link.target, link.dest);
  }

  static async _assertLinkStaysInside(link, root) {
    const name = path.relative(root, link.dest);
    let real;
    try {
      real = await fs.promises.realpath(link.dest);
    } catch (_) {
      throw new Error(`Archive symlink "${name}" points at nothing inside the archive`);
    }
    if (real !== root && !ContainedPath.isWithin(root, real)) {
      throw new Error(`Archive symlink "${name}" points outside the destination`);
    }
  }
}

module.exports = SafeZipExtractor;

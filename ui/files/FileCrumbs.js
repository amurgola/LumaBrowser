export default class FileCrumbs {
  static HOME = 'Home';
  static ROOT = 'Computer';

  static of(folder, { home = '' } = {}) {
    const separator = FileCrumbs.separatorOf(folder);
    const start = FileCrumbs._start(folder, home, separator);
    const crumbs = [{ label: start.label, path: start.path }];
    let at = start.path;
    for (const name of folder.slice(start.path.length).split(separator).filter(Boolean)) {
      at = at.endsWith(separator) ? `${at}${name}` : `${at}${separator}${name}`;
      crumbs.push({ label: name, path: at });
    }
    return crumbs;
  }

  static separatorOf(folder) {
    return /^[a-z]:\\|^\\\\/i.test(folder) ? '\\' : '/';
  }

  static parentOf(folder) {
    const crumbs = FileCrumbs.of(folder);
    return crumbs.length > 1 ? crumbs[crumbs.length - 2].path : null;
  }

  static nameOf(folder) {
    const crumbs = FileCrumbs.of(folder);
    return crumbs[crumbs.length - 1].label;
  }

  static _start(folder, home, separator) {
    if (home && (folder === home || folder.startsWith(`${home}${separator}`))) return { label: FileCrumbs.HOME, path: home };
    const drive = /^[a-z]:\\/i.exec(folder);
    if (drive) return { label: drive[0].slice(0, 2), path: drive[0] };
    const share = /^\\\\[^\\]+\\[^\\]+/.exec(folder);
    if (share) return { label: share[0], path: share[0] };
    return { label: FileCrumbs.ROOT, path: '/' };
  }
}

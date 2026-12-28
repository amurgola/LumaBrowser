const fs = require('fs');
const os = require('os');
const path = require('path');

class ProjectFolders {
  static DEFAULT_DIR_NAME = 'LumaProjects';

  static FORBIDDEN_IN_NAME = /[<>:"/\\|?*\u0000-\u001f]/;

  static ONLY_DOTS = /^\.+$/;

  constructor({ fsImpl = fs, homeDir = os.homedir() } = {}) {
    this._fs = fsImpl;
    this._homeDir = homeDir;
  }

  defaultParentDir() {
    return path.join(this._homeDir, ProjectFolders.DEFAULT_DIR_NAME);
  }

  open(folderPath) {
    const typed = ProjectFolders._text(folderPath);
    if (!typed) throw new Error('Choose the project folder.');
    const projectPath = path.resolve(typed);
    if (!this._isDirectory(projectPath)) throw new Error(`"${typed}" is not a folder on this machine.`);
    return { projectPath };
  }

  create({ name, parentDir } = {}) {
    const folderName = ProjectFolders._validName(name);
    const parent = this._parentDir(parentDir);
    const projectPath = path.join(parent, folderName);
    this._refuseTaken(projectPath, folderName, parent);
    this._fs.mkdirSync(projectPath, { recursive: true });
    return { projectPath };
  }

  static _validName(name) {
    const folderName = ProjectFolders._text(name);
    if (!folderName) throw new Error('Give the project a name.');
    if (ProjectFolders.FORBIDDEN_IN_NAME.test(folderName) || ProjectFolders.ONLY_DOTS.test(folderName)) {
      throw new Error('A project name cannot contain < > : " / \\ | ? * and cannot be only dots.');
    }
    return folderName;
  }

  _parentDir(parentDir) {
    const typed = ProjectFolders._text(parentDir);
    if (!typed) return this.defaultParentDir();
    if (!path.isAbsolute(typed)) throw new Error('Give the full path of the folder to create the project in.');
    const parent = path.resolve(typed);
    if (this._fs.existsSync(parent) && !this._isDirectory(parent)) throw new Error(`"${typed}" is not a folder.`);
    return parent;
  }

  _refuseTaken(projectPath, folderName, parent) {
    if (!this._fs.existsSync(projectPath)) return;
    if (this._isDirectory(projectPath) && this._fs.readdirSync(projectPath).length === 0) return;
    throw new Error(`"${folderName}" already exists in ${parent}. Pick another name, or open that folder instead.`);
  }

  _isDirectory(target) {
    try {
      return this._fs.statSync(target).isDirectory();
    } catch (_) {
      return false;
    }
  }

  static _text(value) {
    return value == null ? '' : String(value).trim();
  }
}

module.exports = ProjectFolders;

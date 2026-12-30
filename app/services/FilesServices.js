const FileFinder = require('../../core/files/FileFinder');
const FileOpener = require('../../core/files/FileOpener');
const FileOperations = require('../../core/files/FileOperations');
const FilePathInput = require('../../core/files/FilePathInput');
const FilePlaces = require('../../core/files/FilePlaces');
const FilePreview = require('../../core/files/FilePreview');
const FilesPageViewers = require('../../core/files/FilesPageViewers');
const FilesService = require('../../core/files/FilesService');
const FilesSettings = require('../../core/files/FilesSettings');
const FileTextReader = require('../../core/files/FileTextReader');
const FileVolumes = require('../../core/files/FileVolumes');
const FolderListing = require('../../core/files/FolderListing');
const FolderWatch = require('../../core/files/FolderWatch');
const AppGlobals = require('../AppGlobals');

class FilesServices {
  constructor(ctx) {
    this._ctx = ctx;
    this._s = ctx.services;
  }

  build() {
    const s = this._s;
    const getTabViewManager = () => this._ctx.tabViewManager;
    s.filesSettings = new FilesSettings({ db: s.db });
    s.filesService = AppGlobals.publish('__lumaFiles', this._buildService());
    s.filesOpener = new FileOpener({ getTabViewManager });
    s.filesWatch = new FolderWatch();
    s.filesViewers = new FilesPageViewers({ getTabViewManager, watch: s.filesWatch });
    return s.filesService;
  }

  _buildService() {
    const listing = new FolderListing();
    const places = new FilePlaces({ getPath: (key) => this._ctx.app.getPath(key) });
    return new FilesService({
      places,
      volumes: new FileVolumes(),
      listing,
      finder: new FileFinder({ listing }),
      operations: new FileOperations(),
      preview: new FilePreview(),
      reader: new FileTextReader(),
      input: new FilePathInput({ home: places.home() }),
    });
  }
}

module.exports = FilesServices;

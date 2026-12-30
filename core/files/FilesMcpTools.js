const McpResult = require('../shell/McpResult');
const FileKinds = require('./FileKinds');
const FilesToolText = require('./FilesToolText');

class FilesMcpTools {
  static SOURCE = 'core.files';
  static ACCESS_OFF = 'AI access to files is switched off. The user can turn it on in Settings: "Let AI look at files on this computer".';
  static LIST_CAP = 300;
  static FIND_DEFAULT = 50;
  static FIND_MAX = 200;
  static PATH_HELP = 'An absolute path. "~" is the user\'s home folder ("~/Documents").';

  static TOOLS = [
    {
      name: 'files_list',
      description: 'List a folder on the user\'s computer: every file and folder in it with its kind, size and last change, folders first (a folder\'s name ends in "/"). With no path it lists where to start: the user\'s home, Desktop, Documents, Downloads and the drives. Use it to look around; use files_find when you know part of a name.',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: `The folder to list. ${FilesMcpTools.PATH_HELP} Omit to list the starting places.` },
          hidden: { type: 'boolean', description: 'Also list hidden files and folders (names starting with a dot). Default false.' },
        },
        required: [],
      },
    },
    {
      name: 'files_find',
      description: 'Find files and folders by name, looking through a folder and everything under it (the user\'s home when no folder is given). Words match in any order and any case ("tax 2024" finds "2024 Tax Return.pdf"); a query with * or ? is a pattern for the whole name ("*.pdf"). Replies with full paths, best matches first. It reads names only, not what is inside files.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Part of the name, several words, or a pattern such as "*.pdf"' },
          in: { type: 'string', description: `The folder to search under. ${FilesMcpTools.PATH_HELP} Default: the user's home folder.` },
          kind: { type: 'string', enum: FileKinds.NAMES, description: 'Only this kind of thing, for example "folder", "image" or "document"' },
          hidden: { type: 'boolean', description: 'Also search hidden folders and package folders (node_modules). Default false.' },
          limit: { type: 'number', description: `How many matches to reply with (default ${FilesMcpTools.FIND_DEFAULT}, max ${FilesMcpTools.FIND_MAX})` },
        },
        required: ['query'],
      },
    },
    {
      name: 'files_info',
      description: 'The details of one file or folder: whether it exists, its kind, size and when it last changed.',
      inputSchema: { type: 'object', properties: { path: { type: 'string', description: FilesMcpTools.PATH_HELP } }, required: ['path'] },
    },
    {
      name: 'files_read',
      description: 'Read a file\'s text: plain text, code, Markdown, JSON and the like as written, and the text of a PDF, an Excel workbook, CSV or TSV. A long file comes in parts: the first line of the reply says where the part ends and which offset continues it. Pictures, audio, video and other binary files have no text to read.',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: `The file to read. ${FilesMcpTools.PATH_HELP}` },
          offset: { type: 'number', description: 'The character to start from (default 0). Use the offset the previous part named.' },
          max_chars: { type: 'number', description: 'The most characters to reply with (default 20000, max 100000)' },
        },
        required: ['path'],
      },
    },
    {
      name: 'files_show',
      description: 'Show a folder or a file to the user: opens a files tab in the browser on the folder, or on the file\'s folder with the file picked out. Use it when the user asks where something is or wants to see it; it does not open the file itself.',
      inputSchema: { type: 'object', properties: { path: { type: 'string', description: `The folder or file to show. ${FilesMcpTools.PATH_HELP}` } }, required: ['path'] },
    },
  ];

  constructor({ service, settings, viewers }) {
    this._service = service;
    this._settings = settings;
    this._viewers = viewers;
    this._routes = {
      files_list: (args) => this._list(args),
      files_find: (args) => this._find(args),
      files_info: (args) => this._info(args),
      files_read: (args) => this._read(args),
      files_show: (args) => this._show(args),
    };
  }

  handler() {
    return (toolName, args) => this._handle(toolName, args || {});
  }

  async _handle(toolName, args) {
    const route = this._routes[toolName];
    if (!route) return McpResult.error(`Unknown files tool: ${toolName}`);
    if (!this._settings.agentAccess()) return McpResult.error(FilesMcpTools.ACCESS_OFF);
    try {
      return await route(args);
    } catch (error) {
      return McpResult.error(error.message || 'files tool failed');
    }
  }

  async _list(args) {
    if (!String(args.path || '').trim()) return FilesMcpTools._text(FilesToolText.places(FilesMcpTools._ok(await this._service.places())));
    const listed = FilesMcpTools._ok(await this._service.list(args.path));
    const wanted = args.hidden === true ? listed.entries : listed.entries.filter((entry) => !entry.hidden);
    const hiddenLeftOut = listed.entries.length - wanted.length;
    return FilesMcpTools._text(FilesToolText.listing(listed, wanted.slice(0, FilesMcpTools.LIST_CAP), { hiddenLeftOut }));
  }

  async _find(args) {
    const query = String(args.query || '').trim();
    const limit = FilesMcpTools._limit(args.limit);
    const kind = FileKinds.isKind(args.kind) ? args.kind : null;
    const found = FilesMcpTools._ok(await this._service.find({ root: args.in || null, query, kind, hidden: args.hidden === true, limit }));
    return FilesMcpTools._text(FilesToolText.found(found, query));
  }

  async _info(args) {
    const { entry } = FilesMcpTools._ok(await this._service.info(args.path));
    return FilesMcpTools._text(FilesToolText.entryLine(entry, { fullPath: true }));
  }

  async _read(args) {
    const read = FilesMcpTools._ok(await this._service.read(args.path, { offset: args.offset, maxChars: args.max_chars }));
    return FilesMcpTools._text(FilesToolText.part(read));
  }

  async _show(args) {
    const { entry, parent } = FilesMcpTools._ok(await this._service.info(args.path));
    const target = entry.folder ? { path: entry.path } : { path: parent, select: entry.name };
    const opened = this._viewers.openTab(target);
    if (!opened.success) return McpResult.error(opened.error);
    return FilesMcpTools._text(`Showing ${entry.path}${entry.folder ? '/' : ''} to the user in a files tab.`);
  }

  static _ok(answer) {
    if (!answer || answer.success === false) throw new Error((answer && answer.error) || 'The files system did not answer.');
    return answer;
  }

  static _limit(value) {
    const number = Math.round(Number(value));
    return Number.isFinite(number) && number > 0 ? Math.min(number, FilesMcpTools.FIND_MAX) : FilesMcpTools.FIND_DEFAULT;
  }

  static _text(text) {
    return { content: [{ type: 'text', text }] };
  }
}

module.exports = FilesMcpTools;

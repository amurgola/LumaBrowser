const McpServer = require('../../shell/McpServer');
const McpResult = require('../../shell/McpResult');
const SharingCredentialReader = require('../host/SharingCredentialReader');

class McpHttpService {
  static SERVER_INFO = { name: 'luma-browser', version: '1.0.0' };
  static JSONRPC = '2.0';
  static INVALID_REQUEST = -32600;
  static METHOD_NOT_FOUND = -32601;
  static INTERNAL_ERROR = -32603;
  static KEY_HEADER = 'x-api-key';
  static KEY_QUERY = 'key';

  constructor({ hostService, mcpAggregator }) {
    this._host = hostService;
    this._tools = mcpAggregator;
  }

  static credentialOf(req) {
    return SharingCredentialReader.bearer(req)
      || McpHttpService._header(req, McpHttpService.KEY_HEADER)
      || McpHttpService._query(req, McpHttpService.KEY_QUERY);
  }

  isAuthorized(credential) {
    const entry = credential ? this._host.verifyCredential(credential) : null;
    return !!(entry && entry.viaApiKey);
  }

  async answer(message, { signal } = {}) {
    if (!McpHttpService._isRequest(message)) return McpHttpService._failure(null, McpHttpService.INVALID_REQUEST, 'Invalid Request');
    if (message.id === undefined) return null;
    try {
      const result = await this._dispatch(message.method, message.params || {}, signal);
      if (result === undefined) return McpHttpService._failure(message.id, McpHttpService.METHOD_NOT_FOUND, `Method not found: ${message.method}`);
      return { jsonrpc: McpHttpService.JSONRPC, id: message.id, result };
    } catch (error) {
      return McpHttpService._failure(message.id, McpHttpService.INTERNAL_ERROR, error.message);
    }
  }

  _dispatch(method, params, signal) {
    switch (method) {
      case 'initialize': return McpHttpService._initialize(params);
      case 'ping': return {};
      case 'tools/list': return { tools: this._tools.getAllTools() };
      case 'tools/call': return this._callTool(params, signal);
      default: return undefined;
    }
  }

  async _callTool(params, signal) {
    if (!params.name) return McpResult.error('Tool name is required');
    try {
      return await this._tools.handleToolCall(params.name, params.arguments || {}, { signal });
    } catch (error) {
      return McpResult.error(error.message);
    }
  }

  static _initialize(params) {
    const supported = McpServer.SUPPORTED_PROTOCOL_VERSIONS;
    return {
      protocolVersion: supported.includes(params.protocolVersion) ? params.protocolVersion : supported[0],
      capabilities: { tools: {} },
      serverInfo: McpHttpService.SERVER_INFO,
    };
  }

  static _isRequest(message) {
    return !!message && typeof message === 'object' && !Array.isArray(message)
      && message.jsonrpc === McpHttpService.JSONRPC && typeof message.method === 'string';
  }

  static _failure(id, code, message) {
    return { jsonrpc: McpHttpService.JSONRPC, id, error: { code, message } };
  }

  static _header(req, name) {
    const value = req.headers && req.headers[name];
    return typeof value === 'string' && value.trim() ? value.trim() : null;
  }

  static _query(req, name) {
    const value = req.query && req.query[name];
    return typeof value === 'string' && value.trim() ? value.trim() : null;
  }
}

module.exports = McpHttpService;

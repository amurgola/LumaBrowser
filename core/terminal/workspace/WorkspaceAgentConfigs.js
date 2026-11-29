const TomlRenderer = require('../../shell/harness-connections/documents/TomlRenderer');

class WorkspaceAgentConfigs {
  static INSTRUCTIONS = 'AGENTS.md';
  static OPENCODE_SCHEMA = 'https://opencode.ai/config.json';

  static files(name, server) {
    return {
      ...WorkspaceAgentConfigs._instructionImports(),
      '.mcp.json': WorkspaceAgentConfigs._json({ mcpServers: { [name]: { type: 'stdio', ...WorkspaceAgentConfigs._stdio(server) } } }),
      '.claude/settings.json': WorkspaceAgentConfigs._json({ enabledMcpjsonServers: [name] }),
      '.gemini/settings.json': WorkspaceAgentConfigs._json({ mcpServers: { [name]: WorkspaceAgentConfigs._stdio(server) } }),
      '.codex/config.toml': TomlRenderer.table(['mcp_servers', name], WorkspaceAgentConfigs._stdio(server), '\n'),
      'opencode.json': WorkspaceAgentConfigs._json(WorkspaceAgentConfigs._opencode(name, server)),
      '.aider.conf.yml': `read: ${WorkspaceAgentConfigs.INSTRUCTIONS}\n`,
    };
  }

  static _instructionImports() {
    return {
      'CLAUDE.md': `@${WorkspaceAgentConfigs.INSTRUCTIONS}\n`,
      'GEMINI.md': `@./${WorkspaceAgentConfigs.INSTRUCTIONS}\n`,
    };
  }

  static _stdio(server) {
    return { command: server.command, args: server.args || [], env: server.env || {} };
  }

  static _opencode(name, server) {
    const mcp = { type: 'local', command: [server.command, ...(server.args || [])], enabled: true, environment: server.env || {} };
    return { $schema: WorkspaceAgentConfigs.OPENCODE_SCHEMA, mcp: { [name]: mcp } };
  }

  static _json(value) {
    return `${JSON.stringify(value, null, 2)}\n`;
  }
}

module.exports = WorkspaceAgentConfigs;

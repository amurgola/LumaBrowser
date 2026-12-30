const McpResult = require('../../core/shell/McpResult');
const SshService = require('./SshService');

class SshTools {
  static NOT_ACTIVE = 'The SSH extension is not active';

  static CONNECTION = { connection: { type: 'string', description: 'A saved connection: its name or id from ssh_list_connections' } };

  static TOOLS = [
    {
      name: 'ssh_list_connections',
      description: 'List the SSH connections the user has saved (name, user@host:port, whether each is connected, and the last error). The user adds and edits them in LLM, Setup, SSH.',
      inputSchema: { type: 'object', properties: {}, required: [] },
    },
    {
      name: 'ssh_run',
      mutating: true,
      description: 'Run one command line on a server over a saved SSH connection and wait for it to finish. The connection is opened if it is not open yet and stays open for later calls. Each call is a fresh non-interactive shell on the server: the working folder and variables do not carry over (chain steps with && or cd inside the command), and there is no terminal, so a command that asks a question will wait until the timeout. Replies with the exit code and what the command printed (stdout and stderr together).',
      inputSchema: {
        type: 'object',
        properties: {
          ...SshTools.CONNECTION,
          command: { type: 'string', description: 'The command line to run, in the server\'s shell' },
          timeout_seconds: { type: 'number', description: `How long to wait for it to finish (default ${SshService.DEFAULT_RUN_SECONDS}, max ${SshService.MAX_RUN_SECONDS}). A command that runs longer is stopped.` },
        },
        required: ['connection', 'command'],
      },
    },
    {
      name: 'ssh_connect',
      description: 'Open a saved SSH connection now (or reopen it) and report whether the sign-in worked. Not needed before ssh_run, which connects by itself; use it to check a connection or to retry one that failed.',
      inputSchema: { type: 'object', properties: { ...SshTools.CONNECTION }, required: ['connection'] },
    },
    {
      name: 'ssh_disconnect',
      description: 'Close a saved SSH connection that is open. The saved connection itself is kept.',
      inputSchema: { type: 'object', properties: { ...SshTools.CONNECTION }, required: ['connection'] },
    },
  ];

  static HANDLERS = {
    ssh_list_connections: async (service) => McpResult.text({ connections: service.rows().map((row) => SshTools._brief(row)) }),
    ssh_run: async (service, args) => SshTools._runReply(await service.run(args.connection, args.command, { timeoutSeconds: args.timeout_seconds })),
    ssh_connect: async (service, args) => SshTools._connectReply(await service.connect(args.connection)),
    ssh_disconnect: async (service, args) => McpResult.text(SshTools._brief(service.disconnect(args.connection))),
  };

  static async handle(service, toolName, args = {}) {
    if (!service) return McpResult.error(SshTools.NOT_ACTIVE);
    const route = SshTools.HANDLERS[toolName];
    if (!route) return McpResult.error(`Unknown ssh tool: ${toolName}`);
    try {
      return await route(service, args || {});
    } catch (error) {
      return McpResult.error((error && error.message) || 'ssh tool failed');
    }
  }

  static _brief(row) {
    return {
      id: row.id,
      name: row.name,
      target: `${row.username}@${row.host}:${row.port}`,
      status: row.status,
      ...(row.error ? { error: row.error } : {}),
    };
  }

  static _connectReply(row) {
    return row.status === 'connected' ? McpResult.text(SshTools._brief(row)) : McpResult.error(`Could not connect to "${row.name}": ${row.error}`);
  }

  static _runReply(result) {
    const facts = [SshTools._ending(result)];
    if (result.truncated) facts.push(`only the last part of ${result.outputBytes} bytes of output is shown${result.logPath ? `, all of it is in ${result.logPath} on the user's computer` : ''}`);
    return { content: [{ type: 'text', text: `[ssh ${result.connection} | ${facts.join(' | ')}]\n${result.output}` }] };
  }

  static _ending(result) {
    if (result.timedOut) return 'stopped: still running when the wait ended';
    if (result.exitCode !== null) return `exit code ${result.exitCode}`;
    return result.signal ? `ended by signal ${result.signal}` : 'no exit code: the connection closed before the command finished';
  }
}

module.exports = SshTools;

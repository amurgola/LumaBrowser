# routes.js (ssh)

`extensions/ssh/routes.js`

REST routes of the SSH add-on, mounted at `/api/ext/ssh` for external API clients (the in-app
Setup tab uses the `setup.invoke` IPC instead). Routes only; the work is
[SshService](SshService.md), read through `context.extensionApi.getService()`.

`:id` is a connection's id or its name. Every reply is `{ success: true, ... }`, or
`{ success: false, error }` with status 404 for an unknown connection and 400 for anything
else that was refused.

| Method and path | Body | Reply |
| --- | --- | --- |
| `GET /connections` | | `{ connections }` |
| `POST /connections` | `{ name, host, port?, username, authMethod, privateKeyPath?, password?, passphrase? }` | 201 `{ connection }` |
| `GET /connections/:id` | | `{ connection }` |
| `PUT /connections/:id` | any of the create fields | `{ connection }`; the live session is closed |
| `DELETE /connections/:id` | | `{ removed }` |
| `POST /connections/:id/connect` | | `{ connection }`; `status` and `error` say how the dial went |
| `POST /connections/:id/disconnect` | | `{ connection }` |
| `POST /connections/:id/run` | `{ command, timeoutSeconds? }` | `{ result: { connection, command, output, outputBytes, truncated, logPath, exitCode, signal, timedOut } }` |
| `DELETE /connections/:id/host-key` | | `{ connection }` |

A connection row never carries a password or passphrase, only `hasPassword` and
`hasPassphrase`.

Example:

    curl -s -X POST localhost:3000/api/ext/ssh/connections/web-server/run \
      -H 'Content-Type: application/json' -d '{"command":"uptime"}'

# CodeProjectsApi

`extensions/code-mode/ui/CodeProjectsApi.js`

The Code mode routes the setup form calls
(`/api/ext/code-mode/projects...`, see
[ProjectFolders](../project/ProjectFolders.md)). Each call rejects with an
`Error` whose message is the host's refusal, or `The app did not answer
(<status>).` when there is no readable answer.

## Methods (static)

- `home()`: the folder new projects are created in by default (`''` when the
  host names none).
- `open(folderPath)`: the absolute path of an existing folder.
- `create({ name, parentDir })`: the absolute path of the folder just created.

## Globals

`fetch` (the LLM tab is served by the gateway, so the routes are same-origin).

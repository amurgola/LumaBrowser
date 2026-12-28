# ProjectFolders

`extensions/code-mode/project/ProjectFolders.js`

The folders Code mode's setup form starts a project in: checks that a folder
to open exists, and creates the folder of a new project (a name inside a
parent folder), never over a folder that already holds files. Every refusal is
a thrown `Error` whose message the form shows as it is.

## Methods

- `new ProjectFolders({ fsImpl = fs, homeDir = os.homedir() })`: both are test
  seams.
- `defaultParentDir()`: `<home>/LumaProjects`, where a new project goes until
  the user picks another folder.
- `open(folderPath)` -> `{ projectPath }` (absolute). Refuses nothing typed
  ("Choose the project folder.") and anything that is not an existing folder
  (`"<typed>" is not a folder on this machine.`).
- `create({ name, parentDir })` -> `{ projectPath }` of the new folder
  `parentDir/name`. No `parentDir` means the default one; a parent that does
  not exist yet is created with it. Refuses:
  - no name ("Give the project a name.");
  - a name with `< > : " / \ | ? *`, a control character, or only dots
    (the strictest file system the app runs on decides);
  - a parent that is not a full path, or that is a file;
  - a name already there, unless it is an empty folder, which is simply used
    (`"<name>" already exists in <parent>. Pick another name, or open that
    folder instead.`). Nothing in it is touched.

## Routes

`extensions/code-mode/routes.js` serves it at `/api/ext/code-mode`, behind the
gateway's guard like every `/api` route:

| Route | Does |
|---|---|
| `GET /projects/home` | `{ success, dir }`: `defaultParentDir()` |
| `POST /projects/open` `{ path }` | `{ success, projectPath }`: `open(path)` |
| `POST /projects` `{ name, parentDir }` | `{ success, projectPath }`: `create(...)` |

A refusal is `400 { success: false, error }`.

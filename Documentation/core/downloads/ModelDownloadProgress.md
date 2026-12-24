# ModelDownloadProgress

`core/downloads/ModelDownloadProgress.js`

Reads one progress message of a model download into what it changes on the download's record.

- `changes(type, payload)` -> the fields that change: `start` (where it lands: `destPath`, `destDir` or `dir`), `file-start` ("File 2 of 4" for a model of several files), `part` ("Part 2 of 5"), `companion-start` (the companion's name, "Vision projector"), `download` (bytes and time left), `verify` (bytes read, "Verifying"), `resume` ("Resuming"), `extract`, and `progress` (a share for a stream without bytes: `percent`, or `step` of `totalSteps`).
- `phase(record)` -> the few words a record shows: its step and what it is doing there ("Part 2 of 5 · Verifying").

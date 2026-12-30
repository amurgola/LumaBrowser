# TrellisClient

`extensions/models-3d/engine/TrellisClient.js`

Talks to a running trellis-server over its jobs API. Jobs are used and not one long request because a model takes
minutes.

## Methods

- `new TrellisClient({ port, fetchFn, sleep })`: the last two are test seams.
- `generate(image, options, { onTick, isAborted })`: the GLB as a Buffer. `image` is `{ bytes, mime, name }`, `options`
  is `{ seed, resolution, faces, texture }`. `onTick(job)` gets the server's answer after each look.
- `TrellisClient.resolutionOf(value)`: 512, 1024 or 1536; anything else is 1024.

## The calls

1. `POST /jobs`, multipart: the picture and its settings. The resolution is always sent. The seed, the face count (from
   1000 up) and `texture=off` are sent only when the caller set them, so the server's own defaults stand for the rest.
2. `GET /jobs/<id>` every 1.5 s until the status is `done` or `error`.
3. `GET /jobs/<id>/result`: the file.

`isAborted` is asked before each look. The server cannot cancel a running job over HTTP, so this class only stops
waiting (an error with the code `ABORTED`); [TrellisEngine](TrellisEngine.md) then ends the process.

## Not verified

The API is taken from the project's README and a reading of its source. No request has been sent to a real server.

# TrellisEngine

`extensions/models-3d/engine/TrellisEngine.js`

Makes one 3D model from a picture with trellis-server, one job at a time.

## Methods

- `new TrellisEngine({ runtimesRoot, store, gpu, blockedBy, server, clientFor, findRuntime })`: `runtimesRoot()` gives the managed
  runtimes folder, `store` is a [TrellisModelStore](TrellisModelStore.md), `gpu` an [EngineGpu](EngineGpu.md), and
  `blockedBy()` gives the reason no job may start now, or null; the rest are test seams.
- `notReady()`: why no model can be made now, or null. `blockedBy()` is asked first, so no job starts while an install
  or a weights download is replacing files; then whether the engine and the weights are there.
- `generate(image, options, { onTick, isAborted })`: the GLB as a Buffer. Throws when it is not ready, and `BUSY` while
  another job runs.
- `busy`.
- `stop()`: stops the server and ignores failures. A job that was running fails.
- `close()`: for when the add-on is switched off. It stops the server and marks the engine closed, so a job that
  was still waiting for its card fails with `CLOSED` instead of starting the server afterwards.

## One job

Claim the card, start the server on it ([TrellisLaunch](TrellisLaunch.md), [TrellisServer](TrellisServer.md)), run the
job ([TrellisClient](TrellisClient.md)), stop the server, release the card. The last two happen however the job ends.

The server is taken (`claimLaunch`) before its launch is planned, so nothing else can start it meanwhile, and given
back if the launch comes to nothing. `isAborted` goes to the start as well: a stopped chat turn ends the wait for the
server, not only the wait for the job.

The server does not stay up between jobs: it would keep memory that the image and chat models need. The price is that
every job loads the weights again. Ending the process is also the only way to stop a running job, since the server's
API has none.

## Not verified

trellis-server has never been started by this code and no model has been generated, on any system. The first real run
waits for the owner's go-ahead.

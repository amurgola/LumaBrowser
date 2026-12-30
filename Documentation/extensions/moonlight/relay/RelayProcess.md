# RelayProcess

`extensions/moonlight/relay/RelayProcess.js`

The relay program as a child process of the app: started, waited for until it answers, and stopped.

## Methods

- `new RelayProcess({ folders, isAnswering, spawn, files, readyMs, pollMs, stopMs })`: `isAnswering` resolves true once the relay answers on its port; the last five are test seams.
- `isRunning()`: whether the child this object started is alive.
- `start()`: deletes the old log, starts the program in its own folder with the add-on's config, and resolves once it answers. Throws `The relay stopped as it started.` when it exits first, or `The relay did not answer in time.` after 15 s, each followed by the last 400 characters of its log.
- `stop()`: asks the child to end, and kills it when it is still there after 2 s.

# Relay

`extensions/moonlight/relay/Relay.js`

The relay as the rest of the add-on sees it: installed or not, started on first use, signed in to, and stopped with the app. The relay is moonlight-web-stream, a separate program that connects to a host over the Moonlight protocol and serves the stream as a web page.

## Methods

- `Relay.create({ db, settings })`: builds one with its installer, client, config file and process.
- `new Relay({ settings, client, installer, configFile, process })`: [MoonlightSettings](../settings/MoonlightSettings.md), [RelayClient](RelayClient.md), [RelayInstaller](RelayInstaller.md), [RelayConfigFile](RelayConfigFile.md), [RelayProcess](RelayProcess.md).
- `status()` -> `{ version, projectUrl, installed, installing, progress, running, port, error }`, what the settings tab shows. `error` is why the last install or start failed.
- `isInstalled()`.
- `isRunning()`: true once the relay answers and has been signed in to, not from the moment its program was started.
- `install()` -> the installed version.
- `ensureRunning()`: starts the relay when it is not up. Calls that arrive while it starts wait for that one start, sign-in included. A relay this app started counts as up while its process lives; one that was taken over is asked each time whether it still answers, and a new relay is started when it has gone. Throws `NOT_INSTALLED` when there is nothing to start.
- `client()`, `origin()`: the signed-in API client, and `http://127.0.0.1:<port>`. Both start the relay first.
- `onStarted(listener)`: called each time the relay has started and been signed in to. A listener that fails does not undo the start.
- `stop()`: forgets the session and stops the program.

## A relay left behind

When something already answers on the port, the relay tries the add-on's account on it. If the account is accepted, it is a relay an earlier run left behind and is used as it is; otherwise the start fails with `Port <n> is in use by another program.` A relay taken over this way is not a child of this run, so `stop()` only lets go of it and does not end the program.

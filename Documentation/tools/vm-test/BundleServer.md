# BundleServer

`tools/vm-test/BundleServer.js`

The host side of a VM test's transfers, an HTTP server on the libvirt network address. Part of
[VmTestRun](VmTestRun.md).

| Route | What |
|---|---|
| `GET /tree.tgz` | the source bundle |
| `GET /runner` | the guest runner script ([GuestRunner](GuestRunner.md)) |
| `POST /log` | progress lines from the guest, each passed to `onLog` |
| `PUT /results` | the guest's results archive; completes `waitForResults()` |

## Methods

- `new BundleServer({ bundleFile, resultsFile, onLog })`.
- `start(host, port = 0)`: resolves the base URL.
- `setRunner(text)`: the runner is built after the URL is known, because it carries the URL.
- `waitForResults()`: resolves the results file path once the upload is complete.
- `stop()`.

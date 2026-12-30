# ChromeIdentity

`core/browser/ChromeIdentity.js`

The single source of truth for the Chrome identity the app presents to
websites: version, User-Agent string, client-hint values and UA metadata. The
operating system it names is the host's own.

## Methods

- `ChromeIdentity.CHROME_FULL_VERSION`: the engine's own Chromium build,
  `engineVersion()`; `CHROME_VERSION` is its major, `CHROME_REDUCED_VERSION`
  the `<major>.0.0.0` form the UA string uses. Under Electron 45.8.2 that is
  `156.0.8078.159` / `156` / `156.0.0.0`.
- `ChromeIdentity.engineVersion(versions = process.versions)`:
  `versions.chrome` when it is a four-part version, else
  `ENGINE_FALLBACK_VERSION` (`'156.0.8078.159'`, for code outside Electron
  such as unit tests).
- `ChromeIdentity.PLATFORM`: the host's `{ userAgentToken, hintName }` from
  [ChromePlatform](identity/ChromePlatform.md)`.forHost()`.
- `ChromeIdentity.USER_AGENT`: the Chrome UA string for the host OS with the
  reduced version (`Mozilla/5.0 (X11; Linux x86_64) ... Chrome/156.0.0.0
  Safari/537.36` on Linux).
- `ChromeIdentity.BRANDS` / `FULL_VERSION_BRANDS`: brand lists from
  [ChromeBrandList](identity/ChromeBrandList.md).
- `ChromeIdentity.PLATFORM_VERSION` (`ChromePlatform.version()`, read on first
  use), `ARCHITECTURE` (`arm` or `x86`), `BITNESS` (`32` or `64`).
- `ChromeIdentity.LOW_ENTROPY_HEADERS`: `Sec-CH-UA`, `Sec-CH-UA-Mobile`, `Sec-CH-UA-Platform`.
- `ChromeIdentity.HIGH_ENTROPY_OVERRIDES`: lowercase high-entropy hint name -> value
  (`full-version-list`, `full-version`, `platform-version`, `arch`, `bitness`,
  `model`, `wow64`, `form-factors`).
- `ChromeIdentity.UA_METADATA`: the `Emulation.UserAgentMetadata` object.

`PLATFORM_VERSION`, `HIGH_ENTROPY_OVERRIDES` and `UA_METADATA` are static getters
that build their value on first access and keep it (the same object every time).
Loading the module starts `ChromePlatform.prefetchVersion()` so the Windows registry
read runs in the background instead of as a synchronous child process on the boot path;
the first access (the first page request) finds the answer ready.
- `ChromeIdentity.acceptLanguage()`: the UI locale plus its base language
  (`en-US,en`), as real Chrome sends; `en-US,en` outside Electron.
- `ChromeIdentity.applyToSession(sess)`: sets the UA string and Accept-Language
  on a session, once per session; a throwing session is ignored.
- `ChromeIdentity.overrideParams()`: the `setUserAgentOverride` parameters
  (`userAgent`, `acceptLanguage`, `userAgentMetadata`). There is no `platform`:
  `navigator.platform` stays the engine's own value, which is already Chrome's
  for the host OS. An override reaches pages but not workers, so any other
  value would have the two disagree.

## Why

Electron's UA string names Electron and the app, so the app presents itself as
Google Chrome instead. The version it claims is the engine's own: pages can
feature-detect the engine (new globals, CSS, APIs), and a claim that is ahead of
or behind it is a classic bot tell. Until 2026-11-29 the version was a pinned
constant (Chrome 154) that the Electron 45 upgrade (Chromium 156) left behind;
deriving it from `process.versions.chrome` keeps the two together across
upgrades. Electron's Chromium builds are real Chrome releases (156.0.8078.159 is
a Windows Extended Stable build), so the claim is a version real users run.

Electron reports its real version in both the UA string and the client hints. `setUserAgent()` only
rewrites the string, and anti-bot services that cross-check UA against
Sec-CH-UA flag a mismatch as automation. So the string, the headers
([ClientHintHeaders](identity/ClientHintHeaders.md)) and the native
navigator values ([IdentityOverride](identity/IdentityOverride.md)) all derive
from the values here.

## Why the host's own operating system

The claim has to hold everywhere a page can look, and the OS shows through in
places no override reaches (workers, the WebGL renderer string). Until
2026-12-29 the identity was Chrome on Windows on every host, and on Linux
Cloudflare Turnstile's automatic check failed (error `600010`, seen on the
Civitai sign-in page); see [ChromePlatform](identity/ChromePlatform.md).

To check the identity against a live bot check, do not use the e2e harness: under the Playwright driver it attaches, Turnstile still failed with the identity that passes in the app on its own.

## After an Electron upgrade

Nothing here needs editing for the claim to move: it follows the engine. Bring
`ENGINE_FALLBACK_VERSION` (and the build named above) up to the new Chromium build,
and run `npm run test:e2e -- web-platform`: its identity test opens a loopback site
in a tab and checks that the request headers and the navigator values, in the page
and in a worker, all name the engine's build on the host's OS. To judge whether the build is one real Chrome users run, compare it
with the live channels at `versionhistory.googleapis.com` (on 2026-12-28 Electron
45.8.2 carried 156.0.8078.159, the Windows Extended Stable build of that day, while
regular Stable was 159).

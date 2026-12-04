# ScriptletScope

`core/adblocker/ScriptletScope.js`

Gives each ad-blocker scriptlet its own scope before the Electron adapter evaluates it.

## Methods (static)

- `ScriptletScope.wrap(script)`: the scriptlet inside `try{ ... }catch(_){}`. The block scopes its function and class
  declarations, the catch keeps one failing scriptlet from becoming an unhandled rejection in the main process, and
  the line break before the closing brace ends a trailing line comment.
- `ScriptletScope.install(blocker)`: replaces the blocker's `getCosmeticsFilters` with one that returns the same
  answer with every entry of `scripts` wrapped. Both injection paths of the library read that method. Returns the
  blocker. [AdblockerService](AdblockerService.md) calls it on every engine it builds.

## Why

`@ghostery/adblocker-electron` injects scriptlets with one `webContents.executeJavaScript(script)` each, so each runs
as a top-level script in the page. Every scriptlet carries its own copy of the helpers it needs, declared at top
level:

- Several declare `class JSONPath`. The second one is a `SyntaxError` ("Identifier 'JSONPath' has already been
  declared") and that scriptlet never runs.
- Every one declares `function safeSelf()`, which caches the page's `Function.prototype.toString`, and then replaces
  `Function.prototype.toString` with a proxy that asks `safeSelf()` for the original on each call. The next
  scriptlet's declaration replaces the global `safeSelf` with a fresh, uncached one, which captures the proxy as
  "the original". From then on every `toString` call on any function recurses until the stack overflows.

On www.facebook.com the lists inject 48 scriptlets, so after the page's first load every call of
`Function.prototype.toString` threw `RangeError: Maximum call stack size exceeded`, for the page's own code as well.
Found 2026-11-29 on the owner's Facebook tab, where sign-in kept answering "The login information you entered is
incorrect" even after the login was approved on another device, and reproduced in a stock headless Edge by
evaluating the same scriptlets the same way (7 `JSONPath` errors and a broken `toString` after one pass; none of
either once wrapped).

The library's own content-script path (`autoRemoveScript` in `@ghostery/adblocker-content`) wraps scriptlets in the
same `try{ ... }catch(c){}`; the Electron adapter skips that step.

## Not covered

The adapter evaluates a sub-frame's scriptlets in the page's main frame (`event.sender.executeJavaScript`), so a
frame's rules run in its parent. Scoping makes that harmless to the helpers, but the scriptlets still act on the
wrong document.

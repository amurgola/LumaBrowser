# Testing UI

A UI change is finished when its view has a jsdom test that passes and the surface has been seen running. This
page is how to do both. The rule the tests protect is in [Building UI](BuildingUi.md).

## The jsdom test of a view

Every view class has a test at the mirrored path under `tests/`. It mounts the real view over the real
framework and asserts what a user would see and do.

```js
/** @jest-environment jsdom */
import ResonantPage from '<...>/tests/core/llm-server/ui/js/resonant/helpers/ResonantPage.js';
import ApiKeysList from '<...>/ui/shell/settings/security/ApiKeysList.js';

test('a revoked key is drawn dim and loses its Revoke button', async () => {
  const api = { list: async () => [{ id: 'k1', name: 'Laptop', revoked: true }], revoke: jest.fn() };
  const list = new ApiKeysList(api);

  await list.mount(ResonantPage.host());
  await list.settled();

  const row = document.querySelector('.gs-item-row');
  expect(row.textContent).toContain('Laptop');
  expect(row.classList.contains('is-revoked')).toBe(true);
  expect(row.querySelector('button')).toBeNull();
});
```

- `ResonantPage.host()` gives an empty mount point. `ResonantPage.type(control, value)` types as a user does
  (value, then the `input` and `change` events), which is what bound controls listen for.
- Wait with `await view.settled()` or the class's own promise. Never sleep. Under fake timers use
  `view.flush()`.
- Click with `element.click()`; send other events with `dispatchEvent(new Event(name, { bubbles: true }))`.

What a view test covers:

1. **What is shown** for each state the view has: empty, loaded, busy, error, and every kind of row.
2. **What a handler is given**: click the button of the second row and assert the API was called with the
   second record.
3. **What a refresh keeps**: hold a row element, refresh with fresh records, assert it is the same element
   and shows the new words.
4. **What the user writes**: type into a bound control and assert the value reached the row and the save.
5. **The pure parts on their own**: `_row(record)` and the wording helpers are static and tested as plain
   functions, with no DOM.

What it does not do: compare markup strings, reach into `view.state` to assert private structure, or stub the
DOM.

### Fakes of the main process

A view's rows and state are live objects, and Electron refuses to send one to the main process ("An object could not be cloned."). jsdom has no main process, so a plain `jest.fn()` hides the mistake.

```js
import MainProcessCopy from '<...>/tests/core/llm-server/ui/js/resonant/helpers/MainProcessCopy.js';

const api = { list: async () => records, save: MainProcessCopy.mock(async () => ({ success: true })) };
```

`MainProcessCopy.mock(reply)` is a jest mock that throws, and records nothing, when an argument is live, so
`expect(api.save).toHaveBeenCalledWith(...)` fails for a handler that hands over a row or a list read from
one. A fake that is a class passes its arguments through `MainProcessCopy.of(args)`, as `FakeHubHost.call`
does. The fix belongs in the view: see [UiTraps](UiTraps.md) "Values that leave the page".

The shared fakes already copy, so a test built on one of them needs nothing more: `FakeHubHost.call` (Hub
widgets and pages), `ChatHarness` (every method of the chat's fake `llmDiagAPI`; callbacks and `File`s pass
by reference, as the preload passes them), `ShellHarness.fakeApi`, `DashboardFixture`, `WizardPage`,
`ImageApiStub` and `OnDemandFixture`. A test that builds its own fake uses `MainProcessCopy.mock` for every
call that takes a list or an object.

One limit: the copy fails only when the value is live at the moment of the call. A record the class kept
turns live when the view reads a list or object nested in it (see the trap), so the test has to draw the view
and then send, in the order the app does.

Run one folder while working, and the UI folders before handing over:

```bash
npx jest tests/ui/shell/settings
npx jest tests/core/llm-server/ui tests/ui tests/core/shell tests/core/dashboard tests/extensions --testTimeout=8000
```

## Tests for shared pieces

- A `<Feature>Templates` class is tested through the views that use it, plus one test of its own for any
  static helper (`SettingsListTemplates.action`).

## Pages that refuse eval

The `luma:` pages, the palette, the On Demand panel, the overlay, the web app and the IDE webview run under a
Content Security Policy without `'unsafe-eval'`. The framework reads expressions itself there.

## Looking at it

jsdom has no layout, no CSS cascade and no hover. Every changed surface is opened in the app and looked at,
before and after.

On Linux it runs under a virtual display:

```bash
env -u WAYLAND_DISPLAY XDG_SESSION_TYPE=x11 LUMA_E2E_API_PORT=3250 \
  xvfb-run -a -s "-screen 0 1920x1080x24" node tmp/my-probe.js > tmp/my-probe.log 2>&1
```

- Give each instance its own port with `LUMA_E2E_API_PORT`. Send long output to a file.
- Look in both themes. An instance opens in the theme its profile stores (dark on a fresh one); switch it as a
  user does, with a click on `#themeToggle` in the shell page or
  `window.browserSettingsAPI.setDarkMode(false)` there, and every page of the instance follows at once.
  `import -window root shot.png` (ImageMagick) captures the whole virtual screen, tab content and overlay
  popups included, which a page screenshot cannot.
- The seed profile is a copy of a real one. Before the instance starts, take out what a look at the UI must
  not carry: the persisted and session tabs, the default model (a chat turn or a feature that asks the default
  model would load it, on the main graphics card), and the bookmarks and history (they show up in the address
  bar's suggestions and in the bookmark manager, and so in a screenshot):

  ```js
  await SettingsDbEditor.edit(dir, {
    set: {
      'core.browser.persistedTabs': [], 'core.browser.sessionTabs': [],
      'core.llmServer.defaults.runtimeId': '', 'core.llmServer.defaults.modelPath': '',
    },
    clearTables: ['bookmarks', 'browser_history'],
  });
  ```

`AppLauncher` already turns off the update check and the start of models at boot for every instance (`IsolatedEnv.SAFETY_SETTINGS`). It leaves the default model in place, because the end to end suites that test a real model rely on it. - Open only `data:` pages and the app's own pages; do not load real sites. - Show made-up data. The Hub, Settings and chat of a real profile hold private data and are never read, printed or captured. Stub the API the view calls, or mount the view in the page with a fake host. - Nothing heavy: no model load, no generation, no install. A conversion changes nothing; a redesign changes what was meant to change and nothing else. - Stop the instance you started, by its process id, and remove its temporary profile.

Run the ones that cover the surface you changed, and add a script when a surface with many states has none.

Run them after a change to `core/llm-server/ui/js/select` or to a dialog or panel that closes on Escape or on a click outside itself.

Four things a script has to allow for, now that surfaces are views:

- A part that is not shown is hidden, not absent. Count `:visible` matches (`.cm-error:visible`,
  `.cm-job:visible`), and pick a row by what it says rather than by its position among hidden ones.
- A click changes state and the page is redrawn on the view's next flush. Wait for what the check reads
  (`page.waitForFunction`) rather than reading in the same breath as the click.
- A test page of its own loads `resonant.js` before the modules, and takes markup that a view binds to from
  the real page (as `ChatHarnessPage` takes the mode slider from `llm-tab.html`), not from a copy.

## End to end

A suite is worth adding when the behaviour crosses processes: a popup drawn in the overlay document, a page under its real policy, a toolbar button that opens a panel.

## Performance of a view

A list that changes many times a second (tabs while loading, download and install progress, a streamed turn)
is measured, not assumed.

- Count what a change costs in the running page: change one row a few hundred times with a `flush()` after
  each and divide. A single row change of a 30-row list is about 20 microseconds in Chromium; a view that is
  much slower is searching or rebuilding something.
- Check the row elements are kept: hold one, change its data, compare identity.
- The framework's own benchmark is `npm run bench` in the ResonantJs repo.

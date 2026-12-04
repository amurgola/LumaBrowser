# Browser

LumaBrowser is a Chromium-based browser first. The AI parts work on the tabs,
logins and files you already have in it.

## Everyday browsing

- Tabs, history, bookmarks and downloads that persist across restarts.
- A downloads page (Ctrl+J, or Downloads in the gear menu): every download by day, with search, open, copy link, show in folder, remove and Clear all.
- Private windows (Ctrl+Shift+N) on their own throwaway session, left out of
  history and session restore.
- Pinned tabs, tabs that drag out into their own window, and tab restore on
  restart.
- Persisted tabs keep running after you close them, so their notifications
  still arrive and they come back after a restart. The bell in the tab strip
  lists them. When the Hub or a Site API finds one signed out, the bell turns
  red and rings a few times, then once every half minute, and the tab is listed
  first under "Signed out" (the reason is on hover). Open it, sign in, and the
  bell goes back to normal.
- A new tab page with a search box and your most visited sites.
- A pop-up blocker, notification permission prompts, and per-site permissions
  (camera, microphone, notifications, pop-ups, cookies) behind the address bar
  lock.
- Address bar suggestions from open tabs and bookmarks.
- Full screen (F11), spelling suggestions in the context menu, and "Clear
  browsing data" (Ctrl+Shift+Del) by time range.
- A switch to make LumaBrowser the default browser. Links and local HTML files
  passed on the command line open in a tab of the running window.

## Ad blocking and Chrome extensions

- A built-in ad blocker (Ghostery engine) with a per-site switch.
- Chrome extensions from three places: a curated store of ones that work in
  Electron (Bitwarden, Dark Reader, SponsorBlock, React DevTools and more),
  any Chrome Web Store link or extension ID, or an unpacked folder.
- Each extension gets a toolbar button with its popup and its badge (a
  password manager's count of logins for the page), plus update checks.

## Password manager and autofill

- Offers to save a sign-in or an address and fills it back. A key icon in the
  address bar lists the page's saved logins.
- Logins fill only on their own site (exact origin or the same registrable
  domain) and never on a plain HTTP page, so a lookalike page cannot receive
  one.
- The vault is sealed with the OS keychain (DPAPI, Keychain, secret service).
  An optional master password with auto-lock gates reveal, copy, edit, export
  and assistant use.
- Two-factor codes, a generated password on new-password fields, and CSV
  import from Chrome, Edge, Firefox and Bitwarden.
- An API keys panel holds tokens the assistant can use through
  `{{vault:name}}` placeholders.
- Assistant use is opt-in per item. The model sees names, sites and masked
  usernames, never a secret. LumaBrowser types the value in, each fill is
  confirmed by you, and every attempt lands in an audit log.

## Search palette (Shift Shift)

Tap Shift twice anywhere to search:

- Settings, by name or plain description, with each setting's current value
  shown beside it. A chosen setting opens where it lives and is highlighted.
- Conversations by title and full text, artifacts, open tabs, and browser
  commands with their shortcuts.
- "Dig deeper" (Tab) has the chat model answer from your settings, chats and
  the documentation, with citations you can open.

## Luma Live

A floating voice or text panel on any page that acts on the current tab. It listens as soon as it opens; Settings,
General, "Listen when Luma Live opens" makes it wait for a click on the microphone instead.

## Dashboard and the Hub

- **Dashboard:** a grid of live widgets from chats and extensions.
- **Hub activity feed:** one feed for the chat, mail, calendar and task
  notices from your own signed-in tabs. It is background about your day, not
  an inbox: nothing is counted as unread and nothing needs clearing.
- **Contexts:** name the companies or areas of your life and say which tabs,
  calendars, trackers, domains and apps belong to each.
- **Summaries:** an optional card per context, written by a model you choose,
  that says what is going on and whether anyone is waiting on you. Off by
  default; plain rules fill the cards otherwise.
- **Focus widget:** the task you said you are working on, at most five things
  that need you, and the calendar event in progress and the next one.
- **People:** the Hub remembers who reaches you and every way they appear, so
  a chat name and a mail sender can be one person. Mark each contact a
  person or a general contact (a business, or someone not placed yet) and
  add a relation, a birth date, further details and notes that the
  assistant reads. The Hub's model can suggest details from your
  conversations; nothing is kept until you accept it.
- **People tab:** a tab of the Dashboard for people and contexts: each
  person's companies with a role, relations, every address with its own
  context, merges you can undo, and a day-by-day timeline of what passed.
  See [People and contexts](people.md).
- **To task:** turn anything asked of you into a board task in one click.

## Extensions

Everything above the core is an extension. Write your own with a `manifest.js`
and a `main.js`, and add routes, MCP tools and UI. See
[core/shell/extensions](../core/shell/extensions/).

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

### Site setup offers

When you open a site an add-on can connect and it is not connected yet, a small
island appears at the top of the page. With the Hub installed, a ClickUp, Gmail,
Outlook mail or Teams tab shows "Enable sync to Hub", and a Google Calendar tab
or an Outlook calendar page "Show calendar in Hub". A Hugging Face model page
offers "Install <name>" from LLM Setup (see [Local models](local-models.md#finding-a-model)).

- Click the island to read what it will do, step by step, before anything
  happens. **Start** carries the steps out; **Not now** folds it again.
- **ClickUp** is carried out by your default model, in the tab you are looking
  at: it opens your ClickUp settings, creates an API token there named
  "LumaBrowser Hub", saves it in the Hub, keeps the tab as a persisted tab and
  opens Hub settings for you to pick the lists. ClickUp asks you to sign in
  again before it creates a token; the setup waits for you there, then takes
  the new token from ClickUp's "Copy to clipboard" button. The card
  says that the token acts as you and that your other tokens keep working, and
  it says so when your default model runs outside this computer, because what
  the model reads on the page is sent to it. This offer only shows when a
  default model is set up.
- **A second ClickUp workspace** needs no new token: once the Hub has one, a
  tab on a workspace it does not import from yet (the first number in the
  address) shows "Add this workspace to Hub". Start opens Hub settings with
  that workspace's lists to pick, with no model involved.
- While a model works, the island shows what it is doing and has a Stop
  button. When a step needs you (a sign-in, a code), or the model cannot find
  its way, the island pulses and says "Your turn" with what to do on the page.
  Press **I'm there, continue** once the page is where it should be, or
  **Exit** to end the setup. Some setups also show a text box there: for
  ClickUp you can create the token yourself and paste it in, and the Hub takes
  it from the box without showing it to the model.
- **Gmail and Microsoft 365** need no model: the tab becomes a
  persisted tab, the Hub checks which account is signed in, and Hub settings
  open at Connections for you to tick calendars.
- **Google Calendar** needs no model either, and it ends with your calendar on
  the agenda: the tab is kept signed in (unless a persisted Gmail tab of the
  same session already does that), the Hub reads the account signed in in that
  tab (the second account when the address says `/calendar/u/1/`), adds its
  main calendar and reads its events at once, then opens Hub settings at that
  account's calendars for you to tick any others. It is offered on every
  Google Calendar tab whose account has no calendar on the agenda yet, also
  when you already persisted Gmail. If the account cannot be read (signed out,
  or the check takes too long), the island says so and nothing is added.
- **Outlook calendar** (Microsoft 365) works the same way on Outlook on the
  web's calendar (`outlook.office.com`, `outlook.office365.com`,
  `outlook.cloud.microsoft`, `outlook.live.com`, at `/calendar/...`): the tab
  is kept signed in (unless a persisted Outlook mail or Teams tab of the same
  session already does that), the Hub reads the Microsoft 365 account through
  the tab's own sign-in, adds its main calendar, reads its events, and opens
  Hub settings at that account's calendars. Outlook mail pages keep "Enable
  sync to Hub"; a tab only ever shows one of the two, decided by the page.
- **From Hub settings:** under Calendars, "Set up from the calendar's site:
  Google Calendar" brings your Google Calendar tab to the front, or opens one,
  and "Microsoft 365" does the same with your Outlook calendar (an open
  Outlook mail tab is left alone; a new tab opens
  `outlook.office.com/calendar/`). Sign in there if asked; the offer appears
  on the calendar and the same setup follows.
- Dismiss the island with its close button. It stays away for that site in that
  session, across restarts. To bring it back, right-click the tab and choose the
  offer's name.
- The island belongs to the main window, and hides while Settings or a dialog
  covers the page.

The Hub's offers arrived with Hub add-on version 1.2.0, the Google Calendar
and Outlook calendar offers with 1.3.0; the island itself is
part of the browser. Add-ons register their own offers with `context.siteSetup`; see
[SiteSetupSurface](../core/shell/extensions/SiteSetupSurface.md) and
[SiteSetupService](../core/site-setup/SiteSetupService.md).

## Extensions

Everything above the core is an extension. Write your own with a `manifest.js`
and a `main.js`, and add routes, MCP tools and UI. See
[core/shell/extensions](../core/shell/extensions/).

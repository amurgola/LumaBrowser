# Browser

LumaBrowser is a Chromium-based browser first. The AI parts work on the tabs,
logins and files you already have in it.

## Everyday browsing

- Tabs, history, bookmarks and downloads that persist across restarts.
- Import bookmarks from another browser's HTML export, folders included, and
  export yours to a file any browser can import. Both are in the bookmark
  manager (Ctrl+Shift+O) and in the Shift Shift search.
- A downloads page (Ctrl+J, or Downloads in the gear menu): every download by day, files from the web and models from Hugging Face or CivitAI alike, with search, open, copy link, pause, resume, cancel, show in folder, remove and Clear all. A model download goes on when the window that started it closes, and one that was paused, failed or cut off by quitting can be resumed here.
- The mouse's back and forward buttons work over the page, the tab strip and the
  toolbar; on macOS so does the three-finger swipe between pages.
- Private windows (Ctrl+Shift+N) on their own throwaway session, left out of
  history and session restore.
- Pinned tabs, tabs that drag out into their own window, and tab restore on
  restart.
- Rename a tab from its right-click menu. The name stays with the tab as you
  browse in it and after a restart; Reset tab name brings the page's title back.
- Picture in picture, in the same menu while a video plays in the tab.
- Page zoom is remembered per site. While a page is not at 100% the address bar
  shows the percentage; click it to change or reset it.
- Persisted tabs keep running after you close them, so their notifications
  still arrive and they come back after a restart. The bell in the tab strip
  lists them. When the Hub or a Site API finds one signed out, the bell turns
  red and rings a few times, then once every half minute, and the tab is listed
  first under "Signed out" (the reason is on hover). Open it, sign in, and the
  bell goes back to normal.
- A new tab page with a search box and your most visited sites.
- Five search engines to choose from, and your own beside them: add any site
  with a search address (Kagi, a SearXNG server, a company search) under
  Settings > General > Your search engines.
- A pop-up blocker, notification permission prompts, and per-site permissions
  (camera, microphone, notifications, pop-ups, cookies) behind the address bar
  lock.
- A sign-in prompt for sites and proxies that ask for a username and password
  before the page loads (routers, NAS pages, staging sites). Over HTTPS it
  offers the logins you saved for the site.
- Save page as (Ctrl+S) as a complete page, HTML only or a single file, and
  View page source (Ctrl+U), both also in the page's right-click menu. A page
  that uses these keys itself, such as an online editor, keeps them.
- Ctrl+Shift+C copies the address of the page.
- Ctrl+Tab goes through the tab strip, or through recently used tabs with
  Settings > General > "Ctrl+Tab switches to recently used tabs".
- Address bar suggestions from open tabs and bookmarks.
- Rest the pointer on a link and the bottom rail shows where it leads.
- Full screen (F11), spelling suggestions in the context menu, and "Clear
  browsing data" (Ctrl+Shift+Del) by time range.
- "Clear when LumaBrowser closes" (Settings > Privacy & permissions > Browsing
  data): tick history, cookies and site data, the cache or the downloads list,
  and they are cleared every time you quit, or at the next start after a crash.
  Off by default. Closing the window to the tray is not quitting.
- A switch to make LumaBrowser the default browser. Links and local HTML files
  passed on the command line open in a tab of the running window.
- A dark and a light theme, switched from the button at the right end of the
  bottom rail or from Settings > General > Dark theme. Websites that support a
  color scheme follow the browser.

## Files

A file explorer in a tab. Open it from Files in the gear menu, with
Ctrl+Shift+E, or by typing a path such as `~/Documents` in the address bar.

- Your folders (Home, Desktop, Documents, Downloads and so on) and your drives
  are on the left, with the free space of each drive.
- Type in the search box to narrow the folder in view, and press Enter to look
  by name in every folder inside it too.
- Click a file to see its details, with a preview of a picture or the first
  lines of a text file. Double-click to open it: what the browser can show
  opens in a tab, anything else in your default program. The right-click menu
  lets you choose.
- Rename, make a new folder, and move things to the trash. A name that is
  already taken is refused, so nothing is overwritten.
- Sort by name, date, size or kind, and show or hide hidden files. Every files
  tab opens the way you left it.
- The folder is in the tab's address, so Back and Forward walk the folders you
  visited, and a files tab can be bookmarked.

The assistant can look at your files too, once you allow it: see
[Files on this computer](agents.md#files-on-this-computer).

## Ad blocking and Chrome extensions

- A built-in ad blocker (Ghostery engine) with a per-site switch.
- Under the ad blocker in Settings > Privacy & permissions: a switch that also
  blocks cookie banners and other annoyances (off by default), and "My filters",
  a box for your own rules in the usual ad block syntax. Lines the blocker does
  not understand are named next to the box.
- Chrome extensions from three places: a curated store of ones that work in
  Electron (Bitwarden, Dark Reader, SponsorBlock, React DevTools and more),
  any Chrome Web Store link or extension ID, or an unpacked folder.
- Each extension gets a toolbar button with its popup and its badge (a
  password manager's count of logins for the page), plus update checks.
- LumaBrowser's own extensions share one toolbar button (the blocks icon):
  click it for the list and pick one. Right-click an extension in the list, or
  its button on the bar, to pin it onto the toolbar or take it off again.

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

It can also wake on a phrase: say "Hey Luma" and your request ("Hey Luma, turn off my office lights") and Luma answers
out loud, then keeps listening so you can reply without the phrase. "Luma, stop", "okay, we're good" or a few seconds
of silence ends it. This is off by default. Turn it on in Settings, General, "Wake on "Hey Luma""; the first time
downloads a 32 MB model. It needs voice set up (speech recognition and a voice) and a chat model. The microphone stays
open while it is listening for the phrase, and the audio is processed on this computer; the text of your request goes
to the chat model you have selected. Each wake is its own conversation, kept with the background conversations in the
chat sidebar and cleared with them.

Under that switch, "Always on" keeps it listening all the time: LumaBrowser starts when you log in to the computer
(hidden in the tray, unless "Start hidden at login" is off), and closing its window leaves it running in the tray
instead of quitting. Choose Quit on the tray icon to stop it. It turns "Run on startup" on for you, and turns it
back off with the switch unless you had it on yourself.

It knows what is in front on your screen: the tab when LumaBrowser is, otherwise the front window's title, so "this
game" has a meaning. With the Desktop Integration add-on on KDE, and a chat model that takes pictures, it can also look
at that window when the answer is on the screen ("what quest am I on?"); the picture goes to the chat model you have
selected. Ask it to open or find a page and it opens a tab in LumaBrowser.

While it is thinking or speaking, a sound in the room does not cut it off. Say "Luma, stop" or "never mind" to end
it, or "Hey Luma" and a new request to replace the answer. Anything else said over an answer is transcribed and
interrupts only when a model reads it as you speaking to Luma, not as its own voice, a game or a video.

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

## Site extensions (add-on)

Change how a site looks or behaves, for good, by saying what you want. A site extension is a small script of
your own that LumaBrowser adds to every page of one site on every visit.

- **Make one:** right-click anywhere on a page, or on its tab, and choose **Create site extension**. A chat
  opens beside the page. Say what should change: "remove this banner", "hide the sidebar", "press Submit when I
  hit Enter". Right-clicking the thing itself tells the model which element you mean.
- The model reads the page, writes the script, switches it on and checks the page. You watch it happen in your
  own tab. Ask for changes in the same chat until it is right.
- **See what is running:** a `<>` icon appears beside the address bar whenever a site extension is changing the
  page you are on. Click it for the list: what runs here, what you have for other sites, each with a switch, its
  code, **Change in chat** and **Delete**.
- **Edit the code yourself:** **Edit code** on a row opens the script in the Code editor as two files,
  `style.css` and `script.js`, with the chat that wrote it beside them. Saving a file changes the site (a style
  at once, a script after the page reloads). A script that does not compile is not applied: the site keeps the
  last working one and the row says why.
- A site extension covers one site and its subdomains, in every tab. It can restyle or hide things (applied
  before the page is drawn, so nothing flashes) and add behaviour with JavaScript.
- Switching one off takes its styling out at once. Behaviour a script already added stays until the page is
  reloaded; the panel says so and offers the reload.
- A script that fails shows its error on its row, and the icon turns to the warning colour.

It needs a chat model to write the scripts. Once written they run without one.

## Text Editor

Text Editor, in the toolbar's extensions list (a pen button once pinned), opens the Text Editor in a tab: plain text, in
the app's theme, with the model picked at the top (App default unless you
choose one). Pause for half a second and the model suggests how to finish the
sentence, in faint text at the cursor; Tab or Right accepts it, Ctrl+Right
takes just its next word, Escape dismisses it, and Ctrl+Z takes an accepted
suggestion back. Keep typing the words it shows and it stays, shrinking as you
go, with no new wait. After a finished sentence and a space it suggests the
next sentence. Select
some text and an actions area appears over it: Rewrite this lights the
working rim while the model writes three versions (keeping your meaning and
voice, fixing typos and grammar), and clicking one replaces the selection
(Ctrl+Z restores it). With the Text Editor add-on the same area also offers
Shorten, Expand and Change tone (three options, each named for its tone), and
in a document the assistant has read, Check against the story (or the rest of a
CV): it compares the passage with what the document says elsewhere and offers
the passage corrected, with a note on what it contradicted, or tells you nothing
does. The star at the top right rewrites the whole text
the same way, with the rim running round the editor; an editor elsewhere in
the app can give its star a different job (or none). Every change is kept:
select a passage and Earlier versions offers its past wordings, or open the
clock under the star to see the whole text at any earlier point, with what
changed since marked, and restore it. Restoring is itself kept, so nothing is
ever lost. Type @ and a name to mention a Hub person, company,
conversation or task: what the Hub knows about it is handed to the model
with every suggestion and rewrite, unseen in your text, and deleting the
mention takes it away again. Copied text loses the @.

It is also a writing assistant for long work, such as a novel or a CV. Your
documents are listed on the left (New, open, delete), each with its own text,
history and model. While you pause, the assistant reads the document in the
background with its model, section by section, and keeps what it learns:
who and what is in it (characters, places, employers, skills...) with every
name and nickname, a biography of each, a summary of each chapter, and the
broad strokes of the whole text. It guesses whether it is a story, a CV or
something else; change the kind at the top if it guessed wrong. The Context
button shows all of it and how far the reading has got; edit a biography and
yours is kept over the model's. Every suggestion and rewrite is given the
summary of the whole text, the current chapter so far, and the characters
named near the cursor with passages from where they appeared before, even 200
pages back. The document's own characters come first in the @ menu. Type @
and an instruction that matches nothing (`@describe the castle at dusk`),
then Enter: the model looks up what it needs in the document (a character,
where something was spoken of, a chapter) and writes it in that place, fitted
to the text before and after; Ctrl+Z brings your instruction back. The editor underneath is the app's own
(`core/text-editor` and, in the page, [TextEditor](../core/llm-server/ui/js/editor/TextEditor.md)), meant to be the
base of every text box in the app; the Text Editor add-on extends it with the documents, the writing context
and the Hub mentions ([TextEditorExtension](../extensions/text-editor/TextEditorExtension.md)).

The text editor is part of the core app, and its AI help is one switch: Writing
help, in Setup under Chat defaults, More settings (and in Guided setup, under the
recommendation). It turns the help on or off for the whole app and picks the
writing model; with it off, nothing you type is sent to a model. The chat's reply
box and the Code editor use it: pause and a suggestion appears at the cursor, Tab
accepts it, Escape drops it, and selecting text in the reply box offers Rewrite
this. So do the box where you edit a sent message or a reply, the Dashboard's
task prompt, and the Hub's task message, hand-off message and contact notes
there. Suggestions also come beside a conversation answered by the same local
model, as long as that model's engine keeps the conversation's prompt cache
through them (Basalt does, and so does llama.cpp unless its prompt cache in RAM
is off, as under a RAM pin); where it does not, they wait so the next reply
need not read the conversation again, and another writing model gets them
there too.

## Extensions

Everything above the core is an extension. Write your own with a `manifest.js`
and a `main.js`, and add routes, MCP tools and UI. See
[core/shell/extensions](../core/shell/extensions/).

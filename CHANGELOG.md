# Changelog

## 2.3.9

### New features
- **Writing help in the app's text boxes.** A moment after you stop typing, your model suggests how to finish the sentence, shown as faint text at the cursor.
  - **Tab** or the **Right arrow** takes the suggestion. Escape, a click or more typing drops it, and Ctrl+Z takes back one you accepted.
  - Suggestions appear at the end of a line, and not after a sentence that already ends with `.`, `!` or `?`.
  - Select some text and choose **Rewrite this** for three different rewordings, with spelling and grammar fixed. Pick one to replace your selection; Ctrl+Z undoes it.
  - The chat's message box gets suggestions and **Rewrite this** too, using the last few messages for context. When the writing model is the same local model answering the conversation, the chat box offers no suggestions once the conversation has started, so the model does not have to re-read the whole conversation before its next reply. Pick a smaller writing model in Setup to get them there too.
  - **Code mode** suggests the code at your cursor (up to 8 lines, in the file's own style). Tab takes it.
- **Writing help settings in Setup.** Under **Chat defaults** there is a **Writing help** switch and a **Writing model** choice. **Same as chat** follows your default chat model; a small, fast model works best. Guided setup shows the switch too.
  - With writing help off, every text box is a plain text box and nothing you type is sent to a model.
- **Text Editor (add-on 0.3.0): a writing assistant for longer documents.** Open it with the **Text Editor** button (pen icon); it opens in its own tab.
  - Your documents are listed on the left. Each one saves as you type and keeps its own title, model and kind (Story, CV or General). The kind is detected for you, and you can change it.
  - Suggestions as you type and **Rewrite this** on a selection, as above.
  - The star button beside the text rewrites the whole document in fresh wording, keeping its meaning, names, facts and length. Press it again or Escape to stop; Ctrl+Z brings back the original in one step.
  - Type `@` and an instruction (for example "@describe the storm"), then press Enter: the model writes it in place, fitted to the text around it.
  - The `@` menu also lets you mention characters, places and other things found in your document, your notes, and (with the Hub) people, conversations and tasks. A mention gives the model what is known about it without adding it to your text.
  - **History** (the clock button) shows every change, yours or the AI's. Preview any earlier version and restore it; restoring never deletes anything. With a passage selected, **Earlier versions** shows its past wordings.
  - **Document memory:** while you pause, the assistant reads your document in the background and keeps a summary of each chapter or section and notes on its characters, places and other entries. Every suggestion and rewrite uses it. The **Context** button shows what it has learned, and you can edit any of it yourself.
  - It needs the local API switched on (Settings > API & MCP) and writing help on.
- **Notes: Markdown notes with links between them.** Open Notes with the **Notes** button (notebook icon).
  - Each note is a plain `.md` file in a `Notes` folder in LumaBrowser's data folder (shown at the bottom of the page). Notes you edit in another program are picked up.
  - Folders, new notes, renaming by editing the title, and Delete with a confirmation. A deleted note is moved to a `.trash` folder, not erased.
  - Notes are shown formatted; click a paragraph to edit its Markdown in place.
  - Type `[[` to link to another note, or to make a new one. Renaming a note updates every link to it, and **Linked from** lists the notes that link to the one you are reading.
  - **Search notes** looks through titles and text. Writing help works here too.
  - Notes needs the local API switched on (Settings > API & MCP).
- **Sites can send you push notifications.** Sites that notify you through Web Push could not sign up for it in LumaBrowser. They now get a real push subscription, the same kind Chrome uses.
  - Only sites you have allowed to show notifications, on secure (https) pages. Private windows never get push.
  - A pushed notification is shown while a tab with that site is open.
  - Clearing a site's data cancels its subscription.
- **Connect remote MCP clients to LumaBrowser's tools.** Network Sharing's web address now has an `/mcp` endpoint, so any MCP client that takes a URL (a claude.ai custom connector, for one) can use the tools you have switched on in Settings > API & MCP.
  - It needs an API key from Settings > API & MCP, sent as an `Authorization: Bearer` header, an `x-api-key` header, or `?key=` in the address. Pairing codes and sharing-user keys are refused.
- **Add-on buttons have their own menu in the toolbar.** The new blocks-icon button lists the toolbar buttons of all your add-ons; click one to use it.
  - Right-click a row, or a button on the bar, to **Pin to toolbar** or **Unpin from toolbar**. Pins are kept if you reinstall an add-on.
  - Nothing is pinned at first, so add-on buttons you used to see on the bar are now in this menu until you pin them. Chrome extensions keep their own buttons.
- **Hub (add-on 1.4.0): a focus assistant that decides what may interrupt you.** Turn it on in Settings > Hub > Assistant. It is off until you do, and the Hub works as before while it is off.
  - It reads what reaches your Hub (notifications, mail, tracker tasks), lets only what matters break into your work, and holds the rest until your session ends or for a digest.
  - Out of the box, only a confirmed outage, or something urgent from a person you marked as a priority, interrupts you. Requests, questions and news wait; spam is dropped. Something counts as an outage only on evidence, never because of how a message is worded or how many arrive.
  - It works without an AI model, using built-in rules, and uses your model when one is available to read messages, match them to known problems and rank what is waiting.
  - On any card you can answer **This should have waited** or **This should have interrupted**, and the assistant remembers that for that sender and kind of message.
- **Hub: a Focus page.** A new **Focus** tab on the Dashboard shows the one task you are on and when your work or break ends (25 and 5 minutes by default). A soft bell marks the end of an interval; nothing moves on until you do.
  - Keys: **B** break, **K** keep working, **S** skip to another task, **D** done, **F** full screen, **/** find a task. You can also start a session on work that is not on your board.
  - When a session ends, write one optional line about what got done, then choose **Finish for now**, **Completed**, **Hand it off**, **Move it...** or **Remind me tomorrow**. Your note goes into the work log and, for a tracker task such as ClickUp, onto the task as a comment.
  - **While you were away:** what was held during the session is shown a few items at a time, most important first, with one-tap **Make it a task**, **Mark important**, **Dismiss**, **Block sender** and **Hand it off**.
  - **The next task, suggested:** the Focus page offers one task from your board with a one-line reason, based on your context order, due dates, who is waiting and your next meeting.
- **Hub: quiet digests.** At set times (08:00, 12:00 and 17:00 by default) the assistant writes a short ranked summary of what waited. Read it in the new **Digest** widget or on the Focus page.
- **Hub: one problem, one task.** When messages and alerts point to a problem, the assistant opens one task for it, and later signals about the same problem are added to that task instead of making new ones. The task lists every signal behind it. **Not the same problem** splits one out and **Same problem as...** joins two.
- **Hub: hand work off.** In a task's details, choose who takes it, how they hear about it, and when to check back. The task moves to a new **Waiting on** panel (open it from the task board widget).
  - When they reply, the task comes back with their answer. If they stay silent past the check-back time, it comes back with **Nudge**, **Give them until...**, **Take it over** and **Give it to someone else**. The Hub never nudges anyone by itself.
  - Mark who can take work with the **Can take hand-offs** switch on a person's page under People.
- **Hub: Remind me tomorrow.** Set a task aside until the start of your next working day, with an optional note on what you are waiting for. It comes back by itself and says why it was set aside.
- **Hub: the assistant can write to people for you, only if you allow it.** This is off by default and needs three things: the setting **Let the assistant write to people for you**, a choice on each person's page of what it may say, and confirmation that you have told them.
  - It sends only fixed messages: a request for more detail about a problem, "This problem has already been reported", and your hand-offs and nudges. Every message opens by saying it comes from an AI assistant acting for you.
  - It writes in the same conversation where it can: a Slack direct message, a Gmail reply, a ClickUp comment or a Google Messages text.
  - At most one holding message per person every 12 hours, nothing sent twice, and everything it sends is listed on the person's page and in the work log.
- **Hub: digests and break-ins on your phone.** In the assistant's settings, pick which paired devices get digests and which get break-ins (needs Network Sharing and the Android app). Choose **Deliver everything** to keep receiving every notification as well, or **Let the Hub decide** to receive only digests and break-ins.
- **Hub: a Work log.** A new **Work log** tab on the Dashboard records sessions and their notes, break-ins, messages sent, hand-offs, set-aside tasks, problems and digests, by day, by context or by task.
- **Hub: rules you can read and change.** Settings > Hub > Assistant lists the rules that decide what interrupts you (yours, from your profile, and built in). Switch them on or off, change them or add your own. Also there: work hours per weekday, the sounds, and the names the assistant uses.
  - **Priority people:** each person under People has a **Matters more than most** checkbox, which the assistant fills in from their title (your manager, for one). You can change it.
  - **Machine signals:** tag sources such as uptime alerts as machines, add checks the Hub runs on a schedule ("A web address answers"), and give a script its own token to report failures to the Hub.

### Changes
- **Writing help is on after you update,** using your default chat model. Turn it off, or choose a different writing model, under Setup > Chat defaults > Writing help.
- **Hub: the focus widget now opens the Focus page.** It shows the task in focus and an **Open focus** button; the agenda and task board widgets still show what needs you and your calendar.
- **Hub: "My part is done" columns.** In the Hub's board columns you can mark a column (Review, for one) where a task is now someone else's. The assistant stops offering those tasks and the chat no longer calls them overdue.
- **Hub: tasks you set aside or handed off leave the board** until they come back.
- **Hub: Proton mails with punctuation in the subject (such as "glitch?") can be read again.**
- **Hub: the assistant is set up only on the host computer.** From a paired phone or another computer you can use the Focus page, digests and hand-offs, but not change what the assistant may send for you.
- **AI Chat runs now use the same agent as the chat.** Tasks started through AI Chat (the `ai_chat_run` tool, its API and timed tasks) get the chat's full set of tools and its approval rules, and a tool call written in the model's own format is now recognized instead of ending the run early. A run uses the model chosen in AI Chat's settings, or your default chat model.
- **Basalt Runtime (add-on 1.5.4): switching models no longer shuts Basalt down.** When another model needs the graphics card, Basalt sleeps (when sleep is set up) or unloads its model, so switching back is faster. If it is busy finishing something, such as a chat title, LumaBrowser waits up to 10 seconds before stopping it.
- **Linux: AI engines left running after LumaBrowser crashed or was force-closed are cleaned up** at the next start, so they no longer hold the graphics card and make the next model load fail. Only engines started from LumaBrowser's own runtime folders are ended.
- **Toolbar hover labels match the app's style** instead of the system's plain tooltip. They also appear in the downloads list, menus, the notification list and the site setup island.
- **Roleplay (add-on 1.2.8): the folded list of story changes under a reply stays open or closed** as you left it when the story updates.
- **Setup wizard: no empty bar** under steps that have no buttons.
- **Desktop Integration (add-on 1.0.1): window tabs no longer show Restore, Try again and Pick a window when they should be hidden,** and on Linux a file handed to the chat is named correctly.

## 2.3.8

### New features
- **See what is using your GPU's memory when a model does not fit.** When a model fails to start because the graphics card ran out of memory, the "How your model is running" card in Setup now lists the programs holding memory on each card, with how much each one uses and how much is free.
  - When the engine says how much it needed, the card says so: how much more memory it asked for, how much was free, and how much you need to free up (or ask for less).
  - Each program has an **End process** button, with a confirmation, so you can close something left running (another app, a game, a leftover process) and start the model again. **Refresh** reads the list again.
  - LumaBrowser itself, the servers it started (stop those from their own card), your desktop session and other users' programs are listed but cannot be ended from here.
- **Roleplay (add-on 1.2.7): the story finishes updating before the next turn.** After each reply, Roleplay updates the story memory, cast, scene and character notes, which can take a while. Until that update is done, the conversation now waits:
  - A message you write meanwhile is queued ("Updating the story. Enter queues your message until it is done") and sent as soon as the update finishes.
  - Regenerate, edit, the reply version arrows, Continue, removing a turn, Clear story, editing the roleplay settings and the scene and character image buttons are paused (and dimmed) until then.
  - This also holds when you open the story again in the middle of an update, after a reload or coming back from another chat.
- **Roleplay: Pause world updates.** A new option, in the roleplay settings and in the chat's gear menu, stops the story memory, cast, scene and character notes from being updated after each reply, and no scene images are drawn. Replies are still tidied as usual. The story stays as it is until you turn the option off. The Verbose turn log option is now in the gear menu too.

### Changes
- **Roleplay: edits to the setup stay on the branch they belong to.** Editing a character or scene used to copy that character's whole current state to every point in the story, so things written by the AI on one branch (a reply you later regenerated, for one) could show up on the others. An edit now carries only the fields you changed.
- **Roleplay: a setup edit made while the story was updating is no longer lost.**
- **Basalt Runtime (add-on 1.5.3): the LumaByte build is updated to Basalt 0.7.0** (`v0.7.0-luma.1`), for Windows, Linux and Linux arm64.
- **Basalt: model packs you copied in yourself run on the right build.** A Basalt pack added to the models folder by hand (or downloaded outside LumaBrowser) is now recognized as the model it is, so it is started on a build that can run it. Before, a Qwen4 35B A3B pack could be started on the upstream build, which cannot read it, and fail.
- **Clearer errors when Basalt cannot start a model.** Two failures that only said "llama-server exited unexpectedly" now explain themselves:
  - Not enough GPU memory: says so, with how much was needed and free, and shows the GPU memory list above.
  - A pack made for a newer engine than the active build: suggests making the LumaByte build the active one, or updating.
- **A model server error in the middle of a reply is shown as an error.** When the server stopped a reply partway (Basalt does this when it cannot take a picture, for one), the reply ended blank as if it had succeeded, and the agent could go on to describe an image it never saw. The chat now shows "The model server stopped the reply" with the server's reason.

## 2.3.7

### New features
- **The agent reads PDFs, Excel workbooks and CSV files on the web.** When the agent opens a link to a document, it now reads the file's contents instead of getting nothing back.
  - **PDF:** the text of every page, marked by page number so the agent can point you to a page. A password-protected PDF, or a scan with no text in it, is reported as such, so the agent can look for another source instead of answering from a blank read.
  - **Excel (.xlsx, .xlsm and .xls):** an overview of every sheet first (its name, size and first rows, hidden sheets marked), then each sheet as a table with Excel's row numbers and column letters, so the agent can name a cell. Formulas show their values and dates show as dates.
  - **CSV and TSV:** the rows as they are, including files saved as "Unicode text" from Excel.
  - Files up to 32 MB are read. A very long document is read in part, and the agent is told which pages, rows or sheets were left out.
  - This also works when a site only hands the file to a browser: the agent's background tab turns the download into text. It never leaves a file in your downloads or asks you where to save one.
- **Voice conversation: a full-screen view.** Starting a voice conversation now opens a calm full-screen view with a glowing circle that moves with your voice and with the assistant's, a status line (Listening, Thinking, Speaking), what was heard so far, and a large **End** button.
  - In the Android app the view fills the screen, the screen stays on while you talk, and the Back button ends the conversation.

### Changes
- **The plan panel goes away when the reply is finished.** A task's plan used to stay on screen after the answer, sometimes with a step still shown as in progress. It now clears as soon as the answer arrives. It stays when you press Stop, when the reply fails or runs out of steps (so you can see where the work stopped), and while a background task the agent started has yet to report back.
- **Claude models: agent tasks no longer end in "the model kept returning an empty reply".** The agent handed Claude its own earlier reasoning as notes, which Anthropic refuses. It no longer does that for Claude models.
- **Claude models: a refusal is reported as one.** When Anthropic refuses a request, the chat now shows its reason instead of a blank reply.
- **Claude models: agent tasks cost much less.** Each step of an agent task now reuses the previous step's prompt from Anthropic's prompt cache, so you pay full price only for what is new instead of for the whole conversation at every step.
- **The agent no longer gets stuck reading a page that turns into a download.** Reading a link that started a download (an .xlsx file, for one) could wait forever. The read now always ends within its time limit.
- **A stray "```t" no longer shows in the thinking pane** at the end of the agent's commentary just before a tool call.
- **JetBrains plugin: an older copy of LumaBrowser no longer downgrades it.** With more than one version of LumaBrowser on a computer, starting the older one put its older plugin back over the newer one, bringing back bugs already fixed (the "Index out of bounds" error in commit messages, for one). LumaBrowser now only ever upgrades the plugin. The IDE picks up an upgraded plugin when it next starts.

## 2.3.6

### New features
- **Site setup: connect a site from its own tab.** When you open a site that LumaBrowser or one of your add-ons can connect, and it is not connected yet, a small island appears at the top of the page with an offer such as "Enable sync to Hub" or "Install <model>".
  - Click it to read what it will do, step by step, before anything happens. **Start** carries the steps out; **Not now** folds it away.
  - While a setup runs, the island shows what is happening and has a Stop button. When a step needs you (a sign-in, a code), it pulses, says "Your turn" and tells you what to do on the page. Press **I'm there, continue** when the page is ready, or **Exit** to end the setup.
  - Close the island to dismiss the offer for that site. It stays away across restarts; to bring it back, right-click the tab and choose the offer's name.
  - The island hides while Settings or a dialog covers the page.
- **Install a model from its Hugging Face page.** On a Hugging Face model page, the island offers "Install <name>".
  - Its card says which quant it picked and why, the size, any vision file that comes with it, where it will be saved and what gets set up. It warns when the model is too big for your PC, the drive is too full, or the repo needs a Hugging Face token you have not set.
  - Start downloads it the same way the model search does, then opens Setup's Models list on the new model, without loading it. Stop, or closing the tab, keeps what was downloaded so a later install picks up where it left off.
  - The offer does not show for a file you already have or one that is downloading. Image model repos get no offer yet.
- **Install a checkpoint or LoRA from its CivitAI page.** On a civitai.com model page, the island offers "Install <model>" for a checkpoint or "Add <model> to LoRAs" for a LoRA.
  - The card shows the version, file, size, the base it runs on here and where it is saved, and that its settings come from the page and its sample images. For a LoRA it names which of your models it fits.
  - It warns when the drive is too small, when an early-access file needs a CivitAI API key you have not set, about the creator's licence terms, and when a LoRA fits none of your models yet.
  - When the install finishes, Image Setup opens at the new model with its Tune dialog (a LoRA opens the LoRAs dialog of a model it fits). Stop, or closing the tab, cancels the download and keeps the partial file for a later resume.
- **Hub (add-on 1.3.0): connect ClickUp, mail and calendars from their own tabs.**
  - **ClickUp:** "Enable sync to Hub" has your default model create a ClickUp API token named "LumaBrowser Hub" in your ClickUp settings, while you watch in that tab. ClickUp asks you to sign in again first; the setup waits for you. The token goes straight to the Hub and is never shown to the model, and the Hub then opens its settings for you to pick the lists to import. You can also create the token yourself and paste it into the island. The card tells you that the token acts as you, and warns you when your default model runs outside this computer, because what the model reads on the page is sent to it. This offer shows only when a default model is set up.
  - **Another ClickUp workspace:** once the Hub has a ClickUp token, a tab on a workspace it does not import from yet offers "Add this workspace to Hub", which opens the Hub's settings with that workspace's lists. No new token and no model needed.
  - **Gmail, Outlook mail and Teams:** "Enable sync to Hub" keeps the tab signed in as a persisted tab, checks which account is signed in, and opens the Hub's Connections for you to tick calendars. No model needed.
  - **Google Calendar and Outlook calendar:** "Show calendar in Hub" keeps the tab signed in, adds that account's main calendar to your agenda, reads its events straight away, and opens the Hub's settings at that account's calendars so you can tick any others. No model needed.
  - In the Hub's settings, under Calendars, "Set up from the calendar's site" brings your Google Calendar or Outlook calendar tab to the front, or opens one, so you can start the same setup there.
- **Android app: use LumaBrowser as your phone's assistant.** The app can now be Android's digital assistant, so the assist gesture (holding the home or power button, or swiping up from a bottom corner, depending on the phone) opens a new chat and starts a voice conversation straight away.
  - Set up voice conversation on your computer once (the microphone button in the chat installs what it needs).
  - In the app's Settings, under Phone assistant, tap **Choose the assistant app** and pick LumaBrowser under "Digital assistant app". Allow the microphone the first time Android asks.
  - The conversation ends when you leave the app. It does not open over the lock screen, and there is no wake word, because Android keeps that for its own assistant.
  - This needs the new build of the Android app.
- **Basalt Runtime (add-on 1.5.1): Qwen4 35B A3B.** A new one-click model pack, Qwen4-35B-A3B (46 GB), with vision, thinking and tool calls. It needs the LumaByte build of the runtime.
  - On Linux arm64 (the integrated GPU of an RTX Spark N1X), the LumaByte build has now been run on real hardware, and it offers both the Qwen3.8 27B and the Qwen4 35B A3B packs. Qwen3.8 27B reads prompts at about 3,000 tokens a second and writes at 46 to 72; Qwen4 35B A3B reads at about 3,800 and writes at 93 to 136.
  - On that GPU, which shares the system's memory, LumaBrowser now keeps enough memory free for the rest of the system: at the full 131,072 context, Qwen4 35B A3B leaves about 22 GB available and the 27B about 26 GB.

### Changes
- **Model search: a better quant picked for you.** The model search now preselects the largest quant that fits your GPU (then one that only just fits, then one that spills into RAM; the smallest when nothing fits or your PC has not been measured yet).
- **Paste a Hugging Face address into the model search** to open that repo straight away. A link to one file selects that file.
- **Find a model's page again.** After a download from the model search, "Show in Models" opens the Models list on the new model. A model downloaded from Hugging Face has a "Hugging Face page" button on its row, and an image model installed from CivitAI has a "CivitAI page" button; both open the page in a browser tab.
- **After a CivitAI install, Image Setup opens at the new model** with its Tune dialog, so you can check its settings. Links in Browse CivitAI now open in a browser tab, where the page's own install offer is one click away.
- **Voice conversation: interrupting the assistant works.** Speaking over the assistant's reply often went unnoticed, because the pauses between syllables reset the check. It now catches an interruption within about half a second, and keeps your first words.
- **Copy buttons on websites work.** A site's "Copy" button (for example, copying a new API token in ClickUp) failed with "Write permission denied". Pages can now copy text and images to the clipboard, as in Chrome. Reading your clipboard still needs your permission.
- **Websites no longer put a number on LumaBrowser's taskbar icon.** A mail site's unread count (Proton Mail, for one) showed on the app icon, with nothing saying which tab set it or how to clear it.
- **Chrome extensions: fewer false errors in the log.** Routine mistakes by an extension (Bitwarden creating its menu items twice, for one) are reported to the extension instead of being logged as LumaBrowser errors.
- **Linux: system-wide hotkeys work with the Desktop Integration add-on installed.** With the add-on installed rather than bundled, its shortcuts and the window hint did nothing on Wayland. They now work.
- **Linux (KDE Wayland): the hotkey hint opens on the right monitor.** It opened on the leftmost monitor; it now opens on the monitor of the window you are working in.
- **Linux: a second launch says why it closes.** Starting LumaBrowser while it is already running hands over to the open window and now prints a line saying so. On Wayland that window cannot be brought to the front from outside, so the launch used to look like a crash.
- **JetBrains plugin: commit messages for changes at the end of a file.** Drafting a commit message failed with "Index out of bounds" when a change touched the end of a file (a final newline added or removed, or lines appended). It now works, and a change that only adds or removes the final newline is described as such.

## 2.3.4

### New features
- **Chrome extensions can open their own windows and tabs.** An extension that asked for a window or a tab of its own used to get nothing. With Bitwarden, a site asking for a passkey waited on a prompt that never appeared, and its links to the web vault did nothing.
  - One of the extension's own pages now opens as a small window of its own, at the size the extension asks for: Bitwarden's passkey prompt, its unlock prompt and its "pop out" view.
  - A web address the extension opens goes to a browser tab.
  - The extension can resize, focus and close the windows it opened, and close tabs.
- **Basalt Runtime (add-on 1.4.3): a newer engine, and Linux arm64.**
  - The LumaByte build is updated to `v0.6.2-luma.1`, built from Basalt's current code after 0.6.2. Measured on an RTX 3090 alone at an 8,192 context: Qwen4-35B-A3B writes at about 238 tokens per second and Qwen3.8 27B at 88 to 148.
  - Installing this build now needs Python 3.12 to 3.14 (it was 3.10 to 3.13). The upstream build still takes 3.10 to 3.13. Each build picks a Python it can use, so a PC with both an older and a newer Python serves both.
  - On Linux arm64 the LumaByte build is offered for the integrated GPU of an RTX Spark N1X. It runs the Qwen3.8 27B pack only, and without the sleep option, because that GPU shares the system's memory and a sleep would free none. It needs a CUDA 13 toolkit. This build has not been tried on an N1X yet.
  - On Linux the install uses the CUDA 13 libraries of a toolkit already on the PC before downloading them.

### Changes
- **Linux: Chrome extensions work when LumaBrowser is started from the app menu.** The AppImage's menu entry started LumaBrowser without Chromium's sandbox, and an extension then loaded but did nothing: it could not follow tabs, count logins on its badge, offer its inline menu or open its windows. The entry no longer does that.
  - A launcher made from an older build by a tool such as Gear Lever or AppImageLauncher keeps the old setting until it is made again.
  - On a system that does not allow unprivileged user namespaces, LumaBrowser still has to start without the sandbox, and extensions stay inactive there.
- **Linux: an extension's toolbar popup opens under its button.** On a Wayland desktop (KDE Plasma, GNOME) the popup opened away from the button, usually in the middle of the screen. It is now part of the browser window, so it opens under the button on every system and stays inside the window.
- **Linux: signing in with a passkey or security key no longer hangs.** Microsoft's sign-in stayed on "Your device will open a security window" after you picked "Face, fingerprint, PIN or security key", and Bitwarden's "use your device or hardware key" did nothing. Both now go through. Windows and macOS are unchanged.
- **Installed add-ons show their settings again.** In an installed copy of LumaBrowser, add-ons that share its interface kit (Hub, Timed Tasks, Page Change Detector, Site APIs, the CDP and Selenium drivers) could run without their settings tab ever appearing.
- **Hub (add-on 1.1.2): calendars from a signed-in Outlook tab.** With Outlook on the web in a persisted tab, the Hub said the tab needed attention and listed no calendars although you were signed in. It now reads the calendar through that tab's sign-in.
- **Hub: Outlook's mail and calendar tabs count as one connection.** Two tabs of one app in the same session are one sign-in and now make one row under the Hub's connections.

## 2.3.3

### New features
- **Network Sharing: your computer's chats on your phone and in other browsers.** A new switch, **Conversations (read and write)**, under Settings, Sharing, What to share. With it, the web app and the Android app show this computer's own chats and keep them in step both ways without a reload.
  - Chats you started at the computer appear on the phone. Chats started on the phone are kept on the computer and appear in its chat sidebar with their messages. Renaming, pinning, archiving and deleting on either side follow on the other.
  - A reply asked for on the phone is written on the computer. If the phone loses its connection the reply keeps going, and it is in the chat when the phone comes back.
  - The phone can continue plain chats and agent chats. Chats in other modes (Code, Game, Roleplay) can be read on the phone but continued only at the computer, because those modes use tools a phone does not get.
  - A reply that is being written at the computer, or on another device, shows on the phone once it is finished, not word by word.
  - Chats kept on the phone from before stay there and keep working; the chat list marks them "This device". Nothing is moved or deleted.
  - The switch is off by default, because it gives a device your chat history to read, continue and change. Leave it off under What to share and set it to Allow for your own user under Users. A user without it (a PIN guest, a friend with an access key) keeps its chats on its own device and never sees yours.
- **Make and edit pictures from outside LumaBrowser.** Agents and scripts can now use your image models, with the same edit logic as the chat.
  - **MCP tools:** `image_generate`, `image_edit` and `image_models`. The picture comes back in the reply with the model, size, seed and settings it was made with.
  - **REST:** `POST /api/image/generate`, `POST /api/image/edit` and `GET /api/image/models` on the API port (3000 by default), with the picture as base64.
  - A picture to edit, a mask and reference pictures can be sent as base64 or as the path of a PNG or JPEG file on this computer. A size can be given as width and height or as a shape: square, portrait, landscape, tall or wide. Up to four pictures per call.
  - Steps, guidance, sampler and scheduler given in a call beat the model's saved tune for that call. Left out, the tune applies.
  - One picture renders at a time, so a call waits for one in progress, and a render you start in the chat or in Image Setup takes over (the call says so). A caller that disconnects stops its render. Nothing is saved to disk: the caller keeps the picture.
- **Notifications have a bar at the bottom of the window.** The floating log that opened over the page is gone. A slim bar under the page has a **Notifications** button, and a new entry never opens anything: the button reads "3 new", and "1 needs attention" when an entry is a failure or has a button to press.
  - Clicking the button opens the list. Closing it (its chevron, Escape, or a click elsewhere) marks everything seen; older entries stay under "Earlier" until you press Clear.
  - A failure never disappears on a timer. The list keeps the last 50 entries.
  - A model's "Loading", "ready" and "unloaded" lines replace each other, so one model is one line.
  - With the list open, the arrow keys move over the entries and Enter presses an entry's button.
  - The bar sits under the page and never covers it. It hides in full screen.
- **The persisted-tabs bell shows when a tab is signed out (Hub add-on 1.1.1, Site APIs add-on 1.0.1).** When the Hub or a Site API finds one of your persisted tabs signed out, the bell in the tab strip turns red and rings a few times, then once every half minute. The tab is listed first, under "Signed out", with the reason on hover. Open it and sign in, and the bell goes back to normal.
- **Every conversation gets a short title.** A conversation is titled after its first answer wherever it started: Chat with agent, a terminal or IDE session, a sub-conversation, or a prompt sent from another app. These used to stay "New chat" or keep a default name.
  - An agent's conversations keep its name in front, such as "Researcher: Mortgage rate comparison".
  - The title is written by the helper model when it is on, else by the conversation's model only while it is already loaded. No model is started just for a title.
- **The chat list follows changes made anywhere.** The chat sidebar and the AI Chat side panel's history now show conversations created, renamed or deleted elsewhere (a terminal session, an agent, another window, your phone) without a reload, including the "Show N background conversations" count.
- **Android app and phone browsers: straight to your chat, and the chat list as a drawer.**
  - The app opens on the LumaBrowser mark and goes to your chat once it is ready. The sign-in card shows only when the key no longer works. In a browser, a "Connecting…" view takes its place.
  - On a phone the chat list opens over the chat from the button at the top left. It starts closed every time. Tapping outside it, opening a chat, starting a new one or pressing Back closes it.
  - The drawer and the "Connecting…" view come with this update of the computer. The opening mark and Back closing the drawer need a new build of the Android app.

### Changes
- **Deleting many conversations no longer freezes LumaBrowser.** "Delete group" in the chat sidebar removes the conversations at once and does the work in one pass. Deleting 200 conversations with pictures took about a minute, with the window frozen; it now takes under a second. Conversations that could not be deleted come back with a message saying how many.
- **Chats with many pictures stay quick.** Listing artifacts no longer reads the stored pictures. With 2.5 GB of saved pictures, the artifact list and the search palette took 14 to 17 seconds to answer and now take a fraction of a second; saving a new version of an artifact went from almost 2 seconds to about a millisecond. Sending a message in a very long chat is faster too.
- **The ad blocker no longer breaks sign-in on pages with many rules.** On Facebook, signing in kept answering "The login information you entered is incorrect", even after the login was approved on another device, because the blocker's page scripts got in each other's way. Each now runs on its own. A site you allow in the ad blocker also gets none of these scripts.
- **Sites see LumaBrowser as the Chrome it is built on.** The Chrome version LumaBrowser reports now always matches its engine (156; it reported 154 before). It also sends the detailed browser details a site asks for, in the order Chrome sends them, and answers a page's saved-password check the way Chrome with no saved passwords does. Sites that compare these, Facebook among them, no longer see a browser that does not add up.
- **Model downloads ride out a dropped connection.** A download now keeps trying for about five minutes when the connection drops. It used to give up after a few seconds with "Download interrupted", and a large download had to be started again by hand.
- **Stop cancels a picture whose model is still loading.** A picture stopped while its model loaded used to render anyway once the load ended.
- **The Vulkan image runtime starts on NVIDIA cards, on the card you chose.** It failed to start with "unknown --max-vram backend 'cuda0'". It now starts, and on a PC with several GPUs it renders on the card the image slot is assigned to, not on the first one the driver lists.
- **Linux: LumaByte's CUDA image runtime is listed on x64.** On a Linux x64 PC with an NVIDIA card, Image Setup now offers LumaByte's patched stable-diffusion.cpp build ahead of Vulkan. Its download is not published yet: until it is, Install finds no build, and a build you made yourself can be registered with Locate.
- **Model placement uses the whole page.** The Advanced tab in Setup spans the page like the LLM and Image tabs and uses the same cards, buttons and notices. A loaded model says "loaded" in words instead of a colored dot, and the test render and prompt preview sit side by side.
- **Zip files are unpacked more safely.** Chrome extensions from the Web Store, add-ons installed from a zip and runtime downloads are unpacked by a new extractor that refuses an archive trying to write outside its own folder.
- **`luma` starts the installed app first.** With no LumaBrowser running, the `luma` command line tool (and an IDE that starts it) used to launch an old portable copy it had downloaded earlier, which then asked to update on every start. It now starts the installed LumaBrowser and falls back to that copy only when none is installed.
- **Terminal sessions take larger pictures.** A picture of up to about 24 MB can be sent to a terminal session. Anything over about 3 MB used to close the connection.
- **Fewer short freezes.** Importing a large LoRA and running a placement test no longer hold up the window while they work.
- **Attached PDFs are read with an updated PDF reader.**
- **A relative `LUMA_DATA_DIR` works.** A data folder given as a relative path is resolved against the folder LumaBrowser was started from, instead of stopping the start with an error.
- **Search finds the new setting.** "Conversations (read and write)" is in the search palette.

## 2.3.2

### New features
- **LumaBrowser for Android (first build).** A phone app for your own LumaBrowser: the chat you use in the web app, the Dashboard with the Hub, and Android notifications when something on your computer needs you. It talks only to your computer: no Google services, no cloud push, no tracking.
  - On the same Wi-Fi it finds your computer by itself; elsewhere you type its address. You sign in with a user's access key or the host PIN.
  - Given a local address, it uses your computer's encrypted connection by itself and remembers its certificate. If your computer later presents a different certificate, the app refuses it and says so.
  - Notifications come per kind: web notifications from your tabs, Hub alerts and items, approvals an agent is waiting for, page watches, app notices, and "Reply ready" when a chat reply finishes while the app is in the background. Tapping one opens its page, and each kind can be switched off in the app's Settings.
  - Notifications arrive while the phone keeps its connection. Without the battery exemption the app offers, Android may hold them back while the phone sleeps.
  - This first build is not in an app store. It is built from the `mobile/android` folder of the source as a debug APK and installed by hand.
- **Network Sharing: notifications on your phone and other signed-in devices.** A new switch, **Notifications (alerts and finished replies)**, under Settings, Sharing, What to share. It sends what this computer alerts you about, and finished web chat replies, to signed-in phones and browsers. A "Reply ready" notification opens that conversation.
- **Network Sharing: your Dashboard on a phone or in another browser.** A new switch, **Dashboard and settings (read and write)**, shows this computer's Dashboard, with the Hub's inbox, tasks and People, in the Android app and at `/dashboard-ui/` of the web app.
  - From there you can change Hub settings and run, pause or delete scheduled updates. Writing or changing an update's instructions, approvals, arranging widgets and anything that opens a tab on the computer are still done at the computer.
  - A link you open there opens on the device in your hand, not as a tab on the computer.
  - On a phone the widgets are one column in your layout's order, each as tall as what it shows.
  - Both new switches are off by default, because they carry your private mail, chat and alerts, and the Dashboard can change settings on your computer. Leave them off under What to share and set them to Allow for your own user under Users, so people you share chat with do not get them.
- **Hub: the People tab (Hub add-on 1.1.0).** The Dashboard now has tabs: your widgets under Overview, and People, where the Hub keeps who is who.
  - **One person, many addresses.** A person is one record however many ways they reach you, and a name on a chat app counts once per workspace. Items stay with the address they came through, so splitting a person off loses nothing.
  - **Companies with a role.** A person can be tied to several contexts, each with a role and optional start and end days: CTO at one company, advisor at another.
  - **A context per address.** Say which context an address belongs to, and mail from it is filed there whatever mailbox it lands in. An address several people send through (a team mailbox) can be marked shared, so it never joins those people into one.
  - **Relations.** People relate to you and to each other with a label and its other side: your boss, your friend, who reports to whom.
  - **Merges you can undo.** A merge is undone exactly, and two people you said are different are never suggested again, nor joined by the Hub on its own.
  - **To sort.** People the Hub has seen but you have not placed wait there, with the pairs that may be one person and the evidence for each.
  - **A timeline.** What passed with a person or in a context, day by day, newest first: messages and mail, meetings and task comments. Narrow it to one channel, context or address, or pick a day.
  - **The assistant knows them too.** Ask the chat "who is Casey" or "what did Casey and I talk about on Tuesday", and "@dashboard" names each person's contexts with their roles.
  - Clicking a person in the Activity widget opens them in the People tab. Settings, Hub, People and Contexts keep working as before.
- **Tune each image and video model.** Every installed image model has a **Tune** button in Setup, and each media model in the chat's gear menu has a sliders button that opens the same dialog. A row left blank keeps the model's own value, shown as "Inherit (value)".
  - **Steps, Guidance, Sampler, Scheduler**, and **Flow shift** on a video model: these win over what a chat, a mode or a paired computer asks for.
  - **Width, Height, Prompt prefix, Negative prompt**: the model's defaults. A request's own value still wins.
  - **VAE tiling** and **SageAttention**: On or Off instead of Auto, applied the next time the model loads.
  - A picture made by a paired computer follows that computer's settings, so its models have no Tune button here. Values you edit for one step in the Roleplay Lab still win over a model's tune.
- **Image models are grouped by family everywhere.** Setup's installed and catalogue lists, the Image Defaults, the chat gear's media models, the Game and Roleplay setup forms (Game add-on 0.1.1, Roleplay Mode add-on 1.2.5), the Settings providers picker and a sharing user's permissions now show image and video models under the same family and line headings as language models, such as "Qwen-Image 2.1 · Turbo". A closed picker shows the model's full name, such as "Qwen-Image 2.1 Turbo · INT8".
- **Background pictures appear as each one finishes.** When the assistant queues several pictures or videos in the background, each now shows under the reply that asked for it as soon as it is done, instead of all together at the end.
  - While the rest still render, the bar above the message box ends with "1 ready"; clicking it takes you to that reply.
  - The results line at the end points back with "2 images shown earlier" instead of drawing them again.
  - The pictures are kept if you reload, switch conversation or close LumaBrowser before the rest finish, and you can already ask for a change to a finished one while the others render.
- **The AI Chat side panel shows background tasks.** A line above the input says what is running ("2 tasks running · Fox · queued"). What a task made joins the reply as a card that opens it in a tab, and the assistant's follow-up once the tasks end is written in the panel. Pictures and other artifacts a reply makes directly are cards too.
- **Coding agents in the terminal know about LumaBrowser.** A terminal you open in the browser now starts in a LumaBrowser workspace folder of its own instead of your home folder. An agent CLI started there (Claude Code, Codex, Gemini CLI, opencode, Copilot CLI or aider) is told about the tab beside the terminal and LumaBrowser's tools, and finds the `luma-browser` MCP server already set up.
  - The agent still asks you to trust the folder the first time, and tool calls are confirmed as usual. The folders are reused, so that answer and the agent's history for the folder carry over.
  - No API key is written into the folder. If you require an API key, the MCP server reports that it has none.
  - Your home folder is one `cd ~` away. Terminals opened on a folder (Code mode, a restored terminal that had moved elsewhere) and terminals the assistant opens start where they did before.

### Changes
- **Speech no longer makes a short grunt between sentences.** With Kokoro and the other built-in voices, a sentence ending in a closing quote or bracket, or a stray symbol such as a lone ";", was spoken as a short "uuf". Pieces with nothing to read are now dropped before speaking, in voice mode, read aloud, Luma On Demand, Network Sharing and desktop integration. Text without them sounds exactly as before.
- **The encrypted listener serves the web app and shows its fingerprint.** Network Sharing's encrypted listener (port 3443 by default) now serves the web app too while the web app is on. Settings, Sharing, Encrypted listener shows its port and certificate fingerprint, to compare with what a phone or a paired LumaBrowser remembered.
- **Hub: mail and direct messages follow the address they came through.** Such an item is filed by the context you gave that address, else where it arrived when the person is tied to that context, else the person's primary context. For someone tied to one context only, nothing changes.
- **The Dashboard in a narrow window is one column.** At 640 px wide or less the Dashboard is Live only and stacks its widgets in reading order; widgets are arranged in a wider window.
- **LumaBrowser's own tabs no longer reload by themselves.** The Dashboard or the LLM tab could reload five seconds after the page changed its own address in place, losing what was on screen.
- **Web chat replies stream through a proxy or tunnel.** The web app now asks a proxy in front of it not to hold a reply back until it is complete.
- **A burst of command output stays within its limit.** Output that arrived all at once and was larger than the limit was kept whole in memory; it is now cut to its last part like any other, and the complete output is still saved to its file.
- **Hub: "Tomorrow" and "Yesterday" name the right day when the clocks change.** For an hour after a 23-hour day they named the wrong day.
- **Search finds the new settings.** "Tune an image model", "Encrypted listener", "Notifications" and "Dashboard and settings" are in the search palette.

## 2.3.1

### New features
- **Game mode: pick the language model that builds your game.** The New game form has a **Language model** choice: keep the current chat model, or pick any installed local model or provider model. Every build turn of that game uses it. A model you pick later in the chat's gear menu becomes the game's model from then on.
- **Game mode: the game bar sits above the message box.** The game's controls (Play, Pop out, Export zip, Share link and New game) are now in a bar just above where you type, instead of a card docked on the right. It starts folded, and stays open or folded across conversations until you close LumaBrowser. Progress and results of export, share and reset show on the bar. It stays in place when you regenerate or edit a message.
- **Game mode: art is drawn after the reply, without holding up the build.** Every asset gets a placeholder at once, and its real picture is drawn in the background once the assistant has finished its reply, then replaces the placeholder by itself.
  - The renders show in the bar above the message box, where each one can be cancelled. Stopping a build also cancels its waiting renders.
  - On a single-GPU PC the art waits for the chat model to finish writing before it takes the card, so the reply is never slowed down.
  - If a render fails, the placeholder stays and the assistant is told which art is missing. Art still waiting when you close LumaBrowser goes back to its placeholder.
  - Placeholders now have a darker frame, so they show up even on a backdrop of the same colour, and a backdrop's placeholder is a dark, quiet colour so the sprites on it stand out.
- **Game mode: test runs check whether the game can be played.** When the assistant test-runs a game, it now also learns:
  - where a collision box does not match the art the player sees;
  - when objects have fallen or drifted far off screen;
  - how much of the screen the backdrop covers;
  - what text was on screen at each moment, and when a score, timer or lives counter never changed while the test was playing.

  The assistant is told to fix or disprove each of these before saying the game is ready, and not to describe play the test did not show.

### Changes
- **The assistant looks up names it does not know.** Asked about a person, company, product or project it has no context for, the assistant with tools on now searches for the name exactly as written before saying who or what it is. It used to guess from memory, often naming someone or something else. Well-known names are still answered directly.
- **Pictures sent from a paired LumaBrowser reach the host's model.** A picture attached in a LumaBrowser connected to another machine's models was refused by the host with "started without image input". The host now loads the model's vision support for that message, or says the model cannot see images, as it does for a picture attached on the host.
- **A message that is retried keeps its pictures.** When the first try of a message with a picture failed, the retry went out without the picture, and the model could describe an image it never saw.
- **Pairing no longer takes over your own image generation.** Pairing with another machine used to make its image servers the ones in use, even where this PC has its own image models and a default set. Your local setup now stays in use for anything it can make. The other machine's servers are still listed and can be picked by hand.
- **Images asked for a model on this PC are made on this PC.** With another machine's image server in use, an image requested from a model installed here (such as a game asset with its own model) used to be drawn by the other machine's model instead.
- **Qwen-Image 2.1 uses less video memory with SageAttention.** SageAttention made the model hold its cache at twice the size it needs. A large edit (1760x2400 with a full-size reference, on an RTX 5090) now peaks at 23.3 GB instead of 28.9 GB, in the same time and with the same picture.
- **Image models that share a card with the chat model stay warm.** An image model that has to make room for the chat model between renders now rests in system RAM again instead of stopping, so the next edit does not start from cold (the second Qwen-Image 2.1 Turbo edit of a session went from 34 to 30 seconds). The image status line now shows "CPU weight-offload on" for such a model.
- **Stop also cancels an image that has not started yet.** Stopping an image while it was still choosing where to render could let it start anyway.

## 2.3.0

### New features
- **Basalt runs on RTX 40 and RTX 30 series cards (Basalt Runtime add-on 1.4).** The LumaByte build of Basalt now takes an NVIDIA RTX 50, RTX 40 or RTX 30 series card as the only card, the main card or a second card. It is updated to Basalt 0.5.7. The upstream build still needs an RTX 50 series card.
  - Older cards are much slower at reading prompts: measured with Qwen3.8 27B, an RTX 3090 reads about 1,050 tokens per second against about 14,000 on an RTX 5090, and writes at about a third of the speed.
  - A context that does not fit is made smaller for the card: on a 24 GB RTX 3090, Qwen3.8 27B starts at 98,304 instead of 131,072.
  - To use a second card, the model's extra flags must name the cards and the mode, for example `--gpu 0,1 --gpu-mode peer`. Basalt 0.5.7 does not start with a list of cards and no mode.
- **Qwen3.8 27B split over two cards.** With `--gpu 0,1 --gpu-mode split` (or `--gpu all`) in the model's extra flags, its context is sized for all the cards together, and Setup shows every card it uses. Two RTX 3090s hold the full 262,144 context, and read prompts about half again as fast as one card.

### Changes
- **Better card detection on mixed PCs.** Basalt picks the right card, and reads its video memory correctly, on PCs with a mix of cards such as an RTX 3090 beside an RTX 4090.
- **Basalt stays awake on PCs with little RAM.** Putting a model to sleep moves it into system RAM, so on a 16 GB PC the model stays awake instead, and unloading it when idle is what frees the card.
- **Known issue:** with an RTX 50 main card and an older second card, Qwen3.8 Flash Next reads prompts 15 to 18% slower on Basalt 0.5.7 than on 0.5.6. Writing speed is unchanged.

## 2.2.9

### New features
- **Sharing users (Settings > Sharing > Users).** Give a person, or a group of people, their own access key instead of handing out the PIN.
  - **Add user** creates the user and shows their login link once, with a Copy button. Opening the link on a phone or tablet signs them straight into the web app. In another LumaBrowser, they paste the key where the host's PIN goes.
  - **Copy link** gives the link again later. The key is part of the link, so treat it like a password: anyone who has it signs in as that user. **New key** replaces the key, and the old key and link stop working at once. **Remove** deletes the user.
  - Each row shows what the user has used and when.
  - **Permissions** opens a user's own settings. Each sharing toggle can be **Inherit** (it follows your sharing settings, including later changes), **Allow** or **Block**. A user can also have their own list of chat models, image and video models, and chat tools. Leave a list on inherit and the user gets what everyone else gets.
  - Tools you switched off for your own chat are never offered to a user, whatever their list says.
- **RD Flow 64, a pixel-art image model (LLM > Image).** Retro Diffusion's small model draws 64x64 pixel art directly on the pixel grid, with every pixel taken from a palette and real transparency, so sprites need no cleanup. It uses about 1 GB of video memory and takes around 1.5 seconds per image on an RTX 3090.
  - Every picture comes back at exactly 64x64 pixels, whatever size you ask for, so its pixels are never blurred by resizing.
  - It works best with a long, plain description of the picture (120 to 200 words).
  - It needs the LumaByte image runtime `luma-b7` or newer (Setup > Image > Image runtimes).
  - Its licence allows personal, non-commercial use of the model only. The pictures you make are yours, including for commercial use, but may not be used to train AI models.
- **Game mode: a colour palette for the whole game.** The New game form has a **Colour palette** choice: let the image model pick, one of the presets (PICO-8, Game Boy, Sweetie 16, Endesga 32), or your own colours. Your own colours can be typed as hex codes or pasted from a Lospec `.hex` or paint.net palette file. All of the game's pixel art is then drawn in those colours, or snapped to them, so its sprites and backdrops match.
- **Game mode draws pixel-art sprites with RD Flow 64.** When RD Flow 64 is installed it is the default sprite model for new games. It is used for pixel-art sprites that are roughly square and 64x64 or smaller, or 128, 192 or 256 pixels, which are enlarged by whole pixels. It draws them in the game's palette with their own transparency. Other assets go to the next sprite or backdrop model.

### Changes
- **Web app chats work as they do in the LLM tab.** A chat in the sharing web app used to get a plainer version of the assistant, so the same request read worse than on the host. It now gets the same instructions, the full conversation history and the model's context window. It also gets:
  - plans, shown in the chat's plan panel;
  - "Suggest replies" and the spoken style in voice mode;
  - the chat's own image, edit and video model picks.

  Tools you switch off in a web chat stay off for that chat.
- **Shared models think as they do on the host.** A shared model uses the thinking setting from its own Tune settings, as your chat does, before the general Setup settings. Agent turns from a paired device get the same default thinking level as agent turns on the host.
- **Web app voice finds its speech-to-text model.** Speech-to-text in the web app showed no engine and no model even when one was installed on the host.
- **An image that runs out of video memory is made again.** When a render fails because the model needed more video memory than the card had, LumaBrowser remembers how much the model needs and tries once more on a card with room for it, or after the chat model steps aside. You only see an error if the second try fails too. This fixes Qwen-Image 2.1 edits that failed with "failed during weight preparation" when they were placed beside another model.
- **Image models go where they fit whole.** An image model now goes on a card that holds the whole model. If no card does, it is split across cards. If that does not work either, the chat model gives up its card. Loading part of the model from system RAM, which is much slower, is the last resort. Before, any card with 8 GB free could take an image model, which then failed or ran slowly.
- **Image models can make room on a Basalt model's card.** LumaBrowser did not keep track of which card a Basalt model was using, so an image model never asked it to step aside and crowded the same card.
- **Basalt no longer keeps running after you quit.** Closing LumaBrowser could leave Basalt's server running with the model still in video memory. It is now always stopped. Any Basalt server an earlier session left behind is stopped before the next one starts. Leftover servers had caused a model to show "ready" and then "failed to load", or requests to go to the old server.

## 2.2.8

### New features
- **Android devices in a tab (new add-on, Android 1.0.0).** Run an Android emulator from your own Android SDK in a browser tab and use its apps next to your pages.
  - It needs the Android SDK on your computer (Android Studio installs it) with the emulator and a system image. **Settings > Android** lists your devices and can make a new one.
  - **Open** shows a device in a tab: click and drag to touch, type on your keyboard and scroll with the wheel. The device's screen takes the size of the tab.
  - A device tab is an ordinary tab, so you can keep it. A kept tab keeps its device running, and after a restart the device is back in a few seconds from its saved state.
  - Notifications the device raises go to the Hub.
  - The assistant and MCP clients can see and drive a device with the `android_*` tools: list, start, read the screen, take a screenshot, tap, type, swipe, open an app and read notifications. A chat asks before each action that changes something, **Let AI use Android devices** switches the tools off, and they are never offered to people you share your models with.
- **Faster weights for image models (LLM > Image).** An installed Anima model has a **Build faster weights** button in its details. It writes an INT8 copy of the model's weights beside the original, and on an NVIDIA card with a CUDA build of the image runtime that copy is used from then on.
  - Measured on Anima: 5.6 steps per second against 3.4 on an RTX 5090, and 2.4 against 1.25 on an RTX 3090. The pictures were judged equal to those of the original weights.
  - The build shows its progress and can be stopped. **Remove** deletes the copy and the model goes back to its original weights.
  - Vulkan and CPU builds keep using the original weights.
  - When a model file is updated, its faster weights are removed, because they were built from the old file. Build them again for the new one.
- **Hub: Teams and Discord.** Discord messages are grouped by channel, group or direct message with their sender, where every message used to be an item of its own with no sender. Teams and Discord conversations can be found and opened from the Hub as Slack ones are.
- **Hub: Open takes you to the mail.** Open on a mail item (Proton, Gmail) finds the mail in its mailbox and opens it in a new tab. It used to bring the mailbox forward wherever it stood. Opening a mail marks it as read.
- **Hub: Context button.** The asks on a summary card and the items in Focus have a **Context** button that shows what is behind them, read from the conversation or the mail itself.
- **Hub: Let the model ask for more from the source (Hub settings, off by default).** When a summary card's model cannot judge an item from its notifications, it can ask the Hub to open the conversation or the mail in the signed-in session it came from and read it, up to three items per card, in a hidden tab. Opening a mail this way marks it as read, which is why it is off by default.
- **Hub: assistants can open an item.** A new `hub_open_thread` tool opens an item for you as the Open button does.
- **Chat: background conversations stay out of the sidebar.** Conversations not started in the chat tab, such as terminal and IDE Code sessions and the fit test's chat, are no longer mixed into your chat list. A **Show N background conversations** toggle under the list shows them, and the choice is remembered. The command palette always finds them, and exporting your conversations includes them.

### Changes
- **More extensions are add-ons you download.** Hub, Timed Tasks, Page Monitors, Site APIs, Tool Forge, Desktop Integration, LoRA Trainer, Game, Luma Live, Ntfy Notifications and the CDP and Selenium drivers no longer come inside the app; they are in the catalogue in **Settings > Extensions**.
  - Updating keeps them: on the first start after the update, LumaBrowser downloads and installs the ones your previous version had, with their settings and data as they were. One you had switched off stays off. If the download cannot finish, for example while you are offline, it is tried again at the next start.
  - The first-run wizard can still switch them on: its presets and its Custom features list include add-ons not installed yet, marked "Downloads when you finish", and Finish downloads and installs them. If one cannot be added, setup still completes and tells you which one to add later from Settings > Extensions.
- **Basalt Runtime (add-on 1.3.1): the chat model sleeps instead of stopping when an image model needs the card.** Where the chat model and an image model share a card, the Basalt model now hands its video memory over and comes back in about 2 seconds, instead of a full reload. Image models that share a card are kept loaded in system RAM between renders, so they also give the card back without stopping. A model that cannot sleep is stopped as before.
- **Basalt models work with the local API and add-on slots.** Requests through the localhost API (OpenAI and Anthropic routes) and add-ons that use the local model failed with "The model ... does not exist" on Basalt.
- **Hub summaries read the conversation, not only its newest line.** A card now sees the earlier messages of an item, so a "thanks!" after a reported problem is understood as the problem being fixed, not as "a cheerful message". Summaries say what a message is about rather than how it sounds.
- **Hub: a dismissed item that comes back is told apart.** When new activity brings back an item you dismissed, its card speaks only of what is new, and what you had already seen is kept only to explain it.
- **Hub reads work while LumaBrowser sits in the tray.** Pages read in the background, such as a Slack conversation the Hub reads, used to have no size while the window was minimised or in the tray, and came back with a single message. Teams did not load at all in a kept tab until it was shown, and Slack listed no conversations.
- **Screenshots of tabs that are not on screen.** A screenshot of a tab whose window is minimised or in the tray, or that sits behind the tab on screen, used to come back empty or with the bottom of the page blank. A page that has not painted anything yet now gives a clear error instead of a broken image.
- **Key presses sent by the assistant carry the right key code** for letters, digits and punctuation, so pages that listen for the physical key respond to them.
- **New chat modes appear without a reload.** "Chat with agent", which appears with your first custom agent, and the modes of an add-on installed while LumaBrowser runs, show in the chat page at once.
- **Model downloads are faster.** Downloads from Hugging Face use more connections at a time. On a gigabit line a large file went from about 19 MB/s to about 65 MB/s.

## 2.2.7

### New features
- **Frameworks: the model decides what runs it (LLM > Setup).** The "Inference runtimes" card is now "Frameworks". A framework is one engine, such as llama.cpp, ik_llama.cpp, Basalt, NInfer or MLX, and its builds (CUDA, Vulkan, CPU and so on) are listed under it. The Runtime picker in Chat defaults is gone: every model runs on a framework that loads its format.
  - Pick any installed model as the default and it starts on the right framework. A model that the selected runtime could not load used to be refused, and the Model list showed only the models of that runtime.
  - Each installed framework has one line with its name, the formats it loads and its active build. With two or more builds installed, you choose the active one there. The framework that runs the default model is marked "In use".
  - Where two installed frameworks load the same format, as llama.cpp and ik_llama.cpp both load GGUF, "GGUF models run on" sets which one is the default. A "Framework" picker in a model's details pins that one model to either.
  - Each framework keeps its own launch options in its Options fold: KV cache precision, Concurrent predictions, Tensor split, MoE GPU cache, Context retention, Peer GPUs, RAM pin and OpenVINO device. They moved there from More settings in Chat defaults. A framework shows only the options its active build uses, and a setting made for one framework no longer changes how another starts.
  - The Builds fold of a framework lists all its builds, to install, update or remove. Frameworks with nothing installed are in the Catalogue fold.
  - Chat defaults shows what the default model runs on under the Model row, for example "Runs on llama.cpp (LumaByte)". When no installed framework can run the model, it says which one to install.
  - Installed models are listed under the framework that runs them. Models whose framework is not installed come with one Install button. Models that nothing on this computer can load, and companion files such as a projector, are listed apart.
  - Your settings carry over. The runtime you had selected stays the active build, and your launch options apply as before until you change them for a framework.
- **Model search finds a framework's own kind of model.** The search has a format picker when an installed framework has a format of its own. With a Basalt build installed, choose Basalt to search Hugging Face for `.basalt` packs and download one.
  - A download is checked against the size and the checksum of its listing.
  - Packs are listed smallest first. They have no "fits this PC" estimate, because a pack does not carry the facts the estimate needs.
  - On a Mac, MLX is in the same picker. It used to be a checkbox.
- **Basalt Runtime (add-on 1.3.0):**
  - Its two builds are one framework, "Basalt", with its own Concurrent predictions and KV cache precision.
  - **Sleep when idle** (LumaByte build): after 1, 5 or 15 minutes without a request the model goes to sleep. Its GPU memory moves to system RAM and the VRAM is given back to other apps. The next request wakes it in about a second. On Windows only the Qwen3.8 27B pack can sleep.
  - **Keep sleep memory** (LumaByte build) holds that RAM while the model is awake too, so later sleeps are faster.
  - Both options show how much RAM a sleep would hold against the RAM that is free, with a warning when it does not fit. The figure appears once the model has loaded.
  - Basalt packs can be found in the model search, beside the five that install in one click.

### Changes
- **One rule says which build runs a model.** The launch, the fit test, the context estimate in the model picker and Setup all use it, so they agree. The fit test could measure a model on another build than the one it would start on.
- **The other local helpers follow the active llama.cpp build.** The helper model, the tool router, the vision helper and GPU sharing over the network use the build that is active for llama.cpp. They used to read the old runtime setting.
- **The status line in Setup says "Framework".** When the default model runs on a framework that is not installed, it names that framework. Before, it only reported on the runtimes that were installed.
- **Messages and the settings search point to the new places.** Advice after a failed start names the Frameworks card and the options of a framework, and searching for a setting such as KV cache precision opens it there.

## 2.2.6

### New features
- **Basalt Runtime (add-on 1.1.0): a faster engine for NVIDIA RTX 50 series cards.** The add-on adds Basalt as a runtime in LLM > Setup, with five models made for it that install in one click. Basalt runs on Windows and Linux.
  - On one RTX 5090 with Qwen3.8 27B it wrote replies about 1.7 times as fast as llama.cpp and read prompts about 4 times as fast. The two ran different files of the model: NVFP4 on Basalt, Q6_K on llama.cpp.
  - There are two builds, and both load the same models. "Basalt upstream (RTX 50 only)" is the engine's unmodified release. "Basalt LumaByte (RTX 50 + RTX 30/40 second card)" can also put part of Qwen3.8 Flash Next on a second card of the RTX 50, 40 or 30 series. A model set up with one build runs on the other.
  - The models are Qwen3.8 27B (21 GB), Inkling 2 Mini (20 GB), Qwen3.8 Flash Next (132 GB), Hy4-flash (159 GB) and DeepSeek V4.1 Flash (260 GB). The three large ones keep most of the model in system RAM, so they need a lot of it. All five can read images.
  - The main card must be an RTX 50 series card with a driver of the R580 branch or newer, and the install needs Python 3.10 to 3.13 on the computer. A computer without them is told so before anything is downloaded.
  - Basalt loads only its own `.basalt` model files, not GGUF files.
  - A second card is used only when the model's extra flags name the cards, for example `--gpu 0,1`. The VRAM figures in Setup do not count a second card chosen this way.
  - The engine's makers have not measured its output quality on Windows.
- **Chat: a slow tool call no longer holds up the reply.** A tool call that is still running after 8 seconds is moved to the background, and the assistant goes on with the rest of your request. The reply used to sit silent until the call returned.
  - This covers a long terminal command and the tools of add-ons and MCP servers. Picture, video and music renders, the browser tools and the desktop tools are not moved.
  - The call shows in the background tasks strip above the message box, with Cancel, like a task the assistant started itself. Its time counts from when the call began.
  - It works where background tasks do: in plain chat.

### Changes
- **Background tasks in chat:**
  - A task that finishes while the assistant is still working is given to it at once and used in the same reply. Its result used to arrive only when the reply and every other task from it had ended. A task that made a picture, a video or music, and a task you stopped, are still reported after the reply.
  - After it starts a task, the assistant goes on with whatever else you asked that does not need the result. It used to end its reply there. A queued render still starts only when the reply has ended.
  - The assistant is told plainly that a queued picture, video or song has not been made yet, so that it does not describe one before it exists.
- **Chat: the first use of a tool takes one step less.** A call to a tool whose instructions were not loaded yet used to be sent back with the instructions, and the assistant had to make it again. The call now runs at once and the instructions come with its result. Picture, video and music renders still get their instructions first, because a render made the wrong way costs minutes.
- **Terminal: a command wrapped in a second PowerShell is sent back once.** When the assistant sends `powershell -Command "..."` to a terminal that is already PowerShell, the outer shell can break the variables and quotes inside before the inner one reads them. Such a command is not typed; the assistant is told to send the command by itself. If it sends the same line again, it is typed as it is.
- **Recommended models are up to date (LLM > Setup).**
  - Qwen 3.8 27B is the pick for any computer with 24 GB of video memory or more. It replaces Qwen 3.6 27B and Gemma 4 31B.
  - Qwen 3.5 4B and Qwen 3.5 9B are the picks for smaller computers. They replace Gemma 4 E2B and Gemma 4 E4B.
  - Models are offered by how capable they are, then by size. Qwen 3.8 27B is now offered ahead of the larger Qwen 3.6 35B A3B, which scores lower. The 35B stays as the fast pick for computers with a lot of system RAM.
  - Gemma 4 26B A4B is listed with its full context of 262,144 tokens. It was listed with 131,072.
  - Models you have already downloaded stay installed and keep working.
  - A file whose name only starts with the name of a recommended model, such as a fine-tune or a draft model, is shown under its own name.

## 2.2.5

### New features
- **Inkling 2 models are supported.** LumaBrowser recognises Thinking Machines' Inkling 2 Mini and Inkling 2 Small, uses the sampler settings their makers recommend and lets them call tools natively.
  - They need a llama.cpp runtime of build 12600 or newer. The "llama.cpp (LumaByte)" runtime does not load them yet.
  - The VRAM estimate counts what is particular to these models: a group of layers that runs several times for every token, and working memory that grows with the context.
  - At a large context the prompt batch is made smaller, so the model stays whole on one card. That is far faster than a split over two cards. Prompts are read slightly slower and replies are not affected. The launch notes say when this was done.
  - The full-size window cache is left off for these models. It brought no prompt reuse, read prompts less than half as fast and held more VRAM. The launch notes say so.
  - Only Inkling 2 Mini has been tested so far.

### Changes
- **VRAM estimates are closer to what a model really uses (LLM > Setup).**
  - The estimate counts the working memory that grows with the context size, on every card of a split, and leaves out the part of a model that stays in system RAM. The small Gemma 4 models were estimated far too high: Gemma 4 E4B at 8.3 GiB for a load of 4.7 GiB.
  - A draft model is counted with the memory it needs to run, not only the size of its file. In a split, all of it is counted on the card that holds it.
  - A split over two cards fills the faster card a little further, now that each card's use is known more exactly.
  - For a mixture-of-experts model with part of its experts in RAM, the estimate includes the room that is kept free for reading prompts. The model is placed as before; the number shown was too low.
- **A fit test result is used only for a launch like the one it measured.**
  - A stored result is set aside when the runtime build, the window cache, the draft model or the expert offload is not what it was measured with. The estimate is used and the launch notes say so. A result used to be trusted whatever was launched, which could split a model over two cards when it fits on one.
  - Results stored before this update are set aside in the same way until you run the fit test again. The fit table still shows their numbers.
- **Chat: loading tools in the middle of a conversation no longer makes the model read the whole conversation again.** This applies to models that call tools natively.
  - Loading a tool group changed the list of tools sent to the model, and with it the start of the prompt, so the whole prompt was read again each time. In a long conversation that could take close to a minute per group.
  - The list now stays the same for the whole conversation. A tool loaded later is run through one fixed function, `call_tool`, and its card shows the real tool as before.
- **A model that is newer than the runtime is reported as such.** Starting one used to say the model file may be damaged and to download it again. The message now says the runtime is older than the model, and to update the runtime or pick a newer one.
- **The model lists in Setup and Image Setup no longer flicker during a download.** Every progress update redrew the list, so the row under the pointer lost its highlight and a control in that row lost the keyboard focus. Only the values that changed are written now.
- **Personal Hub:**
  - The assistant knows more about the people in your activity: the context a contact belongs to (a company, for example), and how often and through which apps they have written. People with nothing recorded about them are listed too, and the assistant reads their messages before it says who someone is. It used to guess from a single message.
  - The assistant sees who a task from a task tracker is assigned to. The names were unreadable to it.
  - `hub_list_contacts` gives the context of each contact by name.
- **`luma` command (Windows):** LumaBrowser started with the `luma` command from a program that runs in a Windows compatibility mode no longer takes over that mode. Its window had square corners when it did.

## 2.2.4

### New features
- **Plans in chat.** When a request takes several steps, the assistant writes a plan first and works through it.
  - The plan sits above the message box with a progress bar and the state of each step. It can be folded to one line or cleared, and it goes away when the last step is done.
  - Each step also shows in the thread as a card ("Step 2 of 4: …"), so you can see where each part of the work began.
  - The plan is kept with the conversation, so it is still there after a restart.
  - If the assistant answers while steps are still open, it finishes the plan first and then gives its full answer.
  - A plain question or a single lookup is not planned. Plans work in chat and in Code mode.
- **Send messages while the assistant is still working.** Press Enter while a reply is being written and your message is queued. It used to be ignored.
  - Queued messages wait in a strip above the message box, each with Edit and Remove.
  - They are sent one at a time, in order, each when the reply before it has finished.
  - If you stop a reply, or one fails, the queue waits until you press "Send next".
  - The queue belongs to its conversation and is cleared when the app is closed.
- **Background tasks in chat.** The assistant can start a long job in the background, end its reply, and report back when the job is done.
  - A strip above the message box shows how many tasks are running and lists them, each with Cancel.
  - When the tasks finish, the assistant writes its report without being asked, joined to the reply that started them. If you kept chatting in the meantime, the report waits for the current reply and follows as a message of its own.
  - Pictures, videos and music started this way are made one after another.
  - A long terminal command is followed until it finishes, past the 10 minutes a command in a reply may take. This needs "Let AI use the terminal" to be on.
  - Background tasks work in plain chat, and they end when the app is closed.
- **LoRA Trainer (experimental): train a LoRA from your own pictures.** Give the assistant pictures of a character, an object or a style and ask it for a LoRA. It captions the pictures, trains the LoRA for one of your installed image models and adds it to your LoRA library.
  - Pictures can be chat attachments, a folder or file paths.
  - Image models that can be trained carry a "LoRA trainable" badge in Image Setup: SDXL and SD 1.5 models (Pony-style models included), Anima, Z-Image, FLUX.2 klein 4B, Chroma, MOSS-Image, Qwen-Image 2.1 and MiniMax-H3-Image.
  - While it trains, a strip above the message box shows the step count and the time left, with Cancel. The result is posted in the conversation when it is done, with the LoRA's trigger word.
  - Ask the assistant to apply the LoRA and it is attached to an image model of the same family.
  - **Your pictures stay on your computer.** Captions are written by a model running on this computer only, never by a cloud provider or a paired PC. The trainer sends no usage data, and its working files are deleted when the job ends.
  - It needs Windows or Linux and an NVIDIA GPU. The first run downloads the trainer (several GB) and, for most models, the training weights of the model.
- **LoRAs from CivitAI, and several LoRAs on one model (Image Setup).**
  - "Browse CivitAI" now offers "Add to library" for LoRAs. The download is checked against the size and the checksum of its listing.
  - Each LoRA is filed under the model family it was made for, so a model's LoRA picker lists the ones that fit it first. A LoRA from another family can still be attached and shows a warning.
  - A model's "LoRAs / speed" dialog is now a list: add as many as you want, each with its own weight. "Browse CivitAI" in that dialog opens on LoRAs that fit the model.
  - DoRA files, and LoRAs for model families LumaBrowser does not run, are refused.
- **Each chat can have its own image, image editor and video model.** The gear in the message box has a "Media models" section. A pick applies to that conversation only and is kept with it; "Default" follows Image Setup again.
  - **Roleplay (add-on 1.2.4):** the gear has the Image and Image editor rows too, and a Story section with Scene, Gallery, Create image, Clear story state and Edit everything. These used to be buttons under the message box.
  - A picture made with Create image shows under its reply as soon as it is done. It used to show only after the conversation was reopened.
- **Model pickers list every local model you have installed.** They used to list only the model that was loaded, so a feature could not be set to a different local model.
  - This covers the pickers in AI Chat, the Hub, agents, the chat side panel, the local provider card (Settings > AI & Providers) and the image, editor and video defaults.
  - A feature set to another local model than the loaded one loads its own model when it runs.
  - Two files of the same model are told apart by their file name.
- **A notice at startup when a chosen model is gone.** If the default chat model, the helper model, an image, editor, video or music default, a feature's model or an agent's model is no longer installed, a notification says so. Its "Choose a model" button opens the setting and highlights it.
  - The picker shows the missing choice as "Unavailable", so you can pick another model or go back to the default.
  - An agent whose model is gone runs on the app's default model until you choose another.
- **Agents can keep clicking until a page changes (`browser_click_until`).** One call clicks a link or button again and again until text or an element you name appears, or the address changes. It is meant for a step that only goes through some of the time, such as a queue or an item that keeps selling out.
  - The target is found by its visible label before every click, and a stop condition that is already true is refused.
  - If the page gets stuck and the target disappears, the page is loaded again. The loop ends on its own after 5 minutes unless you set another limit.
  - With `alert` on, LumaBrowser shows the tab, raises its window and posts a desktop notification when the loop ends.
- **Personal Hub: activity is filed by person, conversation and subject (Hub settings > Contexts).**
  - A contact can belong to a context ("Belongs to", under People > About). Their mail and direct messages are filed there, whichever app or mailbox they arrive in.
  - A context can name a conversation, for example a Slack channel. That channel is filed there even when the rest of its workspace belongs to another context.
  - A context can claim mail by its subject: list words under "Subject has".
  - Proton Mail notifications are read with their real sender and subject. They were all filed under one contact named "New email received". Duplicate contacts are merged once when you update, and what you recorded about them is kept.
  - Read and Open on a Slack item go to the channel the item came from, in the session it came from.
  - A summary takes your coming meetings into account, so a card asking for a meeting is rewritten once the meeting is booked.

### Changes
- **GPU headroom and model placement (LLM > Setup):**
  - A model that fits on one card only by using part of your GPU headroom may take up to half of it. It used to be spread over a second, slower card or moved partly to the CPU, which cost far more speed than the headroom was worth. The launch notes say when this happened.
  - When a model has to be split over cards of different speeds, the faster card keeps the last layers and the draft model. The split is faster and leaves the headroom you asked for.
  - The fit table in Setup plans with the free VRAM of the moment, your headroom and the cards a start would use, so it agrees with what Start does.
  - **A "Low VRAM warning" switch** (Chat defaults > More settings). The warning could only be dismissed per card and came back. Unloading on VRAM pressure keeps working with the warning off.
  - The launch notes no longer claim context retention for models that cannot use it (Qwen 3.5 and newer, DeepSeek V4 and a few others, and any model while its vision part is loaded). They say it is off and why.
  - With a RAM pin on, a large mixture-of-experts model loads at full speed when there is room in RAM. When there is not, the model is left unpinned and the RAM pin line says why.
- **The chat's instructions to the model were reworked.**
  - A chat with Tools off now knows today's date and follows your custom system prompt. It had neither.
  - With Tools on, the assistant answers a general question directly, and still uses a tool when you ask for one by name.
  - Models that call tools natively are no longer also told the text format for tool calls.
  - **Gemma 4** uses native tool calls and the sampler settings its makers recommend. It used to write some tool calls as plain text.
  - Charts in replies are drawn more reliably with smaller models.
- **A page the assistant opens in a new tab loads on the first try.** The tab could crash on its first navigation, and the assistant had to open the page a second time.
- **Notices in Settings:**
  - A failure is tinted, stays until you dismiss it, and can carry a button that takes you to the setting to fix.
  - The result of installing or updating an add-on shows on the add-on's own card. A failed install shows the reason and leaves the button for another try.
  - A failed JetBrains, VS Code or Windhawk install was shown as a success. It now shows as a failure.
  - A message raised while Settings is closed goes to the notification log. It used to be lost.
  - Rotating the desktop token waits for your answer. The token used to change before you had confirmed.
  - "Running" looks the same everywhere it is shown.
- **Personal Hub:**
  - Summaries and contact suggestions give the model more time to think, so they finish on slower models. A "Summarise now" that fails shows the error.
  - The Hub's tools answered with nothing when called by an agent connected over MCP. They return their results again.
- **The model compatibility test moved to an add-on, Model Testing.** Once it is installed, Setup has a "Model testing" tab under Developer: pick any downloaded model, pick the tests, and download the transcript of the last run. Your default model is put back after a run. Earlier results are kept. The starter card in chat and the entry in the search palette are gone from the app itself.
- **Code mode:** the "Editing" panel sits just above the bottom bar and no longer covers the plan or the message box.
- An add-on's settings page opened from a link or from the search palette stays open. It could close again a moment later.
- A paired PC's model picked in the AI Chat or Test Harness model picker is saved correctly.
- "Load more" in the model search dialogs is hidden when there are no more results.

## 2.2.3

### New features
- **A Downloads page (Ctrl+J).** Every download now has a page of its own. Open it with Ctrl+J, with Downloads in the main menu, or with "Show all downloads" at the bottom of the toolbar's downloads list.
  - Downloads are grouped by day, newest first, and the search box finds one by its name or its address.
  - Click a file's name to open it. Each row can also copy the download link, show the file in its folder, or be removed from the list, and a download in progress has a Cancel button.
  - "Clear all" removes the finished downloads from the list. The files stay on disk.
  - The toolbar's downloads list now shows the six most recent downloads, plus any that are still running.
  - The assistant's page tools cannot read or click this page, because its buttons open files on your computer.
- **Dictate into any app (Ctrl+Alt+Shift+D).** Press the shortcut in any program, speak, and press it again: what you said is typed where the cursor is. It works in LumaBrowser too.
  - It uses the speech recognition model on your computer, so nothing you say leaves it. Speech recognition has to be set up first: click the microphone in the chat once to install it.
  - A "Listening" notice shows while it records, with Done and Cancel.
  - If the text cannot be typed into the app, it is put on the clipboard.
  - Once speech recognition is set up, you can change the shortcut under Settings > General > Dictation.
- **Chrome extensions: toolbar badges, and password managers follow the tab you are on.**
  - The badge an extension sets now shows on its toolbar button, for example a password manager's count of logins for the page.
  - Extensions are told which tab is in front and when tabs open, load, switch and close, so a password manager offers the logins for the page you are on, also while its popup or the address bar has the keyboard.
  - An extension's popup and options page can use these too, along with right-click menu items and navigation events. They used to work from its background worker only.
- **AI agents can read and act on pages more precisely.** These apply to the browser tools in chat, over MCP and in the local API.
  - **Read one part of a page.** `browser_get_source`, `browser_observe_page` and `browser_screenshot` take a `selector`: read only the article, list only the controls of one form, or capture a single element at full size so small text stays readable.
  - `browser_get_source` offers `markdown` over MCP as well (headings, lists, tables and links kept), and `text` returns the visible text with the page's title.
  - `browser_extract_data` and `browser_collect_list` can read an attribute: end a field's selector with `@attribute`, as in `a.title@href` or `img@src`. A form field with no text reads as what it holds.
  - `browser_type` can type into a rich-text editor that lives in an iframe. `browser_observe_page` lists such an editor as `input:richtext`.
  - `luma docs tools` has a new "Working with pages" section on choosing a tab, reading and acting.

### Changes
- **The local API is closed to web pages and proxies that have no API key (Settings > API & MCP).**
  - Without an API key, the local API answers programs on this computer, devices your network setting allows, and LumaBrowser's own pages. A web page on any other site, or on another port of this computer, now needs a key.
  - A request that arrives through a reverse proxy or a tunnel needs a key too, unless network access is set to any address.
  - LumaBrowser's own pages no longer sign in with your first API key, so a web page open in a tab cannot borrow it. "Require an API key" now also works before you have created a key.
  - **If your API was open to any address with no API key, it now answers your local network only.** This is done once, when you update, and a notice tells you. Devices on your network keep working. To let others in, require an API key.
  - When a key is required, the MCP entry LumaBrowser writes for editors and agents carries it. An editor you connected before turning the requirement on has to be connected again (Settings > Editors & agents). An MCP client with a missing or wrong key now gets a message that says so, where it used to get an empty tool list.
- **WebDriver and CDP need an API key when they listen on the network.** Bound to 127.0.0.1 they work as before. On any other address they do not start until you have created an API key, and every client has to send it: Selenium as `http://luma:<key>@host:port`, CDP clients as an `Authorization: Bearer <key>` header or `?token=<key>` on the URL. Each server's settings tab says why it could not start.
- **Network Sharing:**
  - A new pairing PIN has to be 6 to 8 digits. A PIN you have already set keeps working.
  - Wrong PINs lock an address out for longer each time, up to an hour, and many wrong PINs in a short time pause pairing for everyone for a while.
  - A paired device's chats get the built-in tools: browsing, artifacts, images, video, music, web search and your knowledge base. The password manager, webhooks, extension tools and connected MCP servers are shared only once you tick them under Settings > Sharing, and a tool you switched off for your own chats is never shared.
  - An agent working for a paired device cannot open this computer's files, LumaBrowser's internal pages, or anything on this computer's own addresses. The web and other machines on your network still work.
- **The music server no longer listens on the network.** It accepts connections from this computer only. Under WSL it still listens inside the WSL machine, where Windows has to reach it.
- **Typing after a new tab, Ctrl+L, Alt+D or F6 goes to the address bar.** The cursor moved to the address bar, but the keys could keep going to the page. What you have typed, and the open suggestions, also stay when the new tab's first page finishes loading.
- **Background tabs opened by AI agents behave like real tabs.**
  - A silent tab had no size, so its page saw an empty window: nothing counted as in view and scrolling did nothing. It now has a normal-sized viewport.
  - A tab opened by a link in a silent tab is silent too. It used to appear in your tab strip and come to the front.
  - `browser_get_tabs` lists the tabs in your tab strip. `includeSilent` adds the agents' silent tabs, and the new `includeHidden` adds the tabs you keep running in the background, which `includeSilent` used to add as well.
  - The result of an action says whether a tab it opened is silent or visible to you, and tab lists no longer carry inline icon data.
- **The persisted tabs menu** shows each tab's icon and site under its title, grouped as "In the background" and "Open tabs".
- **The Luma Live tile keeps clear of the page's edge.** A tile parked in the corner of a large window sat flush against the edge once the window got smaller.
- **Tab Share:** the Share tab dialog shows the tab's title and its address on separate lines.

## 2.2.2

### New features
- **A terminal in the browser.** LumaBrowser now has a real terminal built in: PowerShell, Command Prompt, Git Bash and WSL on Windows, your login shell on macOS and Linux.
  - **As a tab:** press Ctrl+Shift+backtick, or choose "New terminal" in the main menu or the search palette. It sits in the tab strip like any page, shows the shell and the folder in its title, and reopens in the same folder when your tabs are restored.
  - **As a panel under the page:** press Ctrl+backtick or use the new toolbar button. The panel belongs to the tab it was opened under: it steps aside when you switch tabs and is still running when you come back. "Open in tab" moves it to a tab of its own without stopping anything in it.
  - **The shell keeps its usual keys.** Ctrl+R, Ctrl+W, Ctrl+L and the rest go to the shell. For the browser shortcuts on those keys, add Shift while you are in a terminal: Ctrl+Shift+T opens a tab, Ctrl+Shift+W closes one, Ctrl+Shift+L goes to the address bar, Ctrl+Shift+F finds and Ctrl+Shift+N opens a private window. Switching tabs, zoom and full screen work as usual.
  - **Command-line apps in one click:** Claude Code, Codex CLI, Gemini CLI, opencode, GitHub Copilot CLI, Aider and the Luma agent are offered as terminals when they are installed, and extensions can add their own.
  - **`luma` works on the page above it.** Started in a panel, the `luma` command takes the tab above the terminal as its working tab: "go to reddit.com" navigates that page.
  - **Default terminal** (Settings > Editors & agents > Terminal) picks the shell that new terminals start with.
- **The assistant can use the terminal, if you allow it (Settings > Editors & agents > Terminal > Let AI use the terminal).** Off by default. When it is on, the assistant, and AI tools connected through MCP or the local API (the `terminal_*` tools), can open a terminal, run commands, answer prompts and drive full-screen programs. The session stays open between steps and keeps its folder, variables and running programs.
  - **You can watch and take over.** Every terminal the assistant opens gets its own tab. You can type in it at any time, and **Take over** stops the assistant typing until you press **Hand back**.
  - **It asks first.** The assistant asks before it types. A command that only reads does not need a second question, a command that could delete or change things always asks, and forbidden commands are refused.
  - **It stays on your computer.** The terminal is never offered to people you share your models with.
- **Tab Share (add-on 1.1.0): Fit to my window.** A visitor with an interact link can press "Fit to my window" to size the shared tab to their own window, so a site opened from a phone lays out for the phone. Before, the visitor saw a scaled-down picture of your window.
  - Nothing is resized until a visitor presses the button, because it changes the tab for everyone watching. One visitor holds the size at a time (the last to press it). The tab goes back to its own size when they press the button again, leave, or you stop sharing.
  - Only the page is resized, never your LumaBrowser window, and the page does not grow past your own tab area.
  - **For a window tab (Windows), the app's window is resized to fit the visitor's screen** and put back the way it was afterwards.
  - The New Tab page and terminal tabs cannot be shared.
- **Personal Hub: tell it who people are (Hub settings > People > About).** Mark a contact as a person or as a general contact (a business or an organisation). For a person you can add how they relate to you and a birth date, with or without the year; for a general contact, what it is and a website. Both take further details such as a phone number or an address, and notes for the assistant.
  - **"Suggest from conversations"** has the Hub's model read what a contact has sent you and propose details, each shown with the message it comes from. Nothing is kept until you accept it, and a suggestion you dismiss is not made again.
  - **The assistant and the activity summaries use it.** They know who the people in your activity are, how old they are and when a birthday is coming up. You can also tell the assistant about someone in chat and it records it on the contact; what it only infers waits as a suggestion for you to accept.
  - In the Activity widget, a known person's name opens their contact and shows how they relate to you. The People search also finds a relation or a note.

### Changes
- **Network Sharing: an agent chat on a paired PC's model now runs the way it does on that PC itself.**
  - With no thinking level chosen, the host's own setting applies. The client's default used to replace it.
  - The reply length limit of an agent step now reaches the host.
  - Background calls (titles, summaries and other side calls) keep their own temperature, and an agent step follows the temperature set for the model on the host.
  - A picture requested at an exact size is rendered at that size on the host. The host used to change an edit to the model's native size.
- **Anima (add-on 1.0.1): pictures are clean again.** The step cache that was on by default made pictures soft and speckled on the current image runtimes, so it is now off. A render takes about twice as long.
- **"Run on startup" shows its real state (Windows).** With "Start hidden at login" on, which is the default, the switch showed off each time Settings was opened, although the app still started with the system.
- **Finished downloads are not announced again.** Downloads from earlier sessions raised their "Download finished" or "Download failed" notice again at every start and in each new window. They are now only listed.

## 2.2.1

### Changes
- **Roleplay (add-on 1.2.3):**
  - **A reply's world update shows when it arrives.** The world update, the activity line and the images of a reply are sent after the reply itself has finished, sometimes after the next turn has started, and the chat page dropped every one of them. They showed only once the conversation was reopened. They now appear under the reply they belong to, and an update for an earlier reply never lands on a newer one. Game mode's queued assets arrive the same way.
  - **A change made during play no longer erases the story record.** The page kept the copy of the story it had when the conversation was opened, and a gear setting, a removed turn, a scene picked from the scene menu or a redrawn or painted image saved that copy back whole. The events, the cast's states and the timeline points of every reply since were erased, and the narrator worked from a world several turns old until the story state was cleared. Each of these changes now starts from the story as stored.
  - **The model picked in the composer's gear or the model menu is the story's model from the next reply.** The pick changed the pill and nothing else: the story kept answering from the model chosen at setup.
  - Reopening a story right after a regeneration can no longer write an older copy over what the new reply saved.
- **Network Sharing: a chat mode played on a paired PC's model sends its whole request.** A roleplay played from a paired PC ran on the host with no reply cap (a reply that came apart generated until the host's context was full), without the story's samplers (DRY, min-p) or its thinking budget, and with every bookkeeping call at the model family's temperature in place of its own 0.2. All of these now reach the host.
  - **"Thinking off" is respected on a host's model.** The thinking setting was sent under names no server reads, so the host applied its own dial and a call that asked for no thinking reasoned anyway.
  - **The host's settings decide what you did not choose.** This PC's Setup default for thinking belongs to its own local server and is no longer sent for a host's model. With nothing chosen on the chat's thinking pill or in the model's Tune setting, the host's dial applies, and the pill's tooltip says so ("Nothing is chosen here, so the setting of the host applies.").
  - Where both sides name a setting: the reply cap is the smaller of the client's and the host's Tune cap, and the host's own Tune sampler and temperature for the model win over the client's, except for a bookkeeping call's fixed temperature. The context window and the launch settings are always the host's.
  - **Tools in a chat on a host's model are called in the text format.** The host's sharing endpoint takes no tool schemas, so the model was shown no tools and could call none. Measured on the wire; a full agent turn through a host has not been run yet. Not covered: a gpt-oss (Harmony) model on a host, which needs the schemas passed through.
  - A chat mode's reply cap is also sent to every other remote provider.
- **Roleplay Lab:**
  - `npm run rp:text -- --via-host` plays the story as a paired Network Sharing client does, through the app's own sharing handler on a loopback port, and reports which request fields arrived and which never crossed. Every Lab run used the local path before, so nothing a paired client does differently was exercised.
  - `npm run rp:state` has four more probes: deleting only the last reply, editing the last message, carrying on after a regeneration, and paging back to the first version of a regenerated reply. All pass without a model and on Qwen3.8-27B.

## 2.2.0

### New features
- **Web pages can use your local model (Settings > Privacy & permissions > Local model for web pages):** pages that call the browser's built-in AI (the web Prompt API: `LanguageModel.create()`, `prompt()`) are answered by your default chat model, on this computer. Off by default, since a page that may prompt the model uses your GPU.
  - **Each site asks first, like camera access:** Allow once, Always allow or Block, shown in the site's tab. The answer is remembered per site and listed under site permissions as "Local AI model", where it can be cleared. A blocked site is told no model is available, so it never learns it was refused.
  - Switching the setting off ends the Prompt API sessions pages have open. The switch is in the search palette as "Let web pages use your local model" (also found by "prompt api", "built-in ai", "window.ai" and "gemini nano").
  - Limits: text only (a picture or audio part is refused), a streamed prompt arrives as one chunk, `responseConstraint` is ignored, and a page sees a nominal 8,192 token window, not the loaded model's real one.
- **Triggers with memory keep their notes when the model forgets to save them.** A run is told to call `save_memory` before its final report, but a model told to "reply with X and nothing else" skipped it, so a prompt-mode trigger kept no notes at all. A run that succeeds without saving now gets one short follow-up call that writes the notes from what the run received and answered. It appears in the run's steps like the `save_memory` call it stands in for, and costs nothing for runs that saved their own.

### Changes
- **Electron 45** (was 43).
- **New tabs open faster.**
  - Web tabs now run in Chromium's sandbox, and a spare renderer is kept warm so a new tab does not wait for a process to start. On a local page a new tab finished loading in 63 ms before, 37 ms sandboxed, and 12 ms with the spare renderer.
  - The New Tab page is served by Chromium directly, with no request touching the app's main thread, so it opens just as fast while the app is busy.
  - Pop-up windows a page opens (sign-in popups) run in the same sandbox as their tab, so they keep their link to the page that opened them.
- **Saved passwords and secrets use the OS keychain's new interface.** The vault, trigger secrets (Slack signing secret, GitHub webhook secret, header token), Personal Hub tokens and Tool Forge config are decrypted once at startup and held in memory. A change applies at once and is written to the database in order, and quitting waits for a change made a moment before. The stored format is unchanged: data saved by an older build opens, and an older build can read what this one writes (verified on Windows).
  - A vault that has not finished opening reads as empty and refuses writes, so a list missing its items can never replace the stored one. A store that fails to open is logged and the app still starts.
- **A paste by the app puts your whole clipboard back.** Desktop control's paste and the hotkeys' selection actions borrow the clipboard and restore it afterwards. They used to restore text, HTML, RTF and images only, so copied files and app-private formats were lost. Every format is now kept, and something you copy in the meantime still wins.
- **An error while quitting no longer blocks the exit.** Services close while pages are still alive, and a late callback into a closed service raised an error box that held the app open. Such an error is now logged, and a page asking for a permission during shutdown is answered "not granted".
- **Windows:** the crash reporter now catches fast-fail terminations (the Windows Error Reporting helper that ships with Electron 45 is installed under the name Windows looks for).
- **Diagnostics:** the runtime trace covers the shell's renderer, the browser process and the GPU process; other tabs' renderers are no longer in it. The performance profiler's interaction trace is written as `runtime-trace.pftrace` (open it in ui.perfetto.dev). Electron 45 writes its own traces in that format only.
- A second copy of the app run with its own data folder (`LUMA_DATA_DIR`: a test or profiling run) no longer overwrites the installed app's desktop handshake file, which left desktop clients without a connection until the installed app next rewrote it.

## 2.1.9

### New features
- **Luma On Demand is now Luma Live, with a switch for its microphone (Settings > General > Luma in the browser):** the tile on web pages and its panel had two names, "Luma On Demand" and "the Live panel". Both are now Luma Live, in Settings, the search palette, the tile's tooltip and the assistant's own name. Searching "on demand" still finds it, and nothing stored changes.
  - **"Listen when Luma Live opens"** (on by default): the panel starts listening as soon as it opens, unless you last switched its microphone off there. Turn it off to always wait for a click on the microphone. A panel opened in a room where people are talking picked up that speech and sent it to the page as a command.
- **The placement canvas shows where each model is loaded, and can apply a saved layout (LLM > Advanced > Model placement):** a layout is read when a model loads, so saving one never moved a model that was already running, and nothing on screen said so. A chat model left on the smaller card ran at a seventh of its speed until every model was stopped by hand.
  - A "Saved, not applied yet" notice above the lanes lists each running model the saved layout puts somewhere else: where it is now and where the layout wants it. "Unload to apply" unloads only those models, and each loads in its saved place the next time it is used. Nothing is unloaded without that click, since an unload ends a reply or a render in progress.
  - A dashed "running here" mark (or "loading here", with "partly in RAM" for an offload) sits in the lane of each card a loaded model is on, when its chip is not already there. An automatic model's chip stays in the Automatic tray, so the canvas had no way to say which card it had landed on.
- **The Scheduled Task form creates the task without a second approval.** Pressing "Start task setup" is the go-ahead. The create step used to wait on an approval card inside the turn's step list, and a user who did not notice it within two minutes got no task and no clear reason. The form now says that starting setup creates the task, the create step stays open in the chat with what was made ("Created "name", runs every hour"), and the reply quotes the run prompt as stored.
  - This covers only that first create call. Changing a task, running it now, a setup that went through questions in chat and a task described by typing still ask.

### Changes
- **An image runtime too old for a model is skipped, or refused with a message that says to update it.** Installs fetch the latest release and nothing checked the version afterwards, so a LumaByte stable-diffusion.cpp install from before `luma-b4` was picked for MiniMax-H3-Image and failed with "get sd version from file failed". An old preferred runtime is now passed over for the configured one. When the old one is the runtime that would launch, the render stops before any loading with the build it needs and where to update it (Setup > Image > Image runtimes). A hand-built or PATH binary with no release tag is never blocked.
- **On a one-card PC, an image model that does not fit beside the chat model takes its place.** 2.1.8 added this for two cards. With one card the image model was loaded into whatever VRAM the chat model left. Its need is now weighed against the card's free room: if it does not fit, the chat model is stopped first and comes back on the next chat turn. A model that fits still loads beside it.
  - Choosing a GPU for the image model counts as placing it yourself, as choosing one for the chat model already did.
  - Saving a placement layout while the chat model is swapped out no longer brings it back beside the image model it made room for.
- **With one model as both the generation and the edit default, chat pictures use the generation slot.** They ran on the edit slot, so the Image Generate chip on the placement canvas decided nothing, and a layout that boxed chat, Image Generate and Video on one card did not swap the chat model out.
- **A failed image or video server is not retried by the model.** When the server itself fails (a model that will not load, a crash, a capacity error) the tool result now says that calling again this turn will not help and to tell the user what failed. A local chat model had called `generate_image` four times on one load failure. A request the model can correct (an unknown model, a text-to-video model asked to animate a picture) keeps its plain error.
- **The agent's live tab keeps its last frame when the card is not on screen.** A run that ended while its preview card was scrolled out of view, or while another tab was in front, left an empty box in the chat. The final frame is now captured in those cases too.
- **Background runs clean up their tabs.**
  - Tabs the model opened itself during a scheduled task, a trigger or any other run nobody is watching are closed when the run ends. Each scheduled run used to leave one in the tab strip. Tabs opened in an interactive chat turn stay.
  - Closing a background tab that was the last web tab no longer opens a New Tab and switches to it. The replacement tab is activated only when the tab you closed was the one in front.
- **The site info popup stays with the site it was opened on.** If the tab moves to another site while the popup is open (an agent or a script driving it), the popup closes, and a permission change, ad-block switch or "clear data" that arrives after the move is refused. A popup naming one site can no longer change another.
- **Chat defaults (LLM > Setup):**
  - The card saves only the control you changed. It used to send every control, so a card drawn before the chat's model picker changed the default model wrote the old model back on the next unrelated change, which also stopped the running server.
  - The card redraws when a default is changed elsewhere (the chat's model picker, a model switch by the router).
  - "Saved." appears beside the status pill. It was added at the top of the card, which pushed the controls down for four seconds and back on every change.
- **Model placement canvas:**
  - An opened system prompt preview stays open when the canvas redraws. It used to close, and the page jumped.
  - The Setup / Chat switch no longer covers the right end of Auto-arrange at window widths around 1250 px.
- **Numbered lists keep their numbers in chat.** A list with blank lines or a paragraph between its items was drawn as several lists that each started at 1, so the steps read 1, 1, 1.
- **Text-to-speech voices are no longer listed as chat models.** GGUF voices that an add-on downloads below the chat models folder were read by the chat model scan.
- **Network Sharing:**
  - A paired PC's helper model is not offered as a chat choice, and is not shared onward as this PC's own helper.
  - A paired PC's models are listed by name in the model picker, not by their internal reference.
  - In the web app on a phone, the chat list starts closed (it is a drawer there, and it opened over the composer on the first screen after pairing), and the composer's buttons wrap so Send stays on screen.
- **Game mode:**
  - The card's status chip follows the build: Building while a turn runs, then Ready, Needs fixing or Stopped. It read "Building" forever, while the game was played and shared.
  - The smoke test fails a game whose objects have NaN positions. Such a game boots, paints its backdrop and throws no error while nothing moves or is drawn (the usual cause is an `update` called without its frame time), and it used to come back clean with Play offered. The report says how many objects are affected and where to look.
  - The no-scrollbar rule from 2.1.8 is applied when a game is served, shared or exported as a zip, not written into the game's own page. Games made before 2.1.8, and games whose page the agent rewrote, did not have it. A game that is meant to scroll can still say so.
- **Site APIs:**
  - A run's result stays on screen. The page rebuilt itself after each run, which wiped the result within half a second. An open Run form (with its values and last result) or run history now survives the rebuild; a recompiled endpoint does not show its old result.
  - The builder is told to compile when it keeps reading. Asked for fields it could not reach, the builder model tried selector after selector and never compiled, until its 40 steps ran out. After four page reads in a row with no endpoint compiled it is told to compile with the fields that already extract, or to say which field cannot be extracted and why.
- **Tab Share:** a double click on "Create link" no longer closes the dialog. Done takes that button's place once the link exists, and now ignores clicks for the first 400 ms.
- Scheduled task steps have their own labels in chat ("Creating and testing the scheduled task…").
- The launch plan's reason for not using the locked RAM tier is correct when the RAM pin is on: it said the expert pool was bulk-read, where the pin already holds the whole model file in RAM.


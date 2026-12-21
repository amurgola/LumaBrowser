# Changelog

## 2.3.11

### New features
- **Basalt Runtime (add-on 1.6.0): Muse Glimmer 1.5 30B.** Meta's model is now a one-click download for Basalt (19 GB), with thinking, tool calls, images and video.
  - It runs entirely on the graphics card and used about 21 GB of video memory on an RTX 5090 with a 32K context.
  - It needs the LumaByte build of Basalt, in the new version below.

### Changes
- **Basalt Runtime: the LumaByte build is now based on Basalt 0.10.0** (it was 0.7.0). If you already have this build, update the add-on and then reinstall the build in Setup to get it.
- **Muse Glimmer: more reliable tool use in chat.** The model could stop partway through a task, such as a web search, and show its tool call as the answer. LumaBrowser now gives it tools in the model's own format, and still recognizes a call that ends up in the reply text.
- **Web search in chat: opening a result by its number works more often.** Some models send the number in a form that was not recognized before.

## 2.3.10

### New features
- **Chat models and image models take turns on a shared graphics card.** When both are on the same card, the one you are using gets it, and the other steps aside (the chat model sleeps or unloads and comes back on your next message). This now also works when you placed both on that card yourself in Setup, not only with automatic placement.
  - An image that runs out of video memory while it is being made now frees room and is tried once more, instead of failing.
  - A chat message with a picture that the model cannot read for lack of video memory now stops idle image models on that card and is sent once more. The chat shows **Freeing graphics memory for the model...** while that happens. An image that is still being made is never stopped for a chat message.
- **Right-click a conversation** in the chat sidebar to open its menu, the same one as the dots button.

### Changes
- **Linux: LumaBrowser no longer freezes when the desktop's notification service stops responding.** Before, a single notification (new mail in a webmail tab, for one) could freeze the whole app for up to a few minutes. Now, while the service is not responding, notifications skip the desktop popup but still reach LumaBrowser's own notification list, the Hub and your triggers. Popups come back by themselves once the service responds again.
- **Code mode has a new layout,** closer to a regular code editor. There is no bar across the top any more:
  - The file explorer has its own header with **New file**, **New folder** and **Refresh** as icon buttons.
  - The tab strip holds the **Diff**, **Save** and **Chat** buttons, and the status line is in a bar along the bottom.
  - The explorer, the tabs and the docked chat now line up on the same header row, and the Chat / Code / Setup switch stays in the same place in every mode.
  - The tab of the file you are working on always scrolls into view.
- **Dashboard: a cleaner Edit mode.** The widget panel now runs the full height of the window on the right, the Live / Edit switch stays in the same place when you switch, and your cards no longer move when you go into Edit. The "layout saves automatically" note is now in the widget panel.
- **Linux and Windows: more AI engines left running after a crash are cleaned up.** Any engine left behind by an earlier session that crashed or was force-closed is now ended before a new one starts, not only some kinds. Before, one could keep about 1.3 GB of memory busy until you restarted your computer.
- **Setup: the Builds and Options sections of a framework stay open.** Reinstalling a build (Basalt, for one) or flipping a switch no longer closes them while you watch.
- **Setup: more even spacing** between the switches under **Chat defaults > More settings**.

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


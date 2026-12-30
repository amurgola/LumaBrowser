# Changelog

## 2.3.15

### New features
- **Files: a file explorer in a tab.** Open it from **Files** in the gear menu, with Ctrl+Shift+E, or by typing a path such as `~/Documents` or `C:\Users` in the address bar.
  - Your folders and drives are on the left. Type to narrow the folder you are in, and press Enter to search the folders inside it too.
  - Click a file for its details and a preview. Double-click opens it in a tab, or in your default program when the browser cannot show it.
  - Rename, make a new folder, move to the trash, or open a terminal in a folder from the right-click menu.
  - Your assistant can look at your files too, once you switch on **Let AI look at files on this computer** in Settings > Editors & agents. It is off until you do, and it only reads: it cannot change or delete anything.
- **Memory: facts your chats remember.** Turn it on for one chat with **Use memory in this chat** in the gear of the reply box, or for an agent with **Let this agent use my memory** in its settings. It is off everywhere until you do.
  - Nothing is saved on its own. Say "remember that I prefer metric units" in a chat with memory on, or add an entry yourself.
  - Every entry is listed in Setup > Knowledge, where you can reword, delete or clear them. Memory stays on your computer.
- **Knowledge: your documents for every chat.** The new **Knowledge** page in Setup takes files, a whole folder or pasted text, and shows for each one whether it was added. Chats with Tools on can search them.
- **Talk to LumaBrowser from your watch.** There is now a Wear OS app: speak, hear the answer from your wrist, and keep talking. Your computer does the listening, thinking and speaking.
  - It gets its sign-in from the phone app, so there is nothing to type on the watch. You need the 2.3.15 phone app and voice set up on your computer.
  - Lower your wrist to rest the conversation, raise it to go on. There is also a tile and a watch face shortcut.
  - It is `LumaBrowser-<version>-wear.apk` in the GitHub release. Installing it takes a computer with adb.
- **Tables in chat are now real grids.** Sort and filter by column, resize columns, and right-click to copy a row or the whole table into a spreadsheet. Tables fill in row by row as the reply arrives, in the web app and the Android app too.
- **Search Hugging Face for image models.** The image model search now has a **Hugging Face** tab beside CivitAI. It shows which models can be installed, and what each file installs as. LoRAs are still searched on CivitAI.
- **SSH (new add-on, 1.0.0): let your assistant run commands on your servers.** Save a connection in Setup > SSH, then ask, for example, "check the disk space on web-server".
  - Commands that only read run straight away. Commands that change something ask you first.
  - Passwords are protected by your system's keychain and never shown to a model.
- **Moonlight (new add-on, 1.0.0): use another computer in a tab.** It works with computers that run Sunshine or Apollo. Install its helper and pair the computer once in Settings > Moonlight.
  - If you allow it, your assistant can see and control that computer too. A chat asks before each action. It needs a model that reads images.
- **3D Models (new add-on, 0.1.0): design parts and view 3D files.**
  - Describe a bracket, holder or enclosure with its sizes. Your chat model designs it, and you can turn it around in the chat and download an STL for printing.
  - View GLB, glTF, STL, OBJ, 3MF, PLY and 3DS files in a tab.
  - Experimental: make a 3D model from a picture. This needs a 16.5 GB download and a graphics card with 16 GB of memory, and has had little testing so far.
- **More browser basics.**
  - **Import and export bookmarks** as an HTML file, folders included, to move to or from any other browser. Both are in the bookmark manager (Ctrl+Shift+O).
  - **Your own search engines.** Add any site with a search address, such as Kagi or SearXNG, in Settings > General.
  - **Sign-in prompt** for routers, NAS pages and other sites that ask for a username and password before they load. Over HTTPS it offers your saved logins.
  - **Save page as** (Ctrl+S), **View page source** (Ctrl+U) and **copy the page address** (Ctrl+Shift+C). Pages that use these keys themselves keep them.
  - **Rename a tab** from its right-click menu. The name survives a restart.
  - **Picture in picture** from a tab's right-click menu while a video plays.
  - **Zoom in the address bar.** The percentage shows when a page is not at 100%. Click it to change or reset it.
  - **Link addresses.** Rest the pointer on a link to see where it leads, at the bottom of the window.
  - **Ctrl+Tab through recently used tabs**, if you switch it on in Settings > General.
- **Clear when LumaBrowser closes.** Choose history, cookies, cache or the downloads list in Settings > Privacy & permissions, and they are cleared each time you quit. Off by default.
- **Ad blocker: cookie banners and your own rules.** Under the ad blocker's switch you can now also block cookie banners and other annoyances (off by default), and write your own rules in **My filters**.

### Changes
- **One look for every dropdown.** Dropdown lists now match the rest of LumaBrowser, and lists with eight or more choices have a filter box. The chat's model picker can be filtered and used from the keyboard as well.
- **Model Testing (add-on 1.1.0): quick tests.** Four short tests cover math, JSON formatting, logic and reading, and take a few minutes each. You can also run tests with the tool router off, on, or both, to compare.
- **Network Sharing: people you share with can no longer search your documents.** An agent of yours that they chat with still searches that agent's own documents.
- **Web app and Android app:** on a phone the chat now has the full width of the screen. The chat list opens from the button at the top left.
- **The ad blocker's lists are now refreshed about once a week.** Before, they were not updated after the first download.
- **Linux and macOS: LumaBrowser now tells websites which system it really runs on.** Before, it always said Windows, which made some "are you human" checks fail on Linux, such as the one on CivitAI's sign-in page.

### Fixes
- Typing is no longer interrupted when a page loads in another tab or an agent works in the background.
- Ctrl+F from a page now puts what you type in the find box.
- Ctrl and the mouse wheel now zoom the page.
- The mouse's back and forward buttons now also work over the tab strip and the toolbar.
- Zooming a page in a private window is no longer remembered.
- Turning the ad blocker off for a site now switches off every rule there. Some rules stayed on before.
- The bookmark manager opens much faster with thousands of bookmarks, and you can move bookmarks into folders inside other folders.
- Images: Flux and Chroma models in GGUF format imported from CivitAI or a link now load. They use the companion files of a Flux or Chroma model you already have, and LumaBrowser tells you before downloading if there is none.
- Images and video: requests no longer fail on newer versions of the image engine when they use reference images, more than 100 steps or a fractional frame rate.

### Add-ons
- New: SSH 1.0.0, Moonlight 1.0.0 and 3D Models 0.1.0.
- Updated: Model Testing 1.1.0, Hub 1.4.3, Desktop Integration 1.0.5 (uses your own search engines), Text Editor 0.4.1 and Chatterbox Voice Cloning 1.0.5 (a voice preview can be stopped).
- Update LumaBrowser to 2.3.15 before you install or update them: some of them need it.

## 2.3.14

### New features
- **The Android app is now a download.** Each LumaBrowser release on GitHub now includes the Android app, as `LumaBrowser-<version>.apk` beside the desktop installers. Before, you had to build it yourself.
  - Download the APK onto your phone and open it. Allow installing from that source when Android asks.
  - To connect it to your computer, turn on Network Sharing and its web app in Settings > Sharing. On the same Wi-Fi, your computer appears in the app under "On this network".
  - The app has the same version number as LumaBrowser on your computer.
  - To update, install the newer APK the same way. It replaces the app and keeps your connection.
  - If you built and installed the app yourself before, this one installs beside it as a separate app. Connect it to your computer, then uninstall the old one.

## 2.3.13

### New features
- **A light theme.** LumaBrowser can now be light as well as dark. The browser window, chat, Setup, the code editor, the terminal and add-ons all follow.
  - Switch with the sun or moon button at the right end of the bar along the bottom of the window, or with **Dark theme** in Settings > General (off is the light theme).
  - Websites that support a color scheme follow the browser. **Dark theme** replaces the old **Force dark mode on websites** switch.
  - Shared links and the Network Sharing web app stay dark.
- **"Hey Luma": ask out loud, from anywhere near your computer.** Turn on **Wake on "Hey Luma"** in Settings > General, under **Luma in the browser**. It is off until you do.
  - Say "Hey Luma" and your question in one go. A chime tells you it heard you, Luma answers in speech, and you can reply without saying "Hey Luma" again.
  - To end, say "Luma, stop" or "okay, we're good", or stay quiet for 8 seconds. You can talk over an answer: "Luma, stop" ends it, and "Hey Luma" with a new question replaces it.
  - It can search the web, use your connected tools and open a page in a tab that stays open. It knows which tab you are looking at.
  - Each conversation is kept as a background conversation named "Hey Luma:" and your question.
  - **Always on** starts LumaBrowser when you log in and keeps it listening in the tray after you close its window. To stop it, choose Quit on the tray icon. Without **Always on**, "Hey Luma" works while LumaBrowser is open.
  - It needs voice set up in the LLM tab (speech recognition and a voice) and a language model. A small wake word model (about 32 MB) is downloaded the first time you switch it on.
  - The microphone is listened to on this computer only. What you say goes to your chat model only after "Hey Luma" is heard.
  - With the Desktop Integration add-on (1.0.4), Luma also knows which program and window you have in front, so "this app" works (Windows, and Linux with KDE Plasma on Wayland). On KDE Plasma with Spectacle installed, it can look at that window when the answer is on screen, if your chat model reads images.
- **Site Extensions (new add-on, 1.0.0): change how a website works by saying what you want.**
  - Right-click a page and choose **Create site extension for** that site, or right-click its tab and choose **Create site extension**. The chat opens beside the page; say what should change.
  - Your model looks at the page, writes a small script (styles, JavaScript or both), applies it and checks the result. From then on it runs on every visit to that site and its subdomains.
  - An icon in the address bar shows when a site extension is changing the page you are on. Click it for the **Site Extensions** panel: switch one off, read its code, **Edit code**, **Change in chat** or **Delete**.
  - Writing one needs a chat model. Running it does not. It works on regular web pages (http and https).
  - Install it from the optional add-ons in Settings > Extensions. It needs LumaBrowser 2.3.13.
- **Code mode: start a new project.** The **New Code session** form now has **Create a new project**: give it a name and LumaBrowser makes the folder, in a `LumaProjects` folder in your home folder unless you choose another place.
  - **What should it do?** is now optional for a project. Leave it empty to go straight to the editor.
  - The editor opens on the project's main file (the one named in `package.json`, or a file such as `main`, `index` or `app`) instead of showing nothing.
  - With no file open you get a start page with **New file** and **Go to file**, in place of a blank editor.
  - A folder that does not exist, or a project name that is already taken, is reported in the form before anything is created.
- **Tab Share (add-on 1.1.4): Live page (experimental).** Turn on **Live page (experimental)** in Tab Share's settings and your guests get a **Live page** button. In place of a picture of your tab, their browser shows a copy of the page itself, laid out for their own window, with sharp text and their own scrolling.
  - What a guest clicks or types is still carried out in your tab, and only guests with an interact link can do that.
  - A copy holds the whole page, not only the part on your screen. Scripts, password values and hidden fields are left out, and nothing from the page can run in the guest's browser.
  - Videos, canvas drawings and embedded frames do not update in a copy, and some pictures may be missing on pages that need your login. A guest can switch back to the picture at any time.
- **Models: Detect settings.** A model you downloaded from Hugging Face in LumaBrowser that has no recommended settings filled in gets a **Detect settings** button, in the chat's model picker and in Setup. It reads the model's page and fills in what its makers recommend (temperature, top P, top K and so on).
  - It never replaces a value you set yourself.
  - Model pages are also read better on download: where the advice is written as prose, or differs with thinking on and off, your default language model reads it. Only numbers written on the page are used.
  - Setup now shows a model's own settings under it, and says which were filled in from its page.
- **Network Sharing: choose how much usage is recorded.** The new **Usage records** setting under **Share my resources** has three levels: **Totals for each caller** (as before), **Totals, and tokens for each model**, and **Everything**, which also writes each sign-in and request to the activity log (switch on **Activity logging** in the Activity Log for that).
  - With tokens for each model recorded, hover a paired device's usage figure to see it by model.
- **RAM pin: now on macOS, and a one-click fix on Linux.**
  - Linux: when the system's limit on locked memory blocks the pin, the row says so and offers **Raise the limit**. It asks for your administrator password, raises the limit and tries the pin again. Hover the button to see the exact command first.

### Changes
- **Background conversations are now cleared by themselves.** Conversations that were not started in the chat tab, such as terminal and IDE sessions and "Hey Luma" conversations, are deleted 24 hours after their last message. This applies to the ones you already have, too.
  - Pinned ones, and terminal and IDE sessions that are still connected, are kept.
  - To change the time, or keep them all (0), open **Advanced > Data > Background conversations** in the LLM tab.
  - To delete them all now, right-click the **Show background conversations** row under the chat list and choose **Clear**. This also deletes pinned ones.
- **A chat model left running by a crash is picked up again.** If LumaBrowser crashed or was force-closed while a chat model was loaded, the next start reconnects to that model, with no second load. Image, music, speech and other engines left behind are ended to free their memory.
  - After an update, a leftover chat model is ended as well, not reconnected.
- **Chat: "Watch the browser tab live" shows more.** The live view now follows the agent from tab to tab and shows the pages a web search reads. Before, a reply that only searched the web showed nothing.
- **Linux: "Run on startup" now works.** The switch in Settings > General > Startup did nothing on Linux before. If you later move or rename the AppImage, switch it off and on again.
- **Linux: hover labels in chat and Setup no longer stay on top of other programs.** They are now drawn inside the page, on every system.
- **API keys work as a password.** The local API and Network Sharing now accept an API key as the password of a Basic sign-in, with any username, for tools that only have username and password fields.
- **Extension editor:** it opens on the extension's main file, or on a start page with **New file** when there is nothing to open, and follows the light theme.
- **Browser engine:** updated to Chromium 156.0.8078.159.

### Fixes
- Opening a chat mode and leaving without sending a message no longer leaves an empty conversation in the list.
- A model asked for by several requests while it was starting is now loaded once. Before, a copy could be left running out of sight, holding video memory while LumaBrowser said nothing was loaded.
- Stopping a chat, image or music model (or quitting) while it is still loading now cancels the load. Before, it loaded anyway.
- Setup: the **RAM pin** switch takes effect at once. It needed a restart before.
- Music: a song that takes longer than the auto-unload time is no longer cut off partway.
- Images: with two or more graphics cards, preparing another image model no longer stops an image that is being made. With one card, asking for an image while the chat model is coming back no longer fails.
- Voice: speech recognition and voices no longer fail, or stay in memory, after being stopped and started again quickly.
- Network Sharing: lending graphics cards to another computer no longer leaves their video memory held after two requests overlap, or after a lend is ended while it is starting.
- Connected tools (MCP): when a tool fails, the chat and the model now get the server's own reason.
- The live browser view in chat no longer shrinks the chat when it shows a local page on `127.0.0.1`.
- Repackaged models (Basalt packs included) take their recommended settings from the right source model.

### Add-ons
- New: Site Extensions 1.0.0.
- Updated, for the light theme and the changes above: Hub 1.4.2, Desktop Integration 1.0.4, Tab Share 1.1.4, Roleplay Mode 1.3.1, Game 0.1.5, Android 1.0.4 and Chatterbox Voice Cloning 1.0.4.
- Update LumaBrowser to 2.3.13 before you update them: some of the new versions need it.

## 2.3.12

### New features
- **One place for all your downloads.** Models from Hugging Face and CivitAI now show up beside your web downloads, on the downloads page (Ctrl+J) and under the toolbar's downloads button.
  - A model keeps downloading when you close the window you started it from, look at another model, or leave guided setup.
  - Pause, resume or cancel from the downloads page. A model download that was paused, failed or cut off by closing LumaBrowser can be resumed there.
  - Downloads of voice, music and drafter models, and of models offered by add-ons, are listed too, but cannot be resumed from the page yet.
- **Code mode: live preview.** The **Preview** button runs your project in a real browser tab beside the editor.
  - It opens the page you are editing, or the folder's `index.html`. You can also type the address of your own development server.
  - The page reloads when you or the agent save a file.
  - Its messages and errors show in a **Console** list. An error links to the line it came from, is underlined in the editor, and can be handed to the chat with one click.
- **Code mode: more of the tools you expect from an editor.**
  - **Go to file** with Ctrl+P (`name:42` opens line 42) and **find in files** with Ctrl+Shift+F, with match case, whole word and regular expressions.
  - A **Problems** list (Ctrl+Shift+M) of the errors and warnings in your open files.
  - The bar along the bottom shows the cursor's line and column, the language, and the number of errors and warnings.
  - While you are typing in the editor, its shortcuts (find, go to line, close file and so on) win over the browser's.
- **JetBrains and VS Code: code suggestions as you type.** The LumaBrowser plugins now suggest code at the cursor, written by the writing model you picked in Setup. Tab accepts.
  - On by default. Turn it off in Settings > Tools > LumaBrowser > Editor (JetBrains) or with the `luma.inlineSuggestions` setting (VS Code).
- **JetBrains and VS Code: change the model from the Luma panel.** Click the model's name in the panel's header to pick another one, or to follow LumaBrowser's default. The panel now shows the model's proper name, and no longer needs an IDE restart to notice that you changed the default model.
  - The panel's message box also gets writing suggestions and **Rewrite this**.
- **Text Editor (add-on 0.4.0): more to do with selected text.** Beside **Rewrite this** there is now **Shorten**, **Expand** and **Change tone**, in every text box that has writing help.
  - In a document the assistant has read, **Check against the story** (or **Check against the rest**) compares the passage with everything else you wrote and offers a corrected version, with a note on what it contradicted.
- **Setup: delete a model.** Each installed language model has a **Delete** button. It lists every file that will go and how much space you get back before anything is removed.
- **Setup: tuned versions under their model.** Settings you saved as a profile now show under the model they belong to, with what they change and buttons to edit or delete them. Each model also has its own **Tune** button.
- **Chat: make the start cards your own.** On a new chat you can remove a card, edit it, or add your own with **Add a start**. **Restore the default starts** brings the original set back.
- **Chat with agent: edit an agent from the list.** The gear beside an agent opens its settings.

### Changes
- **Basalt Runtime (add-on 1.6.1): the LumaByte build is now based on Basalt 0.11.0,** and works on RTX 30 cards again. The previous build (0.10.0) did not start on them.
  - To get it, update the add-on and then reinstall the build in Setup.
  - Mistral 5 Nano does not run on RTX 30 cards.
- **Writing suggestions are better and get in the way less.**
  - Your model now has something to suggest far more often, and finishes half-typed words correctly.
  - Keep typing the words it shows and the suggestion stays, with no new wait. **Ctrl+Right** (Cmd+Right on a Mac) takes just the next word.
  - After a finished sentence and a space, it suggests the next sentence.
  - Suggestions now also appear beside a conversation answered by the same local model, wherever that does not slow down the next reply (Basalt, and llama.cpp with its default settings).
  - Writing help now also works when you edit a sent message or a reply, in the Dashboard's task prompt, and in the Hub's task messages, hand-off messages and contact notes.
- **Searching for models: Hugging Face and CivitAI now work the same way.**
  - Show only recent models, for example from the last 7 or 30 days.
  - Models you already have are marked **Downloaded**.
  - **Minimize** a search to the bar at the bottom of the window and come back to it later. You can have several open at once.
  - The Image models card has a search button in its header, like the language models card.
  - Model pages from Hugging Face are shown more faithfully: nested lists, tables, callouts, strikethrough and links to the model's own files.
- **Setup: the list of installed models is shorter and easier to scan.** Each framework has its own tab, add-on models have one too, and the rows are more compact.
- **Models from a paired computer say where they run.** Instead of "(shared)", the model picker groups them under the computer's name and says whether it is on your network or across the internet, and whether the connection is encrypted.
- **Chat sidebar:** Scheduled Task, Trigger and Site API are folded together under **Automations**, and **Chat with agent** shows how many agents you have.
- **The toolbar's downloads button** has a smoother progress ring, and its list no longer flickers while something is downloading.

### Fixes
- The model picker no longer slides under the sidebar when a model has a long name.
- Voice: code in a reply is no longer sometimes read aloud, and Luma On Demand now listens and speaks the same way as voice mode in chat.
- Page Monitors (add-on 1.1.3): **Full history** opens again from its settings page.
- Creating a new extension, and opening the **Extensions guide** in Settings, now work in the installed app.

### Add-ons
- Most add-ons have a new version with small interface clean-ups. Update LumaBrowser to 2.3.12 before you update them: the new versions need it.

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


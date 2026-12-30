# Agents and coding

![A chat where a local model searched the web in two steps and answered with a summary](../images/chat.png)

## Chat with tools

- Browsing, page reading, file and image tools. The agent opens its own tabs;
  yours stay yours.
- With "Watch the browser tab live" on (the gear in the reply box), the page the
  agent is on shows live inside its tool card: the tab it is driving, a tab it
  opened itself, and each page a web search reads, which otherwise loads in a
  tab you never see. When that tab closes its last picture stays in the card.
- When a page needs you (a sign-in, a CAPTCHA, a verification code), the agent
  stops and a "Needs you" card asks for it. Do the step in the live tab in the
  card or with Open tab, then press "I did it, continue", or skip the step. The
  run waits four minutes for an answer. A web search does not stop for this: a
  result behind a bot check or a sign-in is skipped for another source.
- A knowledge base over your PDFs and documents (BM25 plus optional
  embeddings), filled from files, a whole folder or pasted text. See
  [Knowledge and memory](#knowledge-and-memory).
- Connect outside MCP servers over stdio, streamable HTTP or SSE.
- Text that comes back from tools, web pages and desktop windows is treated
  as content to read, never as commands to follow.
- A request with several steps gets a plan first, in chat and in Code mode.
  The plan sits above the reply box, shows which step is being worked on and
  ticks each one off; fold it to one line, or clear it when it no longer applies.
- Keep typing while the model works: Enter queues the message, and it is sent
  by itself when the current reply finishes. Stopping a reply holds the queue.

## Files on this computer

The assistant, and AI tools connected over MCP, can look at the files on your
computer. This is off until you switch on "Let AI look at files on this
computer" in **Settings > Editors & agents**, under Files.

| Tool | Does |
|---|---|
| `files_list` | lists a folder, or your folders and drives to start from |
| `files_find` | finds files and folders by name in a folder and below it |
| `files_info` | tells the kind, size and last change of one file or folder |
| `files_read` | reads a file's text, a PDF or an Excel workbook included |
| `files_show` | opens a files tab for you on a folder or a file |

- These tools are read-only: none of them changes, moves or deletes a file.
- With the switch on they reach any file you can open yourself.
- People you share your models with never get these tools, and neither do chats
  that come in through the web app or the local API.

The files tab itself is described under [Files](browser.md#files).

## Knowledge and memory

Both are in Setup, Knowledge, and stay on your computer.

**Documents** are reference material for your chats. Drop files on the card, add
files or a whole folder (PDF, text, Markdown, HTML), or paste text and give it a
title. Each document gets a line saying whether it was added, and why not when it
was not. A chat with Tools on can search them.

**Memory** is a list of short facts you want remembered across chats. It is off
until you turn it on:

- For one chat, with "Use memory in this chat" in the gear in the reply box. A
  "Memory" pill above the box shows it is on. Every new chat starts with it off.
- For one of your agents, with "Let this agent use my memory" in its settings.

Any other chat neither reads nor writes it. Nothing is saved on its own: add an
entry yourself in Setup, or ask in a chat that has memory on ("remember that I
prefer metric units"). You can also ask it to forget an entry. With Tools off a
chat can read the memory but not save to it.

Every entry is listed in Setup with its date and whether you or a chat saved it, to
reword, delete or clear. An entry holds up to 1000 characters; a longer one is
refused, never cut. When there are too many to show a chat at once, it gets the
newest and searches the rest.

## Background tasks

Ask for slow work to run in the background ("run this backup in the background
and tell me what it printed", "queue three pictures so we can keep talking") and
the model starts it, says what it started and ends its reply, so you can carry on.

- "2 tasks running" sits above the reply box, with what each task is doing and
  a Cancel button for each. Fold it to one line.
- When everything a reply started has finished, the results come back by
  themselves: a slim "Background task finished" line, then the model's report,
  joined to the reply that started the work. If you went on talking meanwhile,
  the report arrives after your conversation instead.
- Image, video and music renders queue and run one at a time, after the reply.
- Plain chat only for now, not modes, scheduled tasks or shared devices. Tasks
  do not survive closing the app.

## Agents

Named sub-agents with their own prompt, tools, model and knowledge, callable
from chat, the API or MCP. Chat can hand a task to Code, Game or any of your
agents as a nested sub-conversation.

- An agent can use your [memory](#knowledge-and-memory) if you turn that on in its
  settings. It is off for every agent until you do.

- Every conversation gets a short AI title after its first answer, wherever it
  started: Chat with agent, a terminal or IDE session, a sub-conversation, a
  prompt sent from another app. An agent's conversations keep its name in
  front ("Researcher: Mortgage rate comparison"). The title is written by the
  helper model when it is on, else by the conversation's model only while it
  is already loaded; nothing is started just for a title.
- The chat sidebar and the side panel's history follow conversations created,
  renamed or deleted anywhere (a terminal session, an agent, another window),
  including the "Show N background conversations" count, without reloading.
- Background conversations (terminal and IDE sessions and the like) are
  cleared by the app 24 hours after their last message. Pinned ones and
  sessions that are still connected are kept. Change the hours, or set 0 to
  keep them all, in Setup, Advanced, Data. To delete them all at once,
  right-click the background conversations row under the chat list and choose
  Clear.

## Code mode

A coding agent that also powers the `luma` CLI (see
[cli/README.md](../../cli/README.md)) and the VS Code and JetBrains plugins,
and can build and hot-install LumaBrowser extensions.

Starting a Code session asks what you want to do: **open a project folder**,
**create a new project** (a name and where to put it; the folder is made for
you) or build an extension. For a project the "what should it do" box is
optional: leave it empty and the folder opens straight in the editor, with no
prompt sent, and you ask the agent whenever you want from the conversation
docked beside it.

A conversation that works in a folder also has a **Code** position on the LLM
tab's Setup / Chat / Code switch: an editor over that folder with the
conversation docked beside it. It follows the agent's writes (with a diff
against the text before each one) and has the tools of an everyday editor,
each loaded the first time it is used:

- **Go to file** (Ctrl+P) and **find in files** (Ctrl+Shift+F), which skip
  what the agent's own search skips (`node_modules`, anything `.gitignore`
  names).
- A status bar with the caret's place, the language and the open files' error
  and warning counts, and a **Problems** list under the editor.
- **Preview**: the project runs in a real browser tab parked beside the
  editor, served from the folder on a local port (or point it at the
  project's own development server). The page reloads when you or the agent
  save. Its console output shows in the **Console** list, and an error is
  linked to the file and line it was thrown at, underlined there in the
  editor, and can be handed to the conversation with the code around it. The
  preview is an ordinary tab: switch to it for the full window, the address
  bar and the developer tools.

While the keyboard is in the editor, the editor's own shortcuts (find,
replace, go to line, go to file) win over the browser's.

## Tool Forge

The agent writes, tests and publishes new sandboxed tools that only get the
network access they declare.

## Site APIs

Turn a tab you are signed in on into named endpoints that return JSON.

- Record the steps once and save them as a reusable endpoint.
- When the site changes and a selector stops matching, the model finds the
  element again from its description and saves the fix.
- Endpoints are exposed as chat tools, MCP tools and REST routes.

## Site setup offers

An add-on can offer to connect the site in your tab, and have your default
model carry the steps out there while you watch: the Hub does this for ClickUp
("Enable sync to Hub"). You read the steps first, the model gets exactly those
steps and only the page tools for that one tab, and secrets such as an API
token go straight to the add-on without passing through the model's replies.
See [Site setup offers](browser.md#site-setup-offers).

## SSH (add-on)

Save SSH connections to your own servers and let the assistant run commands on
them.

- Add a connection in LLM, Setup, SSH: a name, the host, the user, and how to
  sign in (a private key file, a password, or your running ssh-agent). Click
  Connect to check it.
- Ask in chat ("check the disk space on web-server"): the assistant runs the
  command with the `ssh_run` tool and reads the output and exit code. The
  connection opens when it is first used and stays open.
- Read-only commands run straight away; a command that changes something asks
  you first, and restarts, shutdowns and the like ask every time.
- Passwords and key passphrases are sealed by your OS keychain and are never
  shown to a model. A server whose host key has changed is refused until you
  say the change is expected.
- The same connections work from MCP clients (the `ssh_*` tools) and the REST
  API (`/api/ext/ssh`). People using your models over Network Sharing never
  get these tools.

## Roleplay mode (add-on)

A narrator with a story memory.

- Each character keeps a profile, a state and a history. The story keeps its
  clock, open threads and a running summary.
- Regenerating or branching a reply rewinds the world to that point. Deleting a reply, editing your last
  message, or carrying on from a regenerated reply all continue from the branch on screen: the history, the
  cast, the place and the story record are that branch's.
- The model picked in the composer's gear is the story's model from the next reply.
- Reply length, tone, narrator thinking and the story's image models are set from the composer's gear, which
  also holds the scene switcher, the gallery and Create image.

## Connecting outside agents

### MCP

LumaBrowser can write its MCP entry into Claude Code, Cline, Codex, OpenCode
and JetBrains Air for you from **Settings > Editors & agents**, or export the
config to a file. By hand it looks like this:

```json
{
  "mcpServers": {
    "luma-browser": {
      "command": "node",
      "args": ["<install dir>/resources/app.asar.unpacked/mcp-server.js"],
      "env": { "LUMA_API_PORT": "3000" }
    }
  }
}
```

If you require an API key (**Settings > API & MCP**), the entry LumaBrowser
writes also carries `"LUMA_API_KEY": "<your key>"` in `env`. An entry written
before you turned the requirement on does not have it: connect that agent again
from **Settings > Editors & agents**, or add the line by hand. Until then the
client reports that LumaBrowser needs a key.

The server starts LumaBrowser if it is not running. Tools cover browsing, tabs,
page reading and extraction, image generation and editing (`image_generate`,
`image_edit`, `image_models`), agents, timed tasks, page monitors, and any MCP
servers you have connected to LumaBrowser.

### Remote MCP (claude.ai and other web clients)

With Network Sharing and its web backend on, the same tools are served over
MCP's streamable HTTP transport at `/mcp` on the web backend's address (the
URL you open the browser chat client at, or the public name you proxy to it).
For a claude.ai custom connector, enter:

```
https://<your host>/mcp?key=<API key>
```

- A key is always required here, even when the local API does not require
  one. Only keys from **Settings > API & MCP** work: sharing PINs, paired
  devices and sharing users' access keys are refused, because these tools
  drive the browser, terminal and desktop.
- Clients that can set headers may send the key as `Authorization: Bearer`
  or `x-api-key` instead of `?key=`.
- Only the tools switched on under **Settings > API & MCP** are listed and
  callable; switch off any you do not want a remote client to have.
- Anyone holding the URL with its key controls this PC, so treat it like a
  password and refresh the key if it leaks.

### Agent Client Protocol

`luma acp` speaks the Agent Client Protocol over stdin and stdout, so editors
that host ACP agents (JetBrains Air, Zed) can run your LumaBrowser agents in
their own chat panel. Tool calls show as the editor's own cards with diffs and
command output, and tools that change something ask for permission in the
editor. The work happens in the running LumaBrowser, started hidden when it is
not up.

```sh
luma acp                  # answers as the Code agent
luma acp --agent <name>   # answers as one of your named agents
```

The JetBrains Air entry can be written for you from the same Settings page as
the MCP entry.

### WebDriver and CDP

Both are off by default. Turn them on in Settings, then:

```python
# Selenium (W3C WebDriver), default 127.0.0.1:9515
driver = webdriver.Remote("http://127.0.0.1:9515", options=options)
```

```js
// Puppeteer or Playwright (Chrome DevTools Protocol), default 127.0.0.1:9222
const browser = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222' });
```

Clients only see the tabs automation created, never your own. Either driver can
ask the LLM to resolve a selector that stopped matching.

Bound to 127.0.0.1 they need no key. Bound to anything else, such as 0.0.0.0 to
reach them from another machine, they will not start until you create an API key
in Settings > API & MCP, and every client must then send it: Selenium as
`http://luma:<key>@host:9515`, CDP clients as an `Authorization: Bearer <key>`
header or `?token=<key>` on the URL.

### REST and local model APIs

The full API reference (REST, MCP tools and the OpenAI and Anthropic
compatible local API) lives at [lumabyte.com/apis](https://lumabyte.com/apis).

# BuilderPrompt

`extensions/site-extensions/builder/BuilderPrompt.js`

`BuilderPrompt.build({ site, tab, element, extensions, current })` answers the system prompt of a builder turn,
inside `<site_extension_builder>`:

- What a site extension is and which site this one is for.
- The tab: "THE TAB: tab <id>, showing <url>", the user's own tab that every page tool acts on. Without a tab on
  the site: that nothing can be looked at or tried, and to ask the user to open it.
- The element the user right-clicked (where, text, markup), when the conversation was started on one. The path
  is only a description; the model is told to read the page before choosing a selector.
- The site's existing extensions (id, name, on or off, description, last error), with the one the conversation
  is about (`current`: opened to change, or saved last) marked "change it, do not add another".
- `HOW_IT_RUNS`: CSS before the page is drawn and preferred whenever it is enough; JavaScript once per load after
  the DOM is ready, as an async function body; sites that redraw without loading (delegate events, observe
  mutations); selectors that survive the next visit; no code from elsewhere, no passwords, nothing sent off the
  site.
- `FLOW`: look first, save, check the page, fix by saving again with the same id, never trigger a real submit,
  purchase, send or delete to test, end with two or three sentences and where the extension can be switched off.
  The user can edit the code by hand in the Code editor, so the model is told to read it again before every
  change.

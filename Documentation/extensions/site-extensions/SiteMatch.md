# SiteMatch

`extensions/site-extensions/SiteMatch.js`

Which site a page belongs to and which pages a site extension covers.

## Methods

- `siteOf(url)`: the page's host name, lower case, without a leading `www.`; null for anything that is not an
  `http:` or `https:` page (the app's own pages, files, `about:blank`).
- `normalize(site)`: a site as typed or stored: scheme, path, port and leading `www.` removed; null when what is
  left is not a host name (a space, a wildcard).
- `covers(site, url)`: true when the page's site is `site` or a subdomain of it. `example.com` covers
  `www.example.com` and `mail.example.com`, never `notexample.com`.

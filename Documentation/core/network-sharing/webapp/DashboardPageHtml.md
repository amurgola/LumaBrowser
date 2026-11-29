# DashboardPageHtml

`core/network-sharing/webapp/DashboardPageHtml.js`

The Dashboard page as a sharing client gets it: `core/dashboard/ui/dashboard.html` read as it is on disk, with
`<script type="module" src="/js/dashboard/entry.js"></script>` added before `</head>`. Module scripts run in
document order, so `window.dashboardAPI` exists before the page's own entry runs. Whatever the Dashboard page
becomes, the mirror serves it unchanged apart from that tag.

## Methods

- `new DashboardPageHtml(dashboardUiDir)`; `read()`: the page or null.
- `withShim(html)`: the tag inserted (at the start when the page has no `</head>`).

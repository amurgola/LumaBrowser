# LumaBrowser REST API Guide

The LumaBrowser REST API provides HTTP endpoints for browser automation, extension functionality, and system health monitoring.

## Base URL

By default the API listens on `http://localhost:3000`. You can change the port in **Settings > API & MCP**.

## Health & Info

```
GET /api/health          # Server status and active extensions
GET /api/                # API route index
```

## Browser API (`/api/browser`)

### Tabs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/browser/tabs` | List all open tabs |
| POST | `/api/browser/tabs` | Create a new tab (`{ "url": "..." }`) |
| DELETE | `/api/browser/tabs/:id` | Close a tab |
| PATCH | `/api/browser/tabs/:id` | Navigate / refresh / execute JS |

### Tab Inspection

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/browser/tabs/:id/source` | Get page HTML source |
| GET | `/api/browser/tabs/:id/screenshot` | Capture tab screenshot |
| GET | `/api/browser/tabs/:id/console` | Get console log messages |
| GET | `/api/browser/tabs/:id/network` | Get network activity log |
| GET | `/api/browser/tabs/:id/element` | Get element info by selector |
| GET | `/api/browser/tabs/:id/table` | Extract table data |

### Tab Interaction

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/browser/tabs/:id/click` | Click an element (`{ "selector": "..." }`) |
| POST | `/api/browser/tabs/:id/fill` | Fill form fields (`{ "fields": [...] }`) |
| POST | `/api/browser/tabs/:id/wait` | Wait for element (`{ "selector": "...", "state": "visible" }`) |
| POST | `/api/browser/tabs/:id/scroll` | Scroll the page |
| POST | `/api/browser/tabs/:id/press-key` | Press a keyboard key |
| POST | `/api/browser/tabs/:id/dialog` | Handle a browser dialog |

## Image API (`/api/image`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/image/models` | Installed image models, which can generate and which can edit, the defaults |
| POST | `/api/image/generate` | Generate pictures (`{ "prompt": "...", "width": 1024, "height": 1024, "seed": 1 }`) |
| POST | `/api/image/edit` | Edit a picture (`{ "prompt": "...", "imagePath": "C:/pics/a.png" }` or `"image": "<base64>"`) |

The bodies take the same fields as the `image_generate` and `image_edit` MCP tools (`luma docs tools`). A reply is `{ success, data: { tool, model, images: [{ base64, mime, width, height, seed }], settings, ms, notes, mode? } }`; nothing is saved to disk. A refused call answers 400, no image server 503, a render that ran out of time 504, one another request took over 409. Closing the connection stops the render.

## Extension APIs

Extensions register their own routes under `/api/ext/{extension-id}/`. Check `GET /api/` for the full route map of active extensions.

## Examples

### List tabs
```bash
curl http://localhost:3000/api/browser/tabs
```

### Create a tab
```bash
curl -X POST http://localhost:3000/api/browser/tabs \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com"}'
```

### Execute JavaScript in a tab
```bash
curl -X PATCH http://localhost:3000/api/browser/tabs/1 \
  -H "Content-Type: application/json" \
  -d '{"action": "executeJs", "script": "document.title"}'
```

### Get page source
```bash
curl http://localhost:3000/api/browser/tabs/1/source?type=clean
```

### Generate a picture

```bash
curl -s -X POST http://localhost:3000/api/image/generate -H "Content-Type: application/json" -d '{"prompt": "a red apple on a wooden table", "width": 512, "height": 512}'
```

### Click an element
```bash
curl -X POST http://localhost:3000/api/browser/tabs/1/click \
  -H "Content-Type: application/json" \
  -d '{"selector": "button.submit"}'
```

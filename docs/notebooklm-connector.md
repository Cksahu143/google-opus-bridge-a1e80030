# Google account notebooks (NotebookLM) connector

The Claude connector exposes the user's Google account NotebookLM notebooks as
`notebook.google.*` tools. This page covers how the connector is wired, the
arguments each tool takes, and the failures we have seen.

## How a call travels

```
Claude connector
  -> Lovable server (src/integrations/google/notebooklm-devbox)
  -> Supabase Edge Function notebooklm-proxy   (x-bridge-key auth)
  -> devbox notebook API (~/notebook-api, port 8790)
  -> notebooklm CLI, signed in to the user's Google account
```

The Notebooks page takes the same proxy route, authenticated with the user's
Supabase session. The connector can't use a user session, so it sends the
shared bridge key instead.

## Required configuration

| Where | Name | Value |
| --- | --- | --- |
| Supabase function secrets | `NOTEBOOKLM_BASE_URL` | devbox URL, `http://<devbox-ip>:8790` |
| Supabase function secrets | `NOTEBOOKLM_SERVER_TOKEN` | devbox bearer token (`~/notebook-api/token`) |
| Supabase function secrets | `NOTEBOOKLM_MCP_KEY` | shared bridge key, random, entered at a hidden prompt |
| Lovable runtime secrets | `SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| Lovable runtime secrets | `NOTEBOOKLM_MCP_KEY` | same value as the Supabase secret |

The connector does not read `NOTEBOOKLM_BASE_URL` or `NOTEBOOKLM_SERVER_TOKEN`
from Lovable. Those two are only needed by the Supabase function.

Never paste secret values into chat. Set them through the secrets screens or a
hidden prompt.

## Tools

| Capability | Input | Writes? |
| --- | --- | --- |
| `notebook.google.list` | `{}` | no |
| `notebook.google.get` | `{ notebookId }` | no |
| `notebook.google.ask` | `{ notebookId, question }` | no (creates a chat turn) |
| `notebook.google.create` | `{ title }` | yes |
| `notebook.google.add_source` | see below | yes |

### `notebook.google.add_source`

Every call needs `notebookId` and `type`. `type` must be `"url"` or `"text"`.

URL source:

```json
{ "notebookId": "<id>", "type": "url", "url": "https://example.com/page", "title": "Optional title" }
```

Text source:

```json
{ "notebookId": "<id>", "type": "text", "title": "Optional title", "text": "The body text" }
```

A call that leaves out `type`, or uses other argument names, fails with
`Invalid input`. That failure is in the request, not in the connection.

## Verified results

- `list`, `get`, `ask` and `create` work through the connector.
- `add_source` with `type: "text"` and with `type: "url"` both return
  `Added source: <id>`.
- `ask` on a notebook with a source returns an answer with citations to that source.

## Failure guide

| Symptom | Likely cause | Check |
| --- | --- | --- |
| `Google notebook request failed (403)` | Connector still on old code (calls devbox directly) | Is the proxy branch merged to `main` and Lovable republished? |
| `401` from the proxy | Lovable `NOTEBOOKLM_MCP_KEY` differs from the Supabase secret | Re-enter the same value in both places |
| `503 not_configured` | `SUPABASE_URL` or `NOTEBOOKLM_MCP_KEY` missing in Lovable | Lovable runtime secrets |
| `Invalid input` on `add_source` | Missing `type`, or wrong argument names | Use the format above |
| `Loading…` on Notebooks page | Proxy timeout (546) when the devbox is unreachable | Devbox security group on 8790, `notebook-api` running |

To confirm the devbox received a call, run on the devbox:

```
date -u
sudo journalctl -u notebook-api --since "-5min" --no-pager | tail -15
```

A request that never appears there did not reach the devbox.

## Open items

- Duplicate sources can be added. Nothing in the connector stops it or removes them.
- Steel-based login tools return 402 because the account is out of credits.
- Port 8790 is open to 0.0.0.0/0 on `devbox-sg`. It's protected only by the bearer token.

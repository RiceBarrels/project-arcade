# Discord server changelog

Every change to the real project-arcade Discord server, by any route (MCP, bot, or the owner by hand if the owner wants it recorded). Newest at the top. No tokens, webhook URLs or personal details here.

Entry format:

```
## YYYY-MM-DD HH:MM (time zone)
Approved by: owner, in session 8's terminal: "<owner's exact words>"
Route: MCP (version, write mode) | owner by hand
Batch: <name of the approved list>
Changes:
- <what> : <before> -> <after>
Result: done | partly done (what failed) | rolled back
Checked: <how it was verified, e.g. View Server As Role>
```

## Log

## 2026-10-24 (ET)
Approved by: owner, in session 8's terminal: "弄这个https://mcpservers.org/servers/v-3/discordmcp"; then picked "改掉这一行，不开特权（推荐）" (remove the Message Content line, no privileged intent).
Route: local machine only. **Nothing on the real Discord server changed.** No bot created, no token stored, nothing connected.
Batch: install the posting-bot MCP locally
Changes:
- `~/.local/share/project-arcade-discord-mcp-v3`: none -> clone of `v-3/discordmcp` at commit `39622af`, `npm ci --ignore-scripts`, `npm audit fix --ignore-scripts`, Message Content intent removed from `src/index.ts`, built.
- `~/.config/project-arcade/discord-mcp.json`: none -> Keychain wrapper config (no secret inside), mode 600.
- `mcp-setup.md` rewritten for this MCP; `01`, `07`, `08`, README updated to match.
Result: done
Checked: build passes; with no token, the server exits with "DISCORD_TOKEN environment variable is not set"; with no Keychain item, the config's start-up line stops with "token not found". One `npm audit` finding left (zod, accepted, see `mcp-setup.md` 3.1).

(No changes to the real server yet.)

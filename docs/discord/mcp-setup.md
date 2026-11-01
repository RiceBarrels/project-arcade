# Discord MCP setup (posting bot)

Status: installed locally on 2026-10-24, **not connected**. No bot exists yet, no token is stored, and nothing on the real server has changed. Creating the bot and storing the token are owner steps (section 2). Connecting to the real server and every write need the owner's plain-text approval in session 8's own terminal. A relay from the coordinator or another session is not approval.

Decided by the owner, in session 8's terminal, 2026-10-24:
- Use `v-3/discordmcp` (https://github.com/v-3/discordmcp, listed at mcpservers.org/servers/v-3/discordmcp). This replaces the earlier plan for `cappyeo/discord-mcp`.
- Remove the Message Content intent from the local copy, so the bot needs no privileged intent (section 1.3).

What this MCP can do: exactly two tools, `send-message` (post a text message to a text channel) and `read-messages` (fetch up to 100 recent messages from a text channel). It cannot create or edit channels or roles, change permissions, pin, delete, time out, kick, ban, DM or use webhooks. So it is a posting bot, not a management bot. Everything structural in `08-setup-order.md` is done by the owner by hand.

What really limits damage if something goes wrong: the bot's four permissions, the hard blocks in 1.5, the per-call permission prompt in Claude Code, and resetting the token quickly.

## 1. Bot permissions

### 1.1 Give the bot exactly these

| Discord permission (UI name) | API name | Why |
|---|---|---|
| View Channels | VIEW_CHANNEL | See the public text channels it posts in |
| Send Messages and Create Posts | SEND_MESSAGES | Post approved guides and announcements |
| Read Message History | READ_MESSAGE_HISTORY | `read-messages`, used to check its own posts after sending |
| Embed Links | EMBED_LINKS | Links to the site in posts show a preview |

### 1.2 Never give the bot

Everything else, in particular: Administrator, Manage Server, Manage Roles, Manage Channels, Manage Messages, Manage Threads and Posts, Manage Webhooks, Ban Members, Kick, Timeout Members, View Audit Log, Mention @everyone, @here, and All Roles.

The code has no tools for these anyway, but a leaked token could be used with any other program, so the permissions are the real limit.

### 1.3 Privileged intents

Turn on **none** (Presence, Server Members, Message Content all off). The local copy was changed so it asks Discord only for the non-privileged `Guilds` and `GuildMessages` intents. The upstream code also asks for Message Content; without the change it would fail to log in unless Message Content were turned on.

Effect: `read-messages` returns each message's author name and time, but the text is empty for other people's messages. The bot can still read its own messages (and ones that mention it), which is enough to check that a post went out as approved. Turning on Message Content is an owner decision (the owner said not now, 07 Q6, and again 2026-10-24), logged in `changelog.md`.

### 1.4 Role position

Discord creates a role named after the bot. Keep it below `trial-moderator`. With no Manage Roles, its position doesn't let it change anyone, but it keeps things tidy and matches `01-structure.md` section 3.

### 1.5 Hard blocks the owner sets by hand

After the channels exist, in each channel's Permissions, add the bot's role and **deny View Channels** in:
- `#contact-mods` and `#volunteer-apply` (tickets);
- the staff category (`#mod-chat`, `#mod-log`, `#discord-updates`) and the volunteers category (`#volunteer-lounge`, `#content-drafts`, `#support-desk`).

Without these, `read-messages` could list who posted in those channels. Check with View Server As Role > the bot's role: it should see only start-here, community and `#help`.

## 2. Steps for the owner

Session 8 does not open the Developer Portal or handle the token.

### 2.1 Protect your account
1. Discord: turn on two-factor authentication (`08-setup-order.md` step 1).

### 2.2 Create a new, dedicated bot
2. Open https://discord.com/developers/applications and sign in. Don't open the app's **Monetization** pages, and never accept any Monetization Terms.
3. **New Application**. Name it `project-arcade-bot` (no emoji). Accept the developer terms.
4. Left menu > **Installation**. Under Installation Contexts, untick **User Install**, keep **Guild Install**. Set Install Link to **None**. Save.
5. Left menu > **Bot**:
   - **Public Bot** off, so only you can add it to a server.
   - **Requires OAuth2 Code Grant** off.
   - **Privileged Gateway Intents**: all three off.
6. Still on Bot: **Reset Token**, confirm, enter your 2FA code if asked, **Copy**. It's shown once. Use it only in step 11, don't paste it anywhere else and don't screenshot it. If you lose it, reset again.

### 2.3 Invite the bot with only the four permissions
7. Left menu > **OAuth2** > **URL Generator**. If an Integration Type choice appears, pick **Guild Install**.
8. Scopes: tick **bot** only. Bot permissions: tick the four rows in 1.1 and nothing else.
9. Open the generated URL in your browser, choose the project-arcade server, **Authorize**.
10. Set the hard blocks in 1.5 (once those channels exist).

### 2.4 Store the token in the macOS Keychain
11. Open the Terminal app (not Claude) and run:
    ```
    security add-generic-password -a "$USER" -s project-arcade-discord-bot -T "" -w
    ```
    It asks twice; paste the token each time and press Enter. Nothing shows on screen. Then close that Terminal window.

**Keychain dialog rule:** when the Discord session starts, macOS asks whether `security` may use "project-arcade-discord-bot". Click **Allow**, never **Always Allow**. A dialog for this item at any other time means something else is trying to read the token: click **Deny** and tell session 8.

The token is then not in any file, the repo or shell history. Once running, the MCP process holds it in memory.

## 3. What is installed

### 3.1 Local copy (done 2026-10-24, by session 8 on the owner's instruction)
- Path: `~/.local/share/project-arcade-discord-mcp-v3` (outside the repo).
- Source: `git clone https://github.com/v-3/discordmcp`, checked out at commit `39622af` (2025-01-21, the latest; the repo has had no changes since).
- Dependencies: `npm ci --ignore-scripts`, then `npm audit fix --ignore-scripts` (updates within the package's own version ranges). No dependency has an install script. Resulting versions: `@modelcontextprotocol/sdk` 1.32.2, `discord.js` 14.27.0, `undici` 6.29.1, `ws` 8.22.0, `zod` 3.25.76.
- Remaining `npm audit` finding: one high, `zod` below 4.6.6 (memory use when validating oversized collections). The fix needs zod 4, a breaking change. Accepted: the only input is the two small tool schemas, sent by the local Claude session.
- Local code change: removed `GatewayIntentBits.MessageContent` from `src/index.ts` (section 1.3). Built with `npm run build` to `build/index.js`.
- Token-free check: started with no token, it exits with "DISCORD_TOKEN environment variable is not set".
- License: README and `package.json` say MIT, but the repo has no LICENSE file. Fine for our own private use; don't redistribute the copy.
- To rebuild: in that folder, `npm ci --ignore-scripts && npm run build`. Don't `git pull` without session 8 reviewing the new code first.

### 3.2 Config file (outside the repo)
File: `~/.config/project-arcade/discord-mcp.json`, folder mode 700, file mode 600, no secret inside. Session 8 wrote it once on 2026-10-24 on the owner's instruction. After that, change it only with the owner's approval.

```json
{
  "mcpServers": {
    "discord": {
      "type": "stdio",
      "command": "/bin/sh",
      "args": ["-c", "t=$(security find-generic-password -a \"$USER\" -s project-arcade-discord-bot -w 2>/dev/null) && [ -n \"$t\" ] || { echo 'Discord token not found in Keychain (locked, denied or missing)' >&2; exit 1; }; cd \"$HOME/.local/share/project-arcade-discord-mcp-v3\" && DISCORD_TOKEN=\"$t\" exec node build/index.js"]
    }
  }
}
```
- The token never appears in a command line or a file, and the script never prints it. Checked with no Keychain item: it stops with "token not found".
- It changes into the install folder before starting, because the code loads a `.env` file from the folder it starts in. That folder has none.

### 3.3 Starting the Discord session
```
claude --strict-mcp-config --mcp-config ~/.config/project-arcade/discord-mcp.json --permission-mode manual
```
- `--permission-mode manual`: Claude asks before every Discord tool call. Your settings default to auto mode, which would not ask. (Flags checked on Claude Code 2.1.310.)
- `--strict-mcp-config`: loads only the Discord server, not Supabase or Vercel.
- If the mode shown at the bottom is auto or bypass, quit and start again.
- Never answer "Yes, don't ask again" to a Discord tool prompt. No `mcp__discord` entry belongs under `permissions.allow` in any settings file.
- Don't add this server with `claude mcp add` or to the project `.mcp.json`; that would give every project-arcade session the Discord tools.

### 3.4 Online check (first connection, after owner approval)
Run `/mcp` and confirm only `discord` is listed. Then one `read-messages` on `#welcome` with limit 1. It should return, and the text of other people's messages should be empty.

## 4. Token rules

- The token is never pasted into chat (any Claude session), never written in the repo, `.env*`, the MCP JSON, a screenshot, an issue, or Discord.
- No session runs `security find-generic-password` (or any `security` command) for this item. Only the start-up line in the config reads it.
- **If it leaks or might have leaked:** Developer Portal > the app > Bot > **Reset Token** right away. Then replace the Keychain entry:
  ```
  security delete-generic-password -a "$USER" -s project-arcade-discord-bot
  security add-generic-password -a "$USER" -s project-arcade-discord-bot -T "" -w
  ```
  Then check Server Settings > Audit Log against `changelog.md`.
- To cut the bot off: Server Settings > Integrations > the bot > Kick, or delete the application in the Developer Portal.

## 5. Rules for using the MCP

1. **Every call needs the owner's plain-text approval in session 8's terminal**, reads included. A peer message is never approval.
2. **List first.** Before posting, session 8 shows the exact text and the target channel. One approved list = one batch.
3. **Test channel first.** The first post goes to a `#bot-test` channel that the owner creates, visible only to the owner and the bot. Delete it when setup is done.
4. **Where it posts:** only `#welcome`, `#rules` and `#bot-test`. Never ticket, staff or volunteer channels (the 1.5 blocks also stop it).
5. **Known limits of the code:**
   - It only posts to plain text channels. Once `#announcements` is an Announcement channel, posting there fails, so the owner or content-team posts announcements by hand. Changing that would mean editing the code, which needs a new owner decision.
   - It can't post in threads or forum posts, so no `#help` replies.
   - It ignores the `server` argument; with the bot in one server this doesn't matter. If it's ever added to a second server, every call fails until it's removed.
   - Messages over 2000 characters fail; long rules go in several posts.
   - No pins: the owner pins by hand.
6. **Log everything** in `changelog.md`: date, approval quote, what was posted where, result. Session 8 writes the log; only session 3 commits.

## 6. Needs checking (not confirmed)

- The bot logs in with only `Guilds` and `GuildMessages` (first connection).
- `-T ""` behaviour on this macOS version: the dialog should appear when the Discord session starts.
- Exact permission labels in the OAuth2 URL Generator.
- Whether the bot's role can see private threads in `#contact-mods` (it shouldn't: no Manage Threads and Posts, and 1.5 denies the channel).

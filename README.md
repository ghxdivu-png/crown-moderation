# 🛡️ Guardian — Discord Moderation Bot

A professional, production-ready Discord moderation bot built with **discord.js v14** and **TypeScript**.

---

## ✨ Features

### General Commands
| Command | Description |
|---|---|
| `/ping` | Bot latency & WebSocket ping |
| `/help` | Full command list |
| `/botinfo` | Bot stats (uptime, memory, servers) |
| `/serverinfo` | Server details |
| `/userinfo [user]` | User profile & roles |
| `/avatar [user]` | Full-size avatar |

### Moderation Commands
| Command | Description |
|---|---|
| `/ban <user> [reason] [delete_days]` | Ban a member |
| `/unban <user_id> [reason]` | Unban a user by ID |
| `/kick <user> [reason]` | Kick a member |
| `/timeout <user> <duration> [reason]` | Timeout a member |
| `/untimeout <user> [reason]` | Remove a timeout |
| `/warn <user> <reason>` | Warn a member (persistent) |
| `/warnings <user>` | View a member's warnings |
| `/clearwarnings <user>` | Clear all warnings |
| `/purge <amount> [user]` | Bulk delete messages |
| `/lock [channel] [reason]` | Lock a channel |
| `/unlock [channel] [reason]` | Unlock a channel |
| `/slowmode <seconds> [channel]` | Set channel slowmode |
| `/nickname <user> [nickname]` | Set / clear nickname |
| `/role add <user> <role>` | Add a role |
| `/role remove <user> <role>` | Remove a role |
| `/say <message> [channel]` | Send a message as the bot |
| `/embed` | Interactive embed builder |

### Interactive Embed Builder (`/embed`)
- Set title, description, color (hex or named), author, footer
- Set thumbnail and image URLs
- Toggle timestamp
- Add up to 25 inline/block fields
- Live preview while building
- One-click "Send Embed" to channel

### Logging
Automatically logs to your log channel:
- 🔨 Ban / ✅ Unban / 👢 Kick
- ⏰ Timeout / Timeout Removed
- ⚠️ Warn
- 🗑️ Message Delete
- ✏️ Message Edit
- 📥 Member Join / 📤 Member Leave

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- pnpm (`npm install -g pnpm`)
- A Discord bot with the following intents enabled in the [Developer Portal](https://discord.com/developers/applications):
  - `GUILD_MEMBERS`
  - `GUILD_MESSAGES`
  - `GUILD_MODERATION`
  - `MESSAGE_CONTENT`

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd guardian-bot
pnpm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```
Edit `.env`:
```env
TOKEN=your_bot_token
CLIENT_ID=your_client_id
GUILD_ID=your_guild_id
LOG_CHANNEL_ID=your_log_channel_id   # optional
```

### 3. Deploy Slash Commands
```bash
pnpm build
pnpm deploy
```

### 4. Start the Bot
```bash
pnpm start
```

---

## 🚂 Railway Deployment

1. Push this repo to GitHub
2. Create a new Railway project → **Deploy from GitHub repo**
3. Add environment variables in Railway's **Variables** tab:
   - `TOKEN`
   - `CLIENT_ID`
   - `GUILD_ID`
   - `LOG_CHANNEL_ID` _(optional)_
4. Railway auto-detects `nixpacks.toml` and runs:
   - **Install:** `pnpm install --frozen-lockfile`
   - **Build:** `pnpm build`
   - **Start:** `pnpm start`
5. Deploy slash commands once (run locally or in a Railway one-off command):
   ```bash
   pnpm deploy
   ```

> **Note:** Warnings are stored in `data/warnings.json`. On Railway, this file is ephemeral (lost on redeploy). For persistence, attach a Railway Volume or switch to a database.

---

## 📁 Project Structure

```
src/
├── commands/
│   ├── general/           # ping, help, botinfo, serverinfo, userinfo, avatar
│   └── moderation/        # ban, unban, kick, timeout, untimeout, warn,
│                          # warnings, clearwarnings, purge, lock, unlock,
│                          # slowmode, nickname, role, say, embed
├── events/
│   ├── ready.ts
│   ├── interactionCreate.ts   # routes all interactions (commands, modals, menus, buttons)
│   ├── guildMemberAdd.ts
│   ├── guildMemberRemove.ts
│   ├── messageDelete.ts
│   └── messageUpdate.ts
├── handlers/
│   ├── commandHandler.ts      # auto-loads all commands
│   ├── eventHandler.ts        # auto-loads all events
│   └── deployCommands.ts      # deploys slash commands to Discord
├── utils/
│   ├── embeds.ts              # embed helpers (success, error, warning, log)
│   ├── embedBuilder.ts        # interactive embed builder state & UI
│   ├── logger.ts              # console + Discord channel logging
│   ├── permissions.ts         # permission & hierarchy checks
│   └── warnings.ts            # warning storage (JSON file)
├── config/
│   └── config.ts              # env vars + color/emoji constants
├── types/
│   └── index.ts               # TypeScript interfaces
└── index.ts                   # entry point
```

---

## 🔧 Scripts

| Script | Description |
|---|---|
| `pnpm build` | Compile TypeScript to `dist/` |
| `pnpm start` | Run the compiled bot |
| `pnpm deploy` | Deploy slash commands to your guild |
| `pnpm lint` | TypeScript type-check |

---

## 🛡️ Permissions

Guardian enforces a proper permission hierarchy:
- Moderators cannot act on members with equal or higher roles
- Bot checks its own role position before attempting actions
- All moderation commands require Discord's built-in permission flags
- Beautiful error embeds for every failure case

---

## 📝 License

MIT

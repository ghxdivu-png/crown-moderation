import "dotenv/config";

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config = {
  token: requireEnv("TOKEN"),
  clientId: requireEnv("CLIENT_ID"),
  guildId: requireEnv("GUILD_ID"),
  logChannelId: process.env["LOG_CHANNEL_ID"] ?? null,
  isDevelopment: process.env["NODE_ENV"] !== "production",
} as const;

export const Colors = {
  primary: 0x5865f2,   // Discord blurple
  success: 0x57f287,   // Discord green
  warning: 0xfee75c,   // Discord yellow
  error: 0xed4245,     // Discord red
  info: 0x00b0f4,      // Discord cyan
  neutral: 0x2b2d31,   // Discord dark
} as const;

export const Emojis = {
  success: "✅",
  error: "❌",
  warning: "⚠️",
  info: "ℹ️",
  ban: "🔨",
  kick: "👢",
  timeout: "⏰",
  warn: "⚠️",
  shield: "🛡️",
  lock: "🔒",
  unlock: "🔓",
  trash: "🗑️",
  pencil: "✏️",
  clock: "🕐",
  ping: "🏓",
  robot: "🤖",
  server: "🖥️",
  user: "👤",
  avatar: "🖼️",
} as const;

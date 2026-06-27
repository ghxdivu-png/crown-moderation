import { Client, TextChannel, EmbedBuilder } from "discord.js";
import { config } from "../config/config.js";

export function logToConsole(level: "info" | "warn" | "error", message: string): void {
  const timestamp = new Date().toISOString();
  const prefix = { info: "[INFO]", warn: "[WARN]", error: "[ERROR]" }[level];
  console.log(`${timestamp} ${prefix} ${message}`);
}

export async function sendLog(client: Client, embed: EmbedBuilder): Promise<void> {
  if (!config.logChannelId) return;

  try {
    const channel = await client.channels.fetch(config.logChannelId);
    if (!channel || !(channel instanceof TextChannel)) return;
    await channel.send({ embeds: [embed] });
  } catch (error) {
    logToConsole("error", `Failed to send log: ${error}`);
  }
}

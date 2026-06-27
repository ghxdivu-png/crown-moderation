import "dotenv/config";
import { Client, GatewayIntentBits, Partials, Collection } from "discord.js";
import { ExtendedClient } from "./types/index.js";
import { loadCommands } from "./handlers/commandHandler.js";
import { loadEvents } from "./handlers/eventHandler.js";
import { config } from "./config/config.js";
import { logToConsole } from "./utils/logger.js";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember],
}) as ExtendedClient;

client.commands = new Collection();

(async () => {
  try {
    await loadCommands(client);
    await loadEvents(client);
    await client.login(config.token);
  } catch (error) {
    logToConsole("error", `Fatal startup error: ${error}`);
    process.exit(1);
  }
})();

process.on("unhandledRejection", (error) => {
  logToConsole("error", `Unhandled rejection: ${error}`);
});

process.on("uncaughtException", (error) => {
  logToConsole("error", `Uncaught exception: ${error}`);
  process.exit(1);
});

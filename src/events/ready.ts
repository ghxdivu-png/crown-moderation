import { Client, ActivityType } from "discord.js";
import { BotEvent } from "../types/index.js";
import { logToConsole } from "../utils/logger.js";

const event: BotEvent = {
  name: "ready",
  once: true,
  execute(client: Client): void {
    if (!client.user) return;
    logToConsole("info", `Guardian is online as ${client.user.tag}`);
    logToConsole("info", `Serving ${client.guilds.cache.size} guild(s)`);

    client.user.setPresence({
      activities: [
        {
          name: "over the server",
          type: ActivityType.Watching,
        },
      ],
      status: "online",
    });
  },
};

export default event;

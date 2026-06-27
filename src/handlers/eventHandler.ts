import fs from "fs";
import path from "path";
import { ExtendedClient, BotEvent } from "../types/index.js";
import { logToConsole } from "../utils/logger.js";

export async function loadEvents(client: ExtendedClient): Promise<void> {
  const eventsPath = path.join(__dirname, "..", "events");
  const files = fs.readdirSync(eventsPath).filter((f) => f.endsWith(".js"));

  let loaded = 0;

  for (const file of files) {
    const filePath = path.join(eventsPath, file);
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const module = require(filePath) as { default?: BotEvent } & BotEvent;
      const event: BotEvent = module.default ?? module;

      if (!event.name || !event.execute) {
        logToConsole("warn", `Event at ${filePath} is missing name or execute.`);
        continue;
      }

      if (event.once) {
        client.once(event.name, (...args) => void event.execute(...args));
      } else {
        client.on(event.name, (...args) => void event.execute(...args));
      }

      loaded++;
    } catch (error) {
      logToConsole("error", `Failed to load event ${file}: ${error}`);
    }
  }

  logToConsole("info", `Loaded ${loaded} events.`);
}

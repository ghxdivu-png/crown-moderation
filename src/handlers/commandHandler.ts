import fs from "fs";
import path from "path";
import { Collection } from "discord.js";
import { Command, ExtendedClient } from "../types/index.js";
import { logToConsole } from "../utils/logger.js";

export async function loadCommands(client: ExtendedClient): Promise<void> {
  client.commands = new Collection<string, Command>();

  const commandsPath = path.join(__dirname, "..", "commands");
  const categories = fs.readdirSync(commandsPath);

  let loaded = 0;

  for (const category of categories) {
    const categoryPath = path.join(commandsPath, category);
    const stat = fs.statSync(categoryPath);
    if (!stat.isDirectory()) continue;

    const files = fs.readdirSync(categoryPath).filter((f) => f.endsWith(".js"));

    for (const file of files) {
      const filePath = path.join(categoryPath, file);
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const module = require(filePath) as { default?: Command } & Command;
        const command: Command = module.default ?? module;

        if (!command.data || !command.execute) {
          logToConsole("warn", `Command at ${filePath} is missing data or execute.`);
          continue;
        }

        client.commands.set(command.data.name, command);
        loaded++;
      } catch (error) {
        logToConsole("error", `Failed to load command ${file}: ${error}`);
      }
    }
  }

  logToConsole("info", `Loaded ${loaded} commands.`);
}

import "dotenv/config";
import fs from "fs";
import path from "path";
import { REST, Routes, SlashCommandBuilder } from "discord.js";
import { config } from "../config/config.js";
import { logToConsole } from "../utils/logger.js";
import { Command } from "../types/index.js";

const commands: ReturnType<SlashCommandBuilder["toJSON"]>[] = [];
const commandsPath = path.join(__dirname, "..", "commands");
const categories = fs.readdirSync(commandsPath);

for (const category of categories) {
  const categoryPath = path.join(commandsPath, category);
  if (!fs.statSync(categoryPath).isDirectory()) continue;
  const files = fs.readdirSync(categoryPath).filter((f) => f.endsWith(".js"));

  for (const file of files) {
    const filePath = path.join(categoryPath, file);
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const module = require(filePath) as { default?: Command } & Command;
    const command: Command = module.default ?? module;
    if (command.data) {
      commands.push(command.data.toJSON());
    }
  }
}

const rest = new REST().setToken(config.token);

(async () => {
  try {
    logToConsole("info", `Deploying ${commands.length} slash commands to guild ${config.guildId}…`);

    await rest.put(Routes.applicationGuildCommands(config.clientId, config.guildId), {
      body: commands,
    });

    logToConsole("info", "Slash commands deployed successfully.");
  } catch (error) {
    logToConsole("error", `Failed to deploy commands: ${error}`);
    process.exit(1);
  }
})();

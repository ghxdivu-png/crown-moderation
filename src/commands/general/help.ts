import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { Command } from "../../types/index.js";
import { Colors } from "../../config/config.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("View all available commands and their descriptions"),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const embed = new EmbedBuilder()
      .setColor(Colors.primary)
      .setTitle("🛡️ Guardian — Command List")
      .setDescription("Here's everything Guardian can do.")
      .addFields(
        {
          name: "📋 General",
          value: [
            "`/ping` — Check bot latency",
            "`/help` — Show this menu",
            "`/botinfo` — Bot statistics",
            "`/serverinfo` — Server information",
            "`/userinfo [user]` — View a user's info",
            "`/avatar [user]` — Get a user's avatar",
          ].join("\n"),
          inline: false,
        },
        {
          name: "🔨 Moderation",
          value: [
            "`/ban <user> [reason]` — Ban a member",
            "`/unban <user_id> [reason]` — Unban a user",
            "`/kick <user> [reason]` — Kick a member",
            "`/timeout <user> <duration> [reason]` — Timeout a member",
            "`/untimeout <user> [reason]` — Remove a timeout",
            "`/warn <user> <reason>` — Warn a member",
            "`/warnings <user>` — View a member's warnings",
            "`/clearwarnings <user>` — Clear all warnings",
            "`/purge <amount>` — Delete messages",
            "`/lock [channel]` — Lock a channel",
            "`/unlock [channel]` — Unlock a channel",
            "`/slowmode <seconds>` — Set slowmode",
            "`/nickname <user> [nick]` — Set/clear nickname",
            "`/role add|remove <user> <role>` — Manage roles",
            "`/say <message>` — Send a message as bot",
            "`/embed` — Interactive embed builder",
          ].join("\n"),
          inline: false,
        }
      )
      .setFooter({ text: "Moderation commands require appropriate permissions." })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};

export default command;

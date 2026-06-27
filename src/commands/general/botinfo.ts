import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  version as djsVersion,
} from "discord.js";
import { Command } from "../../types/index.js";
import { Colors } from "../../config/config.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("botinfo")
    .setDescription("View statistics and information about Guardian"),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const client = interaction.client;
    const uptime = process.uptime();
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);

    const memUsage = process.memoryUsage();
    const memMB = (memUsage.heapUsed / 1024 / 1024).toFixed(1);

    const embed = new EmbedBuilder()
      .setColor(Colors.primary)
      .setTitle("🤖 Guardian — Bot Info")
      .setThumbnail(client.user?.displayAvatarURL({ size: 256 }) ?? null)
      .addFields(
        { name: "🏷️ Bot Tag", value: `\`${client.user?.tag}\``, inline: true },
        { name: "🆔 Client ID", value: `\`${client.user?.id}\``, inline: true },
        { name: "📡 Ping", value: `\`${client.ws.ping}ms\``, inline: true },
        {
          name: "⏱️ Uptime",
          value: `\`${days}d ${hours}h ${minutes}m ${seconds}s\``,
          inline: true,
        },
        { name: "🖥️ Servers", value: `\`${client.guilds.cache.size}\``, inline: true },
        { name: "👥 Users", value: `\`${client.users.cache.size}\``, inline: true },
        { name: "📦 discord.js", value: `\`v${djsVersion}\``, inline: true },
        { name: "🟢 Node.js", value: `\`${process.version}\``, inline: true },
        { name: "💾 Memory", value: `\`${memMB} MB\``, inline: true }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};

export default command;

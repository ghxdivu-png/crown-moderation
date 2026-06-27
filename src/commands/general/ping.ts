import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { Command } from "../../types/index.js";
import { primaryEmbed } from "../../utils/embeds.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check the bot's latency and API response time"),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const sent = await interaction.reply({
      embeds: [primaryEmbed("🏓 Pinging…", "Measuring latency…")],
      fetchReply: true,
    });

    const roundtrip = sent.createdTimestamp - interaction.createdTimestamp;
    const wsLatency = interaction.client.ws.ping;

    const embed = primaryEmbed(
      "🏓 Pong!",
      [
        `**Roundtrip:** \`${roundtrip}ms\``,
        `**WebSocket:** \`${wsLatency}ms\``,
      ].join("\n")
    );

    await interaction.editReply({ embeds: [embed] });
  },
};

export default command;

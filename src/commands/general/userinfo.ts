import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  GuildMember,
} from "discord.js";
import { Command } from "../../types/index.js";
import { Colors } from "../../config/config.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("View detailed information about a user")
    .addUserOption((o) =>
      o.setName("user").setDescription("The user to inspect (defaults to you)").setRequired(false)
    ),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const target = interaction.options.getMember("user") as GuildMember | null ?? interaction.member as GuildMember;

    const user = target.user;
    await user.fetch(true); // fetch with banner

    const roles = target.roles.cache
      .filter((r) => r.id !== interaction.guildId)
      .sort((a, b) => b.position - a.position)
      .map((r) => r.toString());

    const embed = new EmbedBuilder()
      .setColor(target.displayColor || Colors.primary)
      .setTitle(`👤 ${user.tag}`)
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: "🆔 User ID", value: `\`${user.id}\``, inline: true },
        { name: "🏷️ Display Name", value: target.displayName, inline: true },
        { name: "🤖 Bot?", value: user.bot ? "Yes" : "No", inline: true },
        {
          name: "📅 Account Created",
          value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>\n(<t:${Math.floor(user.createdTimestamp / 1000)}:R>)`,
          inline: true,
        },
        {
          name: "📥 Joined Server",
          value: target.joinedTimestamp
            ? `<t:${Math.floor(target.joinedTimestamp / 1000)}:F>\n(<t:${Math.floor(target.joinedTimestamp / 1000)}:R>)`
            : "Unknown",
          inline: true,
        },
        {
          name: `🎭 Roles [${roles.length}]`,
          value: roles.length ? roles.slice(0, 10).join(" ") + (roles.length > 10 ? ` +${roles.length - 10} more` : "") : "None",
          inline: false,
        }
      )
      .setTimestamp();

    if (user.bannerURL()) {
      embed.setImage(user.bannerURL({ size: 1024 }) ?? null);
    }

    await interaction.reply({ embeds: [embed] });
  },
};

export default command;

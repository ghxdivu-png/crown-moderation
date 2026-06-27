import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  GuildVerificationLevel,
  GuildExplicitContentFilter,
} from "discord.js";
import { Command } from "../../types/index.js";
import { Colors } from "../../config/config.js";

const verificationLabels: Record<GuildVerificationLevel, string> = {
  [GuildVerificationLevel.None]: "None",
  [GuildVerificationLevel.Low]: "Low",
  [GuildVerificationLevel.Medium]: "Medium",
  [GuildVerificationLevel.High]: "High",
  [GuildVerificationLevel.VeryHigh]: "Highest",
};

const filterLabels: Record<GuildExplicitContentFilter, string> = {
  [GuildExplicitContentFilter.Disabled]: "Disabled",
  [GuildExplicitContentFilter.MembersWithoutRoles]: "No-role members",
  [GuildExplicitContentFilter.AllMembers]: "All members",
};

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("serverinfo")
    .setDescription("View detailed information about this server"),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const guild = interaction.guild;
    if (!guild) {
      await interaction.reply({ content: "This command can only be used in a server.", ephemeral: true });
      return;
    }

    await guild.fetch();
    const owner = await guild.fetchOwner();

    const channels = guild.channels.cache;
    const textCount = channels.filter((c) => c.isTextBased()).size;
    const voiceCount = channels.filter((c) => c.isVoiceBased()).size;

    const embed = new EmbedBuilder()
      .setColor(Colors.primary)
      .setTitle(`🖥️ ${guild.name}`)
      .setThumbnail(guild.iconURL({ size: 256 }) ?? null)
      .addFields(
        { name: "🆔 Server ID", value: `\`${guild.id}\``, inline: true },
        { name: "👑 Owner", value: `${owner.user.tag}`, inline: true },
        { name: "📅 Created", value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
        { name: "👥 Members", value: `\`${guild.memberCount}\``, inline: true },
        { name: "🎭 Roles", value: `\`${guild.roles.cache.size}\``, inline: true },
        { name: "😀 Emojis", value: `\`${guild.emojis.cache.size}\``, inline: true },
        { name: "💬 Text Channels", value: `\`${textCount}\``, inline: true },
        { name: "🔊 Voice Channels", value: `\`${voiceCount}\``, inline: true },
        { name: "🚀 Boosts", value: `\`${guild.premiumSubscriptionCount ?? 0}\` (Tier ${guild.premiumTier})`, inline: true },
        { name: "🔒 Verification", value: verificationLabels[guild.verificationLevel], inline: true },
        { name: "🛡️ Content Filter", value: filterLabels[guild.explicitContentFilter], inline: true }
      )
      .setTimestamp();

    if (guild.bannerURL()) {
      embed.setImage(guild.bannerURL({ size: 1024 }) ?? null);
    }

    await interaction.reply({ embeds: [embed] });
  },
};

export default command;

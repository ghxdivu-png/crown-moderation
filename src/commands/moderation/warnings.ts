import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  GuildMember,
  EmbedBuilder,
  PermissionFlagsBits,
} from "discord.js";
import { Command } from "../../types/index.js";
import { permissionErrorEmbed, memberNotFoundEmbed } from "../../utils/embeds.js";
import { hasPermission } from "../../utils/permissions.js";
import { getWarnings } from "../../utils/warnings.js";
import { Colors } from "../../config/config.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("warnings")
    .setDescription("View all warnings for a member")
    .addUserOption((o) =>
      o.setName("user").setDescription("The member to check").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const moderator = interaction.member as GuildMember;
    const target = interaction.options.getMember("user") as GuildMember | null;

    if (!hasPermission(moderator, PermissionFlagsBits.ModerateMembers)) {
      await interaction.reply({ embeds: [permissionErrorEmbed()], ephemeral: true });
      return;
    }
    if (!target) {
      await interaction.reply({ embeds: [memberNotFoundEmbed()], ephemeral: true });
      return;
    }

    const warnings = getWarnings(interaction.guildId!, target.id);

    if (warnings.length === 0) {
      await interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(Colors.success)
            .setTitle("✅ No Warnings")
            .setDescription(`${target.user.tag} has no warnings.`)
            .setTimestamp(),
        ],
      });
      return;
    }

    const lines = warnings.map((w, i) => {
      const date = `<t:${Math.floor(w.timestamp / 1000)}:R>`;
      return `**#${i + 1}** — ${date}\n📋 **Reason:** ${w.reason}\n🆔 ID: \`${w.id}\``;
    });

    const embed = new EmbedBuilder()
      .setColor(Colors.warning)
      .setTitle(`⚠️ Warnings for ${target.user.tag}`)
      .setDescription(lines.slice(0, 10).join("\n\n"))
      .setFooter({ text: `Total: ${warnings.length} warning(s)` })
      .setThumbnail(target.user.displayAvatarURL({ size: 128 }))
      .setTimestamp();

    if (warnings.length > 10) {
      embed.setDescription(
        lines.slice(0, 10).join("\n\n") + `\n\n_...and ${warnings.length - 10} more._`
      );
    }

    await interaction.reply({ embeds: [embed] });
  },
};

export default command;

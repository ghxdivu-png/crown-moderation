import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  GuildMember,
  PermissionFlagsBits,
} from "discord.js";
import { Command } from "../../types/index.js";
import {
  successEmbed,
  errorEmbed,
  permissionErrorEmbed,
  memberNotFoundEmbed,
  moderationLogEmbed,
} from "../../utils/embeds.js";
import { hasPermission, canModerate } from "../../utils/permissions.js";
import { addWarning } from "../../utils/warnings.js";
import { sendLog } from "../../utils/logger.js";
import { Colors } from "../../config/config.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Warn a member")
    .addUserOption((o) =>
      o.setName("user").setDescription("The member to warn").setRequired(true)
    )
    .addStringOption((o) =>
      o.setName("reason").setDescription("Reason for the warning").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const moderator = interaction.member as GuildMember;
    const target = interaction.options.getMember("user") as GuildMember | null;
    const reason = interaction.options.getString("reason", true);

    if (!hasPermission(moderator, PermissionFlagsBits.ModerateMembers)) {
      await interaction.reply({ embeds: [permissionErrorEmbed()], ephemeral: true });
      return;
    }
    if (!target) {
      await interaction.reply({ embeds: [memberNotFoundEmbed()], ephemeral: true });
      return;
    }
    if (target.id === moderator.id) {
      await interaction.reply({ embeds: [errorEmbed("Invalid Target", "You cannot warn yourself.")], ephemeral: true });
      return;
    }

    const modCheck = canModerate(moderator, target);
    if (!modCheck.can) {
      await interaction.reply({ embeds: [errorEmbed("Cannot Moderate", modCheck.reason!)], ephemeral: true });
      return;
    }

    const warning = addWarning(interaction.guildId!, target.id, moderator.id, reason);

    await target.send({
      embeds: [
        errorEmbed(
          `Warning Received in ${interaction.guild!.name}`,
          `**Reason:** ${reason}\n**Warning ID:** \`${warning.id}\``
        ),
      ],
    }).catch(() => null);

    await interaction.reply({
      embeds: [
        successEmbed(
          "Member Warned",
          `${target.user.tag} has been warned.\n**Reason:** ${reason}\n**Warning ID:** \`${warning.id}\``
        ),
      ],
    });

    const logEmbed = moderationLogEmbed("Member Warned", Colors.warning, "⚠️", target, moderator.user, reason, {
      "🆔 Warning ID": `\`${warning.id}\``,
    });
    await sendLog(interaction.client, logEmbed);
  },
};

export default command;

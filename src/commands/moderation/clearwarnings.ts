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
} from "../../utils/embeds.js";
import { hasPermission, canModerate } from "../../utils/permissions.js";
import { clearWarnings } from "../../utils/warnings.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("clearwarnings")
    .setDescription("Clear all warnings for a member")
    .addUserOption((o) =>
      o.setName("user").setDescription("The member whose warnings to clear").setRequired(true)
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

    const modCheck = canModerate(moderator, target);
    if (!modCheck.can) {
      await interaction.reply({ embeds: [errorEmbed("Cannot Moderate", modCheck.reason!)], ephemeral: true });
      return;
    }

    const count = clearWarnings(interaction.guildId!, target.id);

    if (count === 0) {
      await interaction.reply({
        embeds: [errorEmbed("No Warnings", `${target.user.tag} has no warnings to clear.`)],
        ephemeral: true,
      });
      return;
    }

    await interaction.reply({
      embeds: [
        successEmbed(
          "Warnings Cleared",
          `Cleared **${count}** warning(s) from ${target.user.tag}.`
        ),
      ],
    });
  },
};

export default command;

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

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("nickname")
    .setDescription("Set or clear a member's server nickname")
    .addUserOption((o) =>
      o.setName("user").setDescription("The member to rename").setRequired(true)
    )
    .addStringOption((o) =>
      o
        .setName("nickname")
        .setDescription("New nickname (leave blank to clear)")
        .setMaxLength(32)
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const moderator = interaction.member as GuildMember;
    const target = interaction.options.getMember("user") as GuildMember | null;
    const nickname = interaction.options.getString("nickname");

    if (!hasPermission(moderator, PermissionFlagsBits.ManageNicknames)) {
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

    if (target.id === interaction.guild!.ownerId) {
      await interaction.reply({
        embeds: [errorEmbed("Cannot Modify", "You cannot change the server owner's nickname.")],
        ephemeral: true,
      });
      return;
    }

    if (!target.manageable) {
      await interaction.reply({
        embeds: [errorEmbed("No Permission", "I cannot manage this member's nickname — they may have a higher role than me.")],
        ephemeral: true,
      });
      return;
    }

    try {
      const old = target.displayName;
      await target.setNickname(nickname, `Changed by ${moderator.user.tag}`);

      const msg = nickname
        ? `**${old}** → **${nickname}**`
        : `**${old}**'s nickname has been cleared.`;

      await interaction.reply({ embeds: [successEmbed("Nickname Updated", msg)] });
    } catch {
      await interaction.reply({ embeds: [errorEmbed("Failed", "Could not update the nickname.")], ephemeral: true });
    }
  },
};

export default command;

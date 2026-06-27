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
  moderationLogEmbed,
} from "../../utils/embeds.js";
import { hasPermission } from "../../utils/permissions.js";
import { sendLog } from "../../utils/logger.js";
import { Colors } from "../../config/config.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("unban")
    .setDescription("Unban a user from the server")
    .addStringOption((o) =>
      o.setName("user_id").setDescription("The ID of the user to unban").setRequired(true)
    )
    .addStringOption((o) =>
      o.setName("reason").setDescription("Reason for the unban").setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const moderator = interaction.member as GuildMember;
    const userId = interaction.options.getString("user_id", true).trim();
    const reason = interaction.options.getString("reason") ?? "No reason provided";

    if (!hasPermission(moderator, PermissionFlagsBits.BanMembers)) {
      await interaction.reply({ embeds: [permissionErrorEmbed()], ephemeral: true });
      return;
    }

    if (!/^\d{17,20}$/.test(userId)) {
      await interaction.reply({
        embeds: [errorEmbed("Invalid ID", "Please provide a valid Discord user ID (17–20 digits).")],
        ephemeral: true,
      });
      return;
    }

    try {
      const ban = await interaction.guild!.bans.fetch(userId).catch(() => null);
      if (!ban) {
        await interaction.reply({
          embeds: [errorEmbed("Not Banned", "That user is not currently banned from this server.")],
          ephemeral: true,
        });
        return;
      }

      await interaction.guild!.bans.remove(userId, `${moderator.user.tag}: ${reason}`);

      await interaction.reply({
        embeds: [successEmbed("User Unbanned", `**${ban.user.tag}** (\`${userId}\`) has been unbanned.\n**Reason:** ${reason}`)],
      });

      const logEmbed = moderationLogEmbed("User Unbanned", Colors.success, "✅", ban.user, moderator.user, reason);
      await sendLog(interaction.client, logEmbed);
    } catch {
      await interaction.reply({
        embeds: [errorEmbed("Unban Failed", "An error occurred while unbanning this user.")],
        ephemeral: true,
      });
    }
  },
};

export default command;

import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  GuildMember,
  TextChannel,
  PermissionFlagsBits,
} from "discord.js";
import { Command } from "../../types/index.js";
import {
  successEmbed,
  errorEmbed,
  permissionErrorEmbed,
} from "../../utils/embeds.js";
import { hasPermission } from "../../utils/permissions.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("purge")
    .setDescription("Bulk delete messages from this channel")
    .addIntegerOption((o) =>
      o
        .setName("amount")
        .setDescription("Number of messages to delete (1–100)")
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(true)
    )
    .addUserOption((o) =>
      o.setName("user").setDescription("Only delete messages from this user").setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const moderator = interaction.member as GuildMember;
    const amount = interaction.options.getInteger("amount", true);
    const targetUser = interaction.options.getUser("user");
    const channel = interaction.channel as TextChannel;

    if (!hasPermission(moderator, PermissionFlagsBits.ManageMessages)) {
      await interaction.reply({ embeds: [permissionErrorEmbed()], ephemeral: true });
      return;
    }

    if (!channel.isTextBased()) {
      await interaction.reply({ embeds: [errorEmbed("Invalid Channel", "This command can only be used in text channels.")], ephemeral: true });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      // Fetch messages (up to 100)
      let messages = await channel.messages.fetch({ limit: amount });

      if (targetUser) {
        messages = messages.filter((m) => m.author.id === targetUser.id);
      }

      // Discord only allows bulk-deleting messages under 14 days old
      const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
      const deletable = messages.filter((m) => m.createdTimestamp > twoWeeksAgo);

      if (deletable.size === 0) {
        await interaction.editReply({
          embeds: [errorEmbed("No Deletable Messages", "No messages found that can be deleted (messages older than 14 days cannot be bulk deleted).")],
        });
        return;
      }

      const deleted = await channel.bulkDelete(deletable, true);

      await interaction.editReply({
        embeds: [
          successEmbed(
            "Messages Purged",
            `Successfully deleted **${deleted.size}** message(s)${targetUser ? ` from ${targetUser.tag}` : ""}.`
          ),
        ],
      });
    } catch {
      await interaction.editReply({
        embeds: [errorEmbed("Purge Failed", "An error occurred while deleting messages.")],
      });
    }
  },
};

export default command;

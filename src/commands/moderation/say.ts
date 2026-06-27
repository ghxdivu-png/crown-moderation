import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  GuildMember,
  TextChannel,
  PermissionFlagsBits,
} from "discord.js";
import { Command } from "../../types/index.js";
import { errorEmbed, permissionErrorEmbed } from "../../utils/embeds.js";
import { hasPermission } from "../../utils/permissions.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("say")
    .setDescription("Send a message in a channel as the bot")
    .addStringOption((o) =>
      o.setName("message").setDescription("The message to send").setRequired(true).setMaxLength(2000)
    )
    .addChannelOption((o) =>
      o.setName("channel").setDescription("Channel to send in (defaults to current)").setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const moderator = interaction.member as GuildMember;

    if (!hasPermission(moderator, PermissionFlagsBits.ManageMessages)) {
      await interaction.reply({ embeds: [permissionErrorEmbed()], ephemeral: true });
      return;
    }

    const message = interaction.options.getString("message", true);
    const channel = (interaction.options.getChannel("channel") ?? interaction.channel) as TextChannel;

    if (!channel.isTextBased()) {
      await interaction.reply({ embeds: [errorEmbed("Invalid Channel", "I can only send messages to text channels.")], ephemeral: true });
      return;
    }

    try {
      await channel.send(message);
      await interaction.reply({ content: `✅ Message sent in ${channel}.`, ephemeral: true });
    } catch {
      await interaction.reply({ embeds: [errorEmbed("Failed", "Could not send the message.")], ephemeral: true });
    }
  },
};

export default command;

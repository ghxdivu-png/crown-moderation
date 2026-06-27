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
  botPermissionErrorEmbed,
  memberNotFoundEmbed,
  moderationLogEmbed,
} from "../../utils/embeds.js";
import { hasPermission, canModerate, botCanModerate } from "../../utils/permissions.js";
import { sendLog } from "../../utils/logger.js";
import { Colors } from "../../config/config.js";

const DURATIONS: { name: string; value: number }[] = [
  { name: "60 seconds", value: 60 },
  { name: "5 minutes", value: 300 },
  { name: "10 minutes", value: 600 },
  { name: "30 minutes", value: 1800 },
  { name: "1 hour", value: 3600 },
  { name: "3 hours", value: 10800 },
  { name: "6 hours", value: 21600 },
  { name: "12 hours", value: 43200 },
  { name: "1 day", value: 86400 },
  { name: "1 week", value: 604800 },
];

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`;
  return `${Math.floor(seconds / 604800)}w`;
}

const builder = new SlashCommandBuilder()
  .setName("timeout")
  .setDescription("Temporarily mute a member")
  .addUserOption((o) =>
    o.setName("user").setDescription("The member to timeout").setRequired(true)
  )
  .addStringOption((o) => {
    o.setName("duration").setDescription("Timeout duration").setRequired(true);
    for (const d of DURATIONS) {
      o.addChoices({ name: d.name, value: String(d.value) });
    }
    return o;
  })
  .addStringOption((o) =>
    o.setName("reason").setDescription("Reason for the timeout").setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

const command: Command = {
  data: builder,

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const moderator = interaction.member as GuildMember;
    const target = interaction.options.getMember("user") as GuildMember | null;
    const durationSeconds = parseInt(interaction.options.getString("duration", true), 10);
    const reason = interaction.options.getString("reason") ?? "No reason provided";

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

    const botMember = interaction.guild!.members.me as GuildMember;
    const botCheck = botCanModerate(botMember, target);
    if (!botCheck.can) {
      await interaction.reply({ embeds: [botPermissionErrorEmbed("Moderate Members")], ephemeral: true });
      return;
    }

    try {
      const untilDate = new Date(Date.now() + durationSeconds * 1000);
      await target.disableCommunicationUntil(untilDate, `${moderator.user.tag}: ${reason}`);

      const label = formatDuration(durationSeconds);
      await interaction.reply({
        embeds: [successEmbed("Member Timed Out", `${target.user.tag} has been timed out for **${label}**.\n**Reason:** ${reason}`)],
      });

      const logEmbed = moderationLogEmbed("Member Timed Out", Colors.warning, "⏰", target, moderator.user, reason, {
        "⏱️ Duration": label,
        "🔓 Expires": `<t:${Math.floor(untilDate.getTime() / 1000)}:R>`,
      });
      await sendLog(interaction.client, logEmbed);
    } catch {
      await interaction.reply({ embeds: [errorEmbed("Timeout Failed", "An error occurred while timing out this member.")], ephemeral: true });
    }
  },
};

export default command;

import { EmbedBuilder, User, GuildMember } from "discord.js";
import { Colors, Emojis } from "../config/config.js";

export function successEmbed(title: string, description: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(Colors.success)
    .setTitle(`${Emojis.success} ${title}`)
    .setDescription(description)
    .setTimestamp();
}

export function errorEmbed(title: string, description: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(Colors.error)
    .setTitle(`${Emojis.error} ${title}`)
    .setDescription(description)
    .setTimestamp();
}

export function warningEmbed(title: string, description: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(Colors.warning)
    .setTitle(`${Emojis.warning} ${title}`)
    .setDescription(description)
    .setTimestamp();
}

export function infoEmbed(title: string, description: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(Colors.info)
    .setTitle(`${Emojis.info} ${title}`)
    .setDescription(description)
    .setTimestamp();
}

export function primaryEmbed(title: string, description: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(Colors.primary)
    .setTitle(title)
    .setDescription(description)
    .setTimestamp();
}

export function permissionErrorEmbed(): EmbedBuilder {
  return errorEmbed(
    "Missing Permissions",
    "You do not have the required permissions to use this command."
  );
}

export function botPermissionErrorEmbed(permission: string): EmbedBuilder {
  return errorEmbed(
    "Bot Missing Permissions",
    `I am missing the **${permission}** permission required to execute this action.`
  );
}

export function memberNotFoundEmbed(): EmbedBuilder {
  return errorEmbed("Member Not Found", "Could not find the specified member in this server.");
}

export function userNotFoundEmbed(): EmbedBuilder {
  return errorEmbed("User Not Found", "Could not find the specified user.");
}

export function moderationLogEmbed(
  action: string,
  color: number,
  emoji: string,
  target: User | GuildMember,
  moderator: User,
  reason: string,
  extra?: Record<string, string>
): EmbedBuilder {
  const targetUser = target instanceof GuildMember ? target.user : target;

  const embed = new EmbedBuilder()
    .setColor(color)
    .setTitle(`${emoji} ${action}`)
    .setThumbnail(targetUser.displayAvatarURL({ size: 128 }))
    .addFields(
      { name: "👤 Target", value: `${targetUser.tag} (${targetUser.id})`, inline: true },
      { name: "🛡️ Moderator", value: `${moderator.tag} (${moderator.id})`, inline: true },
      { name: "📋 Reason", value: reason, inline: false }
    )
    .setTimestamp();

  if (extra) {
    for (const [name, value] of Object.entries(extra)) {
      embed.addFields({ name, value, inline: true });
    }
  }

  return embed;
}

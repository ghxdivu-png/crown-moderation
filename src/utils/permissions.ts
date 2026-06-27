import { GuildMember, PermissionResolvable } from "discord.js";

export function hasPermission(member: GuildMember, permission: PermissionResolvable): boolean {
  return member.permissions.has(permission);
}

export function canModerate(moderator: GuildMember, target: GuildMember): {
  can: boolean;
  reason?: string;
} {
  if (target.id === moderator.id) {
    return { can: false, reason: "You cannot moderate yourself." };
  }

  if (target.id === moderator.guild.ownerId) {
    return { can: false, reason: "You cannot moderate the server owner." };
  }

  if (
    moderator.id !== moderator.guild.ownerId &&
    target.roles.highest.position >= moderator.roles.highest.position
  ) {
    return {
      can: false,
      reason: "You cannot moderate a member with an equal or higher role than yours.",
    };
  }

  return { can: true };
}

export function botCanModerate(bot: GuildMember, target: GuildMember): {
  can: boolean;
  reason?: string;
} {
  if (target.id === bot.guild.ownerId) {
    return { can: false, reason: "I cannot moderate the server owner." };
  }

  if (target.roles.highest.position >= bot.roles.highest.position) {
    return {
      can: false,
      reason: "My highest role is not above this member's highest role.",
    };
  }

  return { can: true };
}

import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  GuildMember,
  Role,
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
    .setName("role")
    .setDescription("Add or remove a role from a member")
    .addSubcommand((sub) =>
      sub
        .setName("add")
        .setDescription("Add a role to a member")
        .addUserOption((o) =>
          o.setName("user").setDescription("The member").setRequired(true)
        )
        .addRoleOption((o) =>
          o.setName("role").setDescription("The role to add").setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName("remove")
        .setDescription("Remove a role from a member")
        .addUserOption((o) =>
          o.setName("user").setDescription("The member").setRequired(true)
        )
        .addRoleOption((o) =>
          o.setName("role").setDescription("The role to remove").setRequired(true)
        )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const moderator = interaction.member as GuildMember;
    const sub = interaction.options.getSubcommand();
    const target = interaction.options.getMember("user") as GuildMember | null;
    const role = interaction.options.getRole("role") as Role;

    if (!hasPermission(moderator, PermissionFlagsBits.ManageRoles)) {
      await interaction.reply({ embeds: [permissionErrorEmbed()], ephemeral: true });
      return;
    }
    if (!target) {
      await interaction.reply({ embeds: [memberNotFoundEmbed()], ephemeral: true });
      return;
    }

    // Moderator → target hierarchy
    const modCheck = canModerate(moderator, target);
    if (!modCheck.can) {
      await interaction.reply({ embeds: [errorEmbed("Cannot Moderate", modCheck.reason!)], ephemeral: true });
      return;
    }

    const botMember = interaction.guild!.members.me as GuildMember;

    // Check role hierarchy (role vs bot/moderator)
    if (role.position >= botMember.roles.highest.position) {
      await interaction.reply({
        embeds: [errorEmbed("Role Too High", "That role is equal to or higher than my highest role. I cannot manage it.")],
        ephemeral: true,
      });
      return;
    }

    if (
      moderator.id !== interaction.guild!.ownerId &&
      role.position >= moderator.roles.highest.position
    ) {
      await interaction.reply({
        embeds: [errorEmbed("Role Too High", "You cannot assign a role equal to or higher than your own.")],
        ephemeral: true,
      });
      return;
    }

    if (role.managed) {
      await interaction.reply({
        embeds: [errorEmbed("Managed Role", "This role is managed by an integration and cannot be manually assigned.")],
        ephemeral: true,
      });
      return;
    }

    try {
      if (sub === "add") {
        if (target.roles.cache.has(role.id)) {
          await interaction.reply({
            embeds: [errorEmbed("Already Has Role", `${target.user.tag} already has the ${role} role.`)],
            ephemeral: true,
          });
          return;
        }
        await target.roles.add(role, `Added by ${moderator.user.tag}`);
        await interaction.reply({
          embeds: [successEmbed("Role Added", `${role} has been added to ${target.user.tag}.`)],
        });
      } else {
        if (!target.roles.cache.has(role.id)) {
          await interaction.reply({
            embeds: [errorEmbed("Does Not Have Role", `${target.user.tag} does not have the ${role} role.`)],
            ephemeral: true,
          });
          return;
        }
        await target.roles.remove(role, `Removed by ${moderator.user.tag}`);
        await interaction.reply({
          embeds: [successEmbed("Role Removed", `${role} has been removed from ${target.user.tag}.`)],
        });
      }
    } catch {
      await interaction.reply({ embeds: [errorEmbed("Failed", "Could not update this member's roles.")], ephemeral: true });
    }
  },
};

export default command;

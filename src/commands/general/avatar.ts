import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  User,
} from "discord.js";
import { Command } from "../../types/index.js";
import { Colors } from "../../config/config.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("avatar")
    .setDescription("Get the full-size avatar of a user")
    .addUserOption((o) =>
      o.setName("user").setDescription("The user whose avatar to show (defaults to you)").setRequired(false)
    ),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const target: User = (interaction.options.getUser("user") ?? interaction.user);
    const member = interaction.guild?.members.cache.get(target.id);

    const globalAvatar = target.displayAvatarURL({ size: 4096 });
    const serverAvatar = member?.displayAvatarURL({ size: 4096 });

    const embed = new EmbedBuilder()
      .setColor(Colors.primary)
      .setTitle(`🖼️ ${target.tag}'s Avatar`)
      .setImage(serverAvatar ?? globalAvatar)
      .setTimestamp();

    const links: string[] = [`[Global Avatar](${globalAvatar})`];
    if (serverAvatar && serverAvatar !== globalAvatar) {
      links.push(`[Server Avatar](${serverAvatar})`);
    }

    embed.setDescription(links.join(" • "));

    await interaction.reply({ embeds: [embed] });
  },
};

export default command;

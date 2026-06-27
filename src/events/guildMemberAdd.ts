import { GuildMember, EmbedBuilder } from "discord.js";
import { BotEvent } from "../types/index.js";
import { sendLog } from "../utils/logger.js";
import { Colors } from "../config/config.js";

const event: BotEvent = {
  name: "guildMemberAdd",
  async execute(member: GuildMember): Promise<void> {
    const embed = new EmbedBuilder()
      .setColor(Colors.success)
      .setTitle("📥 Member Joined")
      .setThumbnail(member.user.displayAvatarURL({ size: 128 }))
      .addFields(
        { name: "👤 User", value: `${member.user.tag} (${member.user.id})`, inline: true },
        {
          name: "📅 Account Created",
          value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`,
          inline: true,
        },
        {
          name: "👥 Member Count",
          value: `${member.guild.memberCount}`,
          inline: true,
        }
      )
      .setTimestamp();

    await sendLog(member.client, embed);
  },
};

export default event;

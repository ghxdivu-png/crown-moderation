import { GuildMember, PartialGuildMember, EmbedBuilder } from "discord.js";
import { BotEvent } from "../types/index.js";
import { sendLog } from "../utils/logger.js";
import { Colors } from "../config/config.js";

const event: BotEvent = {
  name: "guildMemberRemove",
  async execute(member: GuildMember | PartialGuildMember): Promise<void> {
    const embed = new EmbedBuilder()
      .setColor(Colors.error)
      .setTitle("📤 Member Left")
      .setThumbnail(member.user?.displayAvatarURL({ size: 128 }) ?? null)
      .addFields(
        {
          name: "👤 User",
          value: member.user ? `${member.user.tag} (${member.user.id})` : `Unknown (${member.id})`,
          inline: true,
        },
        {
          name: "📅 Joined",
          value: member.joinedTimestamp
            ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`
            : "Unknown",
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

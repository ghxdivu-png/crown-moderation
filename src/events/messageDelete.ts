import { Message, PartialMessage, EmbedBuilder } from "discord.js";
import { BotEvent } from "../types/index.js";
import { sendLog } from "../utils/logger.js";
import { Colors } from "../config/config.js";

const event: BotEvent = {
  name: "messageDelete",
  async execute(message: Message | PartialMessage): Promise<void> {
    if (message.author?.bot) return;

    const embed = new EmbedBuilder()
      .setColor(Colors.warning)
      .setTitle("🗑️ Message Deleted")
      .addFields(
        {
          name: "👤 Author",
          value: message.author
            ? `${message.author.tag} (${message.author.id})`
            : "Unknown",
          inline: true,
        },
        {
          name: "📝 Channel",
          value: message.channel.toString(),
          inline: true,
        }
      )
      .setTimestamp();

    if (message.content) {
      embed.addFields({
        name: "💬 Content",
        value: message.content.slice(0, 1024),
        inline: false,
      });
    }

    await sendLog(message.client, embed);
  },
};

export default event;

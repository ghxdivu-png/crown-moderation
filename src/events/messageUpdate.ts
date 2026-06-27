import { Message, PartialMessage, EmbedBuilder } from "discord.js";
import { BotEvent } from "../types/index.js";
import { sendLog } from "../utils/logger.js";
import { Colors } from "../config/config.js";

const event: BotEvent = {
  name: "messageUpdate",
  async execute(
    oldMessage: Message | PartialMessage,
    newMessage: Message | PartialMessage
  ): Promise<void> {
    if (newMessage.author?.bot) return;
    if (oldMessage.content === newMessage.content) return;

    const embed = new EmbedBuilder()
      .setColor(Colors.info)
      .setTitle("✏️ Message Edited")
      .addFields(
        {
          name: "👤 Author",
          value: newMessage.author
            ? `${newMessage.author.tag} (${newMessage.author.id})`
            : "Unknown",
          inline: true,
        },
        {
          name: "📝 Channel",
          value: newMessage.channel.toString(),
          inline: true,
        },
        {
          name: "🔗 Jump",
          value: newMessage.url ? `[View Message](${newMessage.url})` : "Unavailable",
          inline: true,
        }
      )
      .setTimestamp();

    if (oldMessage.content) {
      embed.addFields({
        name: "📤 Before",
        value: oldMessage.content.slice(0, 512),
        inline: false,
      });
    }
    if (newMessage.content) {
      embed.addFields({
        name: "📥 After",
        value: newMessage.content.slice(0, 512),
        inline: false,
      });
    }

    await sendLog(newMessage.client, embed);
  },
};

export default event;

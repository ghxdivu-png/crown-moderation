import {
  Interaction,
  TextChannel,
  EmbedBuilder,
} from "discord.js";
import { BotEvent, ExtendedClient } from "../types/index.js";
import { errorEmbed } from "../utils/embeds.js";
import { logToConsole } from "../utils/logger.js";
import {
  getSession,
  setSession,
  clearSession,
  buildPreviewEmbed,
  buildStatusEmbed,
  buildSelectMenu,
  buildButtons,
  parseColor,
} from "../utils/embedBuilder.js";
import { buildFieldModal } from "../commands/moderation/embed.js";

const event: BotEvent = {
  name: "interactionCreate",
  async execute(interaction: Interaction): Promise<void> {

    // ── Slash Commands ──────────────────────────────────────────────────────
    if (interaction.isChatInputCommand()) {
      const client = interaction.client as ExtendedClient;
      const command = client.commands.get(interaction.commandName);

      if (!command) {
        logToConsole("warn", `Unknown command received: ${interaction.commandName}`);
        return;
      }

      try {
        await command.execute(interaction);
      } catch (error) {
        logToConsole("error", `Error executing /${interaction.commandName}: ${error}`);
        const embed = errorEmbed(
          "Command Error",
          "An unexpected error occurred while running this command."
        );
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp({ embeds: [embed], ephemeral: true });
        } else {
          await interaction.reply({ embeds: [embed], ephemeral: true });
        }
      }
      return;
    }

    // ── Embed Builder: Select Menu ──────────────────────────────────────────
    if (interaction.isStringSelectMenu()) {
      const [prefix, userId] = interaction.customId.split(":");
      if (prefix !== "embed_select" || userId !== interaction.user.id) return;

      const field = interaction.values[0]!;
      const state = getSession(interaction.user.id);

      // Always track the message so modal submits can edit it
      state.messageId = interaction.message.id;
      state.channelId = interaction.channelId;

      // Toggle Timestamp — no modal needed
      if (field === "timestamp") {
        state.timestamp = !state.timestamp;
        setSession(interaction.user.id, state);
        await interaction.update({
          embeds: [buildStatusEmbed(state), buildPreviewEmbed(state)],
          components: [buildSelectMenu(interaction.user.id), buildButtons(interaction.user.id)],
        });
        return;
      }

      // Clear All — no modal needed
      if (field === "clear_all") {
        clearSession(interaction.user.id);
        const fresh = getSession(interaction.user.id);
        await interaction.update({
          embeds: [buildStatusEmbed(fresh), buildPreviewEmbed(fresh)],
          components: [buildSelectMenu(interaction.user.id), buildButtons(interaction.user.id)],
        });
        return;
      }

      // Save updated state (with messageId/channelId) before showing modal
      setSession(interaction.user.id, state);

      // Open modal for all other fields
      const modal = buildFieldModal(field, interaction.user.id);
      if (!modal) return;

      await interaction.showModal(modal);
      return;
    }

    // ── Embed Builder: Modal Submit ──────────────────────────────────────────
    // NOTE: ModalSubmitInteraction does NOT have .update() — must edit the
    // original message separately via channel.messages.fetch().
    if (interaction.isModalSubmit()) {
      const parts = interaction.customId.split(":");
      const prefix = parts[0];
      const userId = parts[1];

      if (!prefix?.startsWith("embed_modal_") || userId !== interaction.user.id) return;

      const field = prefix.replace("embed_modal_", "");
      const state = getSession(interaction.user.id);
      const mainValue = interaction.fields.getTextInputValue("main_value").trim();

      switch (field) {
        case "title":
          state.title = mainValue || undefined;
          break;
        case "description":
          state.description = mainValue || undefined;
          break;
        case "color": {
          if (!mainValue) {
            state.color = undefined;
          } else {
            const parsed = parseColor(mainValue);
            if (parsed === null) {
              await interaction.reply({
                embeds: [errorEmbed("Invalid Color", `\`${mainValue}\` is not a valid hex color or color name.\n\n**Examples:** \`#5865F2\`, \`blurple\`, \`red\`, \`green\``)],
                ephemeral: true,
              });
              return;
            }
            state.color = parsed;
          }
          break;
        }
        case "author":
          state.authorName = mainValue || undefined;
          break;
        case "author_icon":
          state.authorIconURL = mainValue || undefined;
          break;
        case "footer":
          state.footerText = mainValue || undefined;
          break;
        case "footer_icon":
          state.footerIconURL = mainValue || undefined;
          break;
        case "thumbnail":
          state.thumbnailURL = mainValue || undefined;
          break;
        case "image":
          state.imageURL = mainValue || undefined;
          break;
        case "add_field": {
          const fieldValue = interaction.fields.getTextInputValue("field_value").trim();
          const inlineRaw = interaction.fields.getTextInputValue("field_inline").trim().toLowerCase();
          const inline = inlineRaw === "yes" || inlineRaw === "y" || inlineRaw === "true";

          if (state.fields.length >= 25) {
            await interaction.reply({
              embeds: [errorEmbed("Field Limit Reached", "Embeds can have at most 25 fields.")],
              ephemeral: true,
            });
            return;
          }

          state.fields.push({ name: mainValue, value: fieldValue, inline });
          break;
        }
      }

      setSession(interaction.user.id, state);

      // Edit the original builder message (modal submissions can't call .update())
      if (state.messageId && state.channelId) {
        try {
          const channel = await interaction.client.channels.fetch(state.channelId);
          if (channel?.isTextBased()) {
            const msg = await (channel as TextChannel).messages.fetch(state.messageId);
            await msg.edit({
              embeds: [buildStatusEmbed(state), buildPreviewEmbed(state)],
              components: [buildSelectMenu(interaction.user.id), buildButtons(interaction.user.id)],
            });
          }
        } catch {
          // Message may have been deleted — silently ignore
        }
      }

      // Acknowledge the modal with an ephemeral confirmation
      await interaction.deferReply({ ephemeral: true });
      await interaction.deleteReply();
      return;
    }

    // ── Embed Builder: Buttons ───────────────────────────────────────────────
    if (interaction.isButton()) {
      const parts = interaction.customId.split(":");
      const prefix = parts[0];
      const userId = parts[1];

      if (!prefix?.startsWith("embed_") || userId !== interaction.user.id) return;

      const action = prefix.replace("embed_", "");
      const state = getSession(interaction.user.id);

      if (action === "close") {
        clearSession(interaction.user.id);
        await interaction.update({
          embeds: [
            new EmbedBuilder()
              .setColor(0xed4245)
              .setTitle("✖️ Embed Builder Closed")
              .setDescription("Your embed builder session has been closed."),
          ],
          components: [],
        });
        return;
      }

      if (action === "preview") {
        await interaction.update({
          embeds: [buildStatusEmbed(state), buildPreviewEmbed(state)],
          components: [buildSelectMenu(interaction.user.id), buildButtons(interaction.user.id)],
        });
        return;
      }

      if (action === "send") {
        const previewEmbed = buildPreviewEmbed(state);
        const channel = interaction.channel as TextChannel;

        if (!channel?.isTextBased()) {
          await interaction.reply({ embeds: [errorEmbed("Invalid Channel", "Cannot send here.")], ephemeral: true });
          return;
        }

        try {
          await channel.send({ embeds: [previewEmbed] });
          clearSession(interaction.user.id);

          await interaction.update({
            embeds: [
              new EmbedBuilder()
                .setColor(0x57f287)
                .setTitle("✅ Embed Sent")
                .setDescription(`Your embed has been sent to ${channel}.`),
            ],
            components: [],
          });
        } catch {
          await interaction.reply({
            embeds: [errorEmbed("Send Failed", "Failed to send the embed. Make sure I have permission to send messages here.")],
            ephemeral: true,
          });
        }
        return;
      }
    }
  },
};

export default event;

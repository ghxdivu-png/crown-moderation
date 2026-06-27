import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  GuildMember,
  PermissionFlagsBits,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} from "discord.js";
import { Command } from "../../types/index.js";
import { permissionErrorEmbed } from "../../utils/embeds.js";
import { hasPermission } from "../../utils/permissions.js";
import {
  getSession,
  buildPreviewEmbed,
  buildStatusEmbed,
  buildSelectMenu,
  buildButtons,
} from "../../utils/embedBuilder.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("embed")
    .setDescription("Build and send a rich embed interactively")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    if (!hasPermission(interaction.member as GuildMember, PermissionFlagsBits.ManageMessages)) {
      await interaction.reply({ embeds: [permissionErrorEmbed()], ephemeral: true });
      return;
    }

    const state = getSession(interaction.user.id);
    const selectRow = buildSelectMenu(interaction.user.id);
    const buttonRow = buildButtons(interaction.user.id);

    // Non-ephemeral so the message can be fetched/edited after modal submissions
    await interaction.reply({
      embeds: [buildStatusEmbed(state), buildPreviewEmbed(state)],
      components: [selectRow, buttonRow],
    });
  },
};

export default command;

// ─── Modal Factory ────────────────────────────────────────────────────────────
// Exported for use in interactionCreate
export function buildFieldModal(
  field: string,
  userId: string
): ModalBuilder | null {
  const configs: Record<
    string,
    { title: string; label: string; placeholder: string; style: TextInputStyle; max: number; required: boolean }
  > = {
    title: {
      title: "Set Embed Title",
      label: "Title",
      placeholder: "Your embed title (max 256 chars)",
      style: TextInputStyle.Short,
      max: 256,
      required: false,
    },
    description: {
      title: "Set Description",
      label: "Description",
      placeholder: "Embed description (supports markdown, max 4096 chars)",
      style: TextInputStyle.Paragraph,
      max: 4000,
      required: false,
    },
    color: {
      title: "Set Color",
      label: "Color",
      placeholder: "#5865F2 or: blurple, red, green, yellow, blue, gold…",
      style: TextInputStyle.Short,
      max: 32,
      required: false,
    },
    author: {
      title: "Set Author Name",
      label: "Author Name",
      placeholder: "Author name (max 256 chars)",
      style: TextInputStyle.Short,
      max: 256,
      required: false,
    },
    author_icon: {
      title: "Set Author Icon URL",
      label: "Author Icon URL",
      placeholder: "https://example.com/icon.png",
      style: TextInputStyle.Short,
      max: 512,
      required: false,
    },
    footer: {
      title: "Set Footer Text",
      label: "Footer Text",
      placeholder: "Footer text (max 2048 chars)",
      style: TextInputStyle.Short,
      max: 2048,
      required: false,
    },
    footer_icon: {
      title: "Set Footer Icon URL",
      label: "Footer Icon URL",
      placeholder: "https://example.com/icon.png",
      style: TextInputStyle.Short,
      max: 512,
      required: false,
    },
    thumbnail: {
      title: "Set Thumbnail URL",
      label: "Thumbnail URL",
      placeholder: "https://example.com/thumbnail.png",
      style: TextInputStyle.Short,
      max: 512,
      required: false,
    },
    image: {
      title: "Set Image URL",
      label: "Image URL",
      placeholder: "https://example.com/image.png",
      style: TextInputStyle.Short,
      max: 512,
      required: false,
    },
    add_field: {
      title: "Add Field",
      label: "Field Name",
      placeholder: "Field name (max 256 chars)",
      style: TextInputStyle.Short,
      max: 256,
      required: true,
    },
  };

  const cfg = configs[field];
  if (!cfg) return null;

  const modal = new ModalBuilder()
    .setCustomId(`embed_modal_${field}:${userId}`)
    .setTitle(cfg.title);

  const mainInput = new TextInputBuilder()
    .setCustomId("main_value")
    .setLabel(cfg.label)
    .setPlaceholder(cfg.placeholder)
    .setStyle(cfg.style)
    .setMaxLength(cfg.max)
    .setRequired(cfg.required);

  modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(mainInput));

  if (field === "add_field") {
    const valueInput = new TextInputBuilder()
      .setCustomId("field_value")
      .setLabel("Field Value")
      .setPlaceholder("Field value (max 1024 chars, supports markdown)")
      .setStyle(TextInputStyle.Paragraph)
      .setMaxLength(1024)
      .setRequired(true);

    const inlineInput = new TextInputBuilder()
      .setCustomId("field_inline")
      .setLabel("Inline? (yes / no)")
      .setPlaceholder("yes")
      .setStyle(TextInputStyle.Short)
      .setMaxLength(3)
      .setRequired(false);

    modal.addComponents(
      new ActionRowBuilder<TextInputBuilder>().addComponents(valueInput),
      new ActionRowBuilder<TextInputBuilder>().addComponents(inlineInput)
    );
  }

  return modal;
}

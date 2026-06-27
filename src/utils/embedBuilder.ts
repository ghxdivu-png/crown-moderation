import {
  EmbedBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} from "discord.js";
import { EmbedBuilderState } from "../types/index.js";

// ─── Session Store ──────────────────────────────────────────────────────────
const sessions = new Map<string, EmbedBuilderState>();

export function getSession(userId: string): EmbedBuilderState {
  if (!sessions.has(userId)) {
    sessions.set(userId, { fields: [] });
  }
  return sessions.get(userId)!;
}

export function setSession(userId: string, state: EmbedBuilderState): void {
  sessions.set(userId, state);
}

export function clearSession(userId: string): void {
  sessions.set(userId, { fields: [] });
}

// ─── Color Parser ────────────────────────────────────────────────────────────
const NAMED_COLORS: Record<string, number> = {
  blurple: 0x5865f2,
  fuchsia: 0xeb459e,
  green: 0x57f287,
  yellow: 0xfee75c,
  red: 0xed4245,
  white: 0xffffff,
  black: 0x000000,
  blue: 0x0099ff,
  orange: 0xff9800,
  purple: 0x9b59b6,
  gold: 0xf1c40f,
  teal: 0x1abc9c,
};

export function parseColor(input: string): number | null {
  const lower = input.trim().toLowerCase();
  if (lower in NAMED_COLORS) return NAMED_COLORS[lower]!;

  const hex = lower.replace(/^#/, "");
  if (/^[0-9a-f]{6}$/i.test(hex)) {
    return parseInt(hex, 16);
  }
  return null;
}

// ─── Embed Builder ───────────────────────────────────────────────────────────
export function buildPreviewEmbed(state: EmbedBuilderState): EmbedBuilder {
  const embed = new EmbedBuilder();

  if (state.color !== undefined) embed.setColor(state.color);
  if (state.title) embed.setTitle(state.title.slice(0, 256));
  if (state.description) embed.setDescription(state.description.slice(0, 4096));
  if (state.timestamp) embed.setTimestamp();

  if (state.authorName) {
    embed.setAuthor({
      name: state.authorName.slice(0, 256),
      iconURL: state.authorIconURL || undefined,
    });
  }

  if (state.footerText) {
    embed.setFooter({
      text: state.footerText.slice(0, 2048),
      iconURL: state.footerIconURL || undefined,
    });
  }

  if (state.thumbnailURL) {
    try { embed.setThumbnail(state.thumbnailURL); } catch { /* invalid URL */ }
  }

  if (state.imageURL) {
    try { embed.setImage(state.imageURL); } catch { /* invalid URL */ }
  }

  if (state.fields.length > 0) {
    embed.addFields(
      state.fields.slice(0, 25).map((f) => ({
        name: f.name.slice(0, 256),
        value: f.value.slice(0, 1024),
        inline: f.inline,
      }))
    );
  }

  // Always show something
  if (!state.title && !state.description && state.fields.length === 0) {
    embed.setDescription("_Nothing set yet. Use the menu below to build your embed._");
  }

  return embed;
}

// ─── Status Embed ────────────────────────────────────────────────────────────
export function buildStatusEmbed(state: EmbedBuilderState): EmbedBuilder {
  const fields = [
    `**Title:** ${state.title ? `\`${state.title.slice(0, 40)}\`` : "_not set_"}`,
    `**Description:** ${state.description ? `\`${state.description.slice(0, 40)}…\`` : "_not set_"}`,
    `**Color:** ${state.color !== undefined ? `\`#${state.color.toString(16).padStart(6, "0").toUpperCase()}\`` : "_not set_"}`,
    `**Author:** ${state.authorName ? `\`${state.authorName.slice(0, 30)}\`` : "_not set_"}`,
    `**Footer:** ${state.footerText ? `\`${state.footerText.slice(0, 30)}\`` : "_not set_"}`,
    `**Thumbnail:** ${state.thumbnailURL ? "✅" : "_not set_"}`,
    `**Image:** ${state.imageURL ? "✅" : "_not set_"}`,
    `**Timestamp:** ${state.timestamp ? "✅ On" : "❌ Off"}`,
    `**Fields:** ${state.fields.length}/25`,
  ];

  return new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle("✏️ Embed Builder")
    .setDescription(fields.join("\n"))
    .setFooter({ text: "Select a field to edit • Up to 25 embed fields supported" });
}

// ─── Select Menu ─────────────────────────────────────────────────────────────
export function buildSelectMenu(userId: string): ActionRowBuilder<StringSelectMenuBuilder> {
  const menu = new StringSelectMenuBuilder()
    .setCustomId(`embed_select:${userId}`)
    .setPlaceholder("📋 Choose a field to edit…")
    .addOptions(
      new StringSelectMenuOptionBuilder().setLabel("Title").setValue("title").setEmoji("📌"),
      new StringSelectMenuOptionBuilder().setLabel("Description").setValue("description").setEmoji("📝"),
      new StringSelectMenuOptionBuilder().setLabel("Color").setValue("color").setEmoji("🎨"),
      new StringSelectMenuOptionBuilder().setLabel("Author Name").setValue("author").setEmoji("👤"),
      new StringSelectMenuOptionBuilder().setLabel("Author Icon URL").setValue("author_icon").setEmoji("🖼️"),
      new StringSelectMenuOptionBuilder().setLabel("Footer Text").setValue("footer").setEmoji("📄"),
      new StringSelectMenuOptionBuilder().setLabel("Footer Icon URL").setValue("footer_icon").setEmoji("🖼️"),
      new StringSelectMenuOptionBuilder().setLabel("Thumbnail URL").setValue("thumbnail").setEmoji("🖼️"),
      new StringSelectMenuOptionBuilder().setLabel("Image URL").setValue("image").setEmoji("📷"),
      new StringSelectMenuOptionBuilder().setLabel("Toggle Timestamp").setValue("timestamp").setEmoji("🕐"),
      new StringSelectMenuOptionBuilder().setLabel("Add Field").setValue("add_field").setEmoji("➕"),
      new StringSelectMenuOptionBuilder().setLabel("Clear All").setValue("clear_all").setEmoji("🗑️"),
    );

  return new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(menu);
}

// ─── Buttons ─────────────────────────────────────────────────────────────────
export function buildButtons(userId: string): ActionRowBuilder<ButtonBuilder> {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`embed_send:${userId}`)
      .setLabel("Send Embed")
      .setStyle(ButtonStyle.Success)
      .setEmoji("📤"),
    new ButtonBuilder()
      .setCustomId(`embed_preview:${userId}`)
      .setLabel("Refresh Preview")
      .setStyle(ButtonStyle.Secondary)
      .setEmoji("🔄"),
    new ButtonBuilder()
      .setCustomId(`embed_close:${userId}`)
      .setLabel("Close")
      .setStyle(ButtonStyle.Danger)
      .setEmoji("✖️")
  );
}

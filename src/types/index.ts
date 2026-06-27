import {
  SlashCommandBuilder,
  SlashCommandSubcommandsOnlyBuilder,
  SlashCommandOptionsOnlyBuilder,
  ChatInputCommandInteraction,
  Client,
  Collection,
} from "discord.js";

export interface Command {
  data:
    | SlashCommandBuilder
    | SlashCommandSubcommandsOnlyBuilder
    | SlashCommandOptionsOnlyBuilder
    | Omit<SlashCommandBuilder, "addSubcommand" | "addSubcommandGroup">;
  execute(interaction: ChatInputCommandInteraction): Promise<void>;
}

export interface BotEvent {
  name: string;
  once?: boolean;
  execute(...args: unknown[]): Promise<void> | void;
}

export interface ExtendedClient extends Client {
  commands: Collection<string, Command>;
}

export interface Warning {
  id: string;
  userId: string;
  guildId: string;
  moderatorId: string;
  reason: string;
  timestamp: number;
}

export interface WarningsData {
  [guildId: string]: {
    [userId: string]: Warning[];
  };
}

export type EmbedBuilderState = {
  title?: string;
  description?: string;
  color?: number;
  authorName?: string;
  authorIconURL?: string;
  footerText?: string;
  footerIconURL?: string;
  thumbnailURL?: string;
  imageURL?: string;
  timestamp?: boolean;
  fields: Array<{ name: string; value: string; inline: boolean }>;
  /** Tracks the builder message so modal submits can edit it */
  messageId?: string;
  channelId?: string;
};

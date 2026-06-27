import fs from "fs";
import path from "path";
import { Warning, WarningsData } from "../types/index.js";
import { logToConsole } from "./logger.js";

const DATA_DIR = path.join(process.cwd(), "data");
const WARNINGS_FILE = path.join(DATA_DIR, "warnings.json");

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadWarnings(): WarningsData {
  ensureDataDir();
  if (!fs.existsSync(WARNINGS_FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(WARNINGS_FILE, "utf-8")) as WarningsData;
  } catch {
    logToConsole("error", "Failed to parse warnings.json — resetting to empty.");
    return {};
  }
}

function saveWarnings(data: WarningsData): void {
  ensureDataDir();
  fs.writeFileSync(WARNINGS_FILE, JSON.stringify(data, null, 2), "utf-8");
}

export function addWarning(
  guildId: string,
  userId: string,
  moderatorId: string,
  reason: string
): Warning {
  const data = loadWarnings();
  if (!data[guildId]) data[guildId] = {};
  if (!data[guildId]![userId]) data[guildId]![userId] = [];

  const warning: Warning = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    userId,
    guildId,
    moderatorId,
    reason,
    timestamp: Date.now(),
  };

  data[guildId]![userId]!.push(warning);
  saveWarnings(data);
  return warning;
}

export function getWarnings(guildId: string, userId: string): Warning[] {
  const data = loadWarnings();
  return data[guildId]?.[userId] ?? [];
}

export function clearWarnings(guildId: string, userId: string): number {
  const data = loadWarnings();
  const count = data[guildId]?.[userId]?.length ?? 0;
  if (data[guildId]) {
    delete data[guildId]![userId];
  }
  saveWarnings(data);
  return count;
}

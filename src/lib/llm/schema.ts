import { generateStationName } from "@/lib/station/generateStationName";
import type { Mood, Scene, StationState, Tempo } from "@/lib/station/types";

export interface RecentDjMessage {
  role: "user" | "ai";
  content: string;
}

export interface DeepSeekDjRequest {
  userMessage: string;
  stationState: StationState;
  currentTrack?: {
    title: string;
    artist: string;
  };
  recentMessages?: RecentDjMessage[];
}

export interface QueueStrategy {
  targetMood?: string;
  targetEnergy?: number;
  avoid?: string[];
  prefer?: string[];
}

export interface DeepSeekDjResult {
  stationName: string;
  stationSubtitle: string;
  currentMood: string;
  scene: string;
  energy: number;
  tempo: string;
  vibe: string;
  constraint?: string;
  transitionReason: string;
  keptContext: string[];
  djMessage: string;
  atmosphereLines: string[];
  queueStrategy: QueueStrategy;
  aiReply: string;
}

export type NormalizedLlmDjResult = Omit<DeepSeekDjResult, "currentMood" | "scene" | "tempo"> & {
  currentMood: Mood;
  scene: Scene;
  tempo: Tempo;
};

const moods = new Set<Mood>([
  "calm",
  "sad",
  "happy",
  "focused",
  "tired",
  "romantic",
  "anxious",
  "energetic"
]);
const scenes = new Set<Scene>(["work", "study", "relax", "sleep", "commute", "celebration"]);
const tempos = new Set<Tempo>(["slow", "medium", "fast"]);

export function normalizeMood(value: string | undefined, fallback: Mood): Mood {
  if (!value) return fallback;
  const normalized = value.toLowerCase().trim();
  if (normalized === "relaxed") return "calm";
  if (moods.has(normalized as Mood)) return normalized as Mood;
  return fallback;
}

export function normalizeScene(value: string | undefined, fallback: Scene): Scene {
  if (!value) return fallback;
  const normalized = value.toLowerCase().trim();
  if (scenes.has(normalized as Scene)) return normalized as Scene;
  return fallback;
}

export function normalizeTempo(value: string | undefined, fallback: Tempo): Tempo {
  if (!value) return fallback;
  const normalized = value.toLowerCase().trim();
  if (tempos.has(normalized as Tempo)) return normalized as Tempo;
  return fallback;
}

export function normalizeEnergy(value: number | undefined, fallback: number): number {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.min(1, Math.max(0, value / 100));
}

export function normalizeStringArray(value: unknown, fallback: string[], limit: number): string[] {
  if (!Array.isArray(value)) return fallback;
  const items = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, limit);

  return items.length > 0 ? items : fallback;
}

export function normalizeLlmDjResult(
  result: Partial<DeepSeekDjResult>,
  station: StationState
): NormalizedLlmDjResult {
  const currentMood = normalizeMood(result.currentMood, station.currentMood);
  const scene = normalizeScene(result.scene, station.scene);
  const tempo = normalizeTempo(result.tempo, station.tempo);
  const energy = clampPercent(result.energy, Math.round(station.energy * 100));
  const constraint = cleanText(result.constraint, inferConstraint(result, station));
  const fallbackSubtitle = buildFallbackSubtitle(station, currentMood, constraint);
  const stationName = cleanText(
    result.stationName,
    generateStationName(station.weather, currentMood, scene)
  );
  const stationSubtitle = cleanText(result.stationSubtitle, fallbackSubtitle);
  const vibe = cleanText(result.vibe, stationSubtitle);
  const keptContext = normalizeStringArray(result.keptContext, [
    station.weather,
    station.location,
    station.timeOfDay
  ], 5);
  const atmosphereLines = normalizeAtmosphereLines(result.atmosphereLines, station, currentMood, constraint);
  const transitionReason = cleanText(
    result.transitionReason,
    `根据用户反馈，将电台转向${currentMood}，并保留当前天气与地点。`
  );
  const djMessage = truncateText(
    cleanText(
      result.djMessage,
      `${station.location}的${station.weather === "rainy" ? "雨" : "天气"}还在。我会保留外部环境，把电台调到「${stationSubtitle}」。`
    ),
    120
  );
  const aiReply = truncateText(
    cleanText(result.aiReply, "收到，我会保留当前外部环境，帮你把电台轻轻调到新的状态。"),
    90
  );
  const queueStrategy = normalizeQueueStrategy(result.queueStrategy, currentMood, scene, energy, station, constraint);

  return {
    stationName,
    stationSubtitle,
    currentMood,
    scene,
    energy,
    tempo,
    vibe,
    constraint,
    transitionReason,
    keptContext,
    djMessage,
    atmosphereLines,
    queueStrategy,
    aiReply
  };
}

function clampPercent(value: unknown, fallback: number): number {
  if (typeof value !== "number" || Number.isNaN(value)) return Math.min(100, Math.max(0, fallback));
  return Math.round(Math.min(100, Math.max(0, value)));
}

function cleanText(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const normalized = value.trim();
  return normalized || fallback;
}

function truncateText(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1)}…`;
}

function inferConstraint(result: Partial<DeepSeekDjResult>, station: StationState): string {
  const text = [
    result.constraint,
    result.stationSubtitle,
    result.vibe,
    result.transitionReason,
    ...(result.queueStrategy?.avoid ?? [])
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (text.includes("loud") || text.includes("太吵") || text.includes("aggressive")) return "不要太吵";
  if (station.scene === "sleep") return "适合睡前";
  if (station.scene === "work" || station.scene === "study") return "保持专注";
  return "保持自然";
}

function buildFallbackSubtitle(station: StationState, mood: Mood, constraint: string): string {
  const moodPhrase: Record<Mood, string> = {
    calm: "平静",
    sad: "轻柔",
    happy: "轻快",
    focused: "专注",
    tired: "放松",
    romantic: "微光",
    anxious: "安定",
    energetic: "有能量"
  };
  const weather = station.weather === "rainy" ? "雨天" : "当前天气";
  return `${weather}但${moodPhrase[mood]}${constraint ? `，${constraint}` : ""}`;
}

function normalizeAtmosphereLines(
  value: unknown,
  station: StationState,
  mood: Mood,
  constraint: string
): string[] {
  const fallback = buildFallbackAtmosphereLines(station, mood, constraint);
  const lines = normalizeStringArray(value, fallback, 7);

  if (lines.length >= 4) return lines.slice(0, 7);

  return [...lines, ...fallback].slice(0, 4);
}

function buildFallbackAtmosphereLines(station: StationState, mood: Mood, constraint: string): string[] {
  if (mood === "happy") {
    return [
      "雨声还在窗边",
      "但今天的心情已经变亮",
      constraint || "好消息不用太吵",
      "轻轻庆祝就很好"
    ];
  }

  if (mood === "focused") {
    return [
      "让雨声留在背景里",
      "把注意力放回眼前",
      "节奏保持在中速",
      "一段一段完成就好"
    ];
  }

  if (mood === "tired" || station.scene === "sleep") {
    return [
      "把今天慢慢放下来",
      "声音变得更柔和",
      "雨天替你关掉噪音",
      "先好好休息"
    ];
  }

  return [
    "天气还在外面",
    "心情正在轻轻转向",
    "电台保留熟悉的背景",
    "把节奏调到刚刚好"
  ];
}

function normalizeQueueStrategy(
  value: unknown,
  mood: Mood,
  scene: Scene,
  energy: number,
  station: StationState,
  constraint: string
): QueueStrategy {
  const strategy = typeof value === "object" && value !== null ? (value as QueueStrategy) : {};
  const avoid = normalizeStringArray(strategy.avoid, [], 6);
  const prefer = normalizeStringArray(strategy.prefer, [], 8);
  const shouldAvoidLoud = constraint.includes("不要太吵") || avoid.join(" ").toLowerCase().includes("loud");

  return {
    targetMood: normalizeMood(strategy.targetMood, mood),
    targetEnergy: clampPercent(strategy.targetEnergy, energy),
    avoid: shouldAvoidLoud ? Array.from(new Set([...avoid, "too loud", "high energy"])) : avoid,
    prefer: Array.from(new Set([
      ...prefer,
      station.weather,
      mood,
      scene,
      `${tempoHintFromEnergy(energy)} tempo`
    ]))
  };
}

function tempoHintFromEnergy(energy: number): Tempo {
  if (energy < 35) return "slow";
  if (energy > 68) return "fast";
  return "medium";
}

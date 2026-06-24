import { generateStationName } from "@/lib/station/generateStationName";
import { getTempoFromEnergy } from "@/lib/station/createInitialStation";
import { moodLabels, sceneLabels } from "@/lib/station/labels";
import type { Mood, Scene, StationState } from "@/lib/station/types";

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function includesAny(text: string, terms: string[]): boolean {
  return terms.some((term) => text.includes(term));
}

type EnergyPreference = "lower" | "medium" | "higher";

interface ParsedTransitionIntent {
  mood?: Mood;
  scene?: Scene;
  event?: string;
  constraint?: string;
  energyPreference?: EnergyPreference;
  energyTarget?: number;
  energyDelta: number;
  preservedWeather: boolean;
}

function inferTransition(message: string): ParsedTransitionIntent {
  const text = message.toLowerCase().replace(/\s+/g, " ");
  const intent: ParsedTransitionIntent = {
    energyDelta: 0,
    preservedWeather: false
  };

  if (
    includesAny(text, [
      "offer",
      "good news",
      "accepted",
      "happy",
      "excited",
      "happier",
      "收到 offer",
      "收到offer",
      "录取",
      "好消息",
      "开心一点",
      "开心"
    ])
  ) {
    intent.mood = "happy";
    intent.scene = "celebration";
    intent.energyDelta += 0.25;
    intent.event = includesAny(text, ["offer", "收到 offer", "收到offer"]) ? "offer" : "good news";
    intent.energyPreference = "higher";
  }

  if (includesAny(text, ["tired", "exhausted", "sleepy", "drained", "有点累", "想睡觉", "累了"])) {
    intent.mood = "tired";
    intent.energyDelta -= 0.25;
    intent.event = intent.event ?? "tired";
    intent.energyPreference = "lower";
  }

  if (
    includesAny(text, [
      "focus",
      "deadline",
      "ddl",
      "study",
      "write",
      "coding",
      "work",
      "专注",
      "学习",
      "工作",
      "赶 ddl",
      "赶ddl"
    ])
  ) {
    intent.mood = "focused";
    intent.scene = includesAny(text, ["study", "学习"]) ? "study" : "work";
    intent.energyTarget = 0.5;
    intent.energyPreference = "medium";
    intent.event = includesAny(text, ["deadline", "ddl", "赶 ddl", "赶ddl"]) ? "deadline" : intent.event;
  }

  if (includesAny(text, ["sad", "down", "lonely", "blue", "难过", "低落", "emo"])) {
    intent.mood = "sad";
    intent.energyDelta -= 0.15;
    intent.event = intent.event ?? "emotional support";
    intent.energyPreference = "lower";
  }

  if (includesAny(text, ["relax", "calm", "放松"])) {
    intent.mood = intent.mood ?? "calm";
    intent.scene = "relax";
    intent.energyDelta -= 0.08;
    intent.event = intent.event ?? "relax";
  }

  if (
    includesAny(text, [
      "not too loud",
      "less loud",
      "quiet",
      "softer",
      "不要太吵",
      "别太吵",
      "小声",
      "轻一点"
    ])
  ) {
    intent.constraint = "not too loud";
    intent.energyPreference = "medium";
  }

  if (includesAny(text, ["轻快一点", "brighter", "lighter"])) {
    intent.energyDelta += 0.12;
    intent.energyPreference = intent.energyPreference ?? "higher";
  }

  if (includesAny(text, ["rainy vibe", "rain vibe", "keep the rain", "下雨感", "保留下雨"])) {
    intent.preservedWeather = true;
  }

  return intent;
}

function applyEnergyPreference(station: StationState, intent: ParsedTransitionIntent): number {
  const rawEnergy = intent.energyTarget ?? clamp(station.energy + intent.energyDelta);

  if (intent.constraint === "not too loud") {
    return Math.min(0.58, Math.max(0.42, rawEnergy));
  }

  if (intent.energyPreference === "medium") {
    return Math.min(0.6, Math.max(0.42, rawEnergy));
  }

  return rawEnergy;
}

function buildTransitionVibe(station: StationState, mood: Mood, intent: ParsedTransitionIntent): string {
  const phrases: string[] = [];

  if (station.weather === "rainy" && mood === "happy") {
    phrases.push("雨天但轻快");
  } else if (station.weather === "rainy" && mood === "sad") {
    phrases.push("雨天轻柔托底");
  } else if (station.weather === "rainy" && mood === "focused") {
    phrases.push("雨天专注电台");
  } else if (mood === "focused") {
    phrases.push("干净专注电台");
  } else if (mood === "tired") {
    phrases.push("低能量恢复");
  } else if (mood === "calm") {
    phrases.push("轻柔重置");
  } else {
    phrases.push(`${moodLabels[mood]}心情信号`);
  }

  if (intent.constraint) phrases.push("不要太吵");
  if (intent.preservedWeather && station.weather !== "rainy") phrases.push("保留天气氛围");

  return phrases.join(", ");
}

function buildPreservedContext(station: StationState): string[] {
  return [station.weather, station.location, station.timeOfDay];
}

function buildReasonSummary(intent: ParsedTransitionIntent, nextMood: Mood, nextScene: Scene): string {
  const eventLabel: Record<string, string> = {
    offer: "收到 offer",
    "good news": "好消息",
    tired: "有点累",
    deadline: "赶 ddl",
    "emotional support": "需要情绪托底",
    relax: "想放松"
  };
  const energyLabel = intent.energyPreference
    ? {
        lower: "降低能量",
        medium: "控制在中等能量",
        higher: "稍微提亮"
      }[intent.energyPreference]
    : undefined;
  const pieces = [
    intent.event ? `事件：${eventLabel[intent.event] ?? intent.event}` : undefined,
    `情绪：${moodLabels[nextMood]}`,
    `场景：${sceneLabels[nextScene]}`,
    intent.constraint ? "约束：不要太吵" : undefined,
    energyLabel ? `能量：${energyLabel}` : undefined
  ].filter(Boolean);

  return pieces.join(" / ");
}

export function transitionMood(station: StationState, message: string, now = new Date()): StationState {
  const intent = inferTransition(message);
  const nextMood = intent.mood ?? station.currentMood;
  const nextScene = intent.scene ?? station.scene;
  const nextEnergy = applyEnergyPreference(station, intent);
  const nextTempo = intent.constraint === "not too loud" ? "medium" : getTempoFromEnergy(nextEnergy);

  return {
    ...station,
    currentMood: nextMood,
    scene: nextScene,
    energy: nextEnergy,
    tempo: nextTempo,
    vibe: buildTransitionVibe(station, nextMood, intent),
    stationName: generateStationName(station.weather, nextMood, nextScene),
    lastUserFeedback: message,
    transitionReason: {
      emotion: intent.mood,
      event: intent.event,
      constraint: intent.constraint,
      scene: intent.scene,
      energyPreference: intent.energyPreference,
      previousEnergy: station.energy,
      nextEnergy,
      preservedContext: buildPreservedContext(station),
      summary: buildReasonSummary(intent, nextMood, nextScene)
    },
    updatedAt: now.toISOString()
  };
}

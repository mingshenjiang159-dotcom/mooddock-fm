import { generateStationName } from "@/lib/station/generateStationName";
import { getTimeOfDay } from "@/lib/station/time";
import type { CreateStationInput, Mood, StationState, Tempo, Weather } from "@/lib/station/types";

const baseEnergyByMood: Record<Mood, number> = {
  calm: 0.38,
  sad: 0.26,
  happy: 0.68,
  focused: 0.5,
  tired: 0.18,
  romantic: 0.46,
  anxious: 0.34,
  energetic: 0.84
};

function tempoFromEnergy(energy: number): Tempo {
  if (energy < 0.34) return "slow";
  if (energy > 0.68) return "fast";
  return "medium";
}

function weatherPhrase(weather: Weather): string {
  const phrases: Record<Weather, string> = {
    sunny: "晴天",
    cloudy: "多云",
    rainy: "雨天",
    snowy: "雪天",
    windy: "有风",
    foggy: "雾气",
    unknown: "本地"
  };

  return phrases[weather];
}

function vibeFor(weather: Weather, mood: Mood): string {
  if (weather === "rainy" && mood === "sad") return "雨天、低落、轻柔托底";
  if (weather === "rainy" && mood === "happy") return "雨天但轻快";
  if (mood === "focused") return `${weatherPhrase(weather)}专注电台`;
  if (mood === "tired") return `${weatherPhrase(weather)}低能量恢复`;
  if (mood === "energetic") return `${weatherPhrase(weather)}高动能节拍`;
  return `${weatherPhrase(weather)}心情信号`;
}

export function createInitialStation(input: CreateStationInput): StationState {
  const energy = input.energy ?? baseEnergyByMood[input.mood];
  const boundedEnergy = Math.min(1, Math.max(0, energy));

  return {
    location: input.location.trim() || "Local",
    weather: input.weather,
    timeOfDay: getTimeOfDay(input.now),
    baseMood: input.mood,
    currentMood: input.mood,
    scene: input.scene,
    energy: boundedEnergy,
    tempo: tempoFromEnergy(boundedEnergy),
    vibe: vibeFor(input.weather, input.mood),
    stationName: generateStationName(input.weather, input.mood, input.scene),
    djPersona: "一位住在桌面侧边的小型 AI 电台主播",
    updatedAt: (input.now ?? new Date()).toISOString()
  };
}

export function getTempoFromEnergy(energy: number): Tempo {
  return tempoFromEnergy(energy);
}

export function getVibeFor(weather: Weather, mood: Mood): string {
  return vibeFor(weather, mood);
}

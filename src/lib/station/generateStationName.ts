import type { Mood, Scene, Weather } from "@/lib/station/types";

const weatherPrefix: Record<Weather, string> = {
  sunny: "晴日",
  cloudy: "云层",
  rainy: "雨中",
  snowy: "雪光",
  windy: "风里",
  foggy: "雾中",
  unknown: "本地"
};

const moodSuffix: Record<Mood, string> = {
  calm: "平静电台",
  sad: "轻柔电台",
  happy: "轻快电台",
  focused: "专注电台",
  tired: "恢复电台",
  romantic: "微光电台",
  anxious: "安定电台",
  energetic: "充能电台"
};

export function generateStationName(weather: Weather, mood: Mood, scene: Scene): string {
  if (scene === "celebration" && weather === "rainy") {
    return "雨中庆祝电台";
  }

  if ((scene === "work" || scene === "study") && mood === "focused") {
    return scene === "study" ? "专注学习电台" : "专注工作电台";
  }

  if (scene === "sleep" || mood === "tired") {
    return "睡前放松电台";
  }

  return `${weatherPrefix[weather]} ${moodSuffix[mood]}`;
}

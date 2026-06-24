import type { Mood, Scene, Tempo, TimeOfDay, Weather } from "@/lib/station/types";

export const moodLabels: Record<Mood, string> = {
  calm: "平静",
  sad: "低落",
  happy: "开心",
  focused: "专注",
  tired: "疲惫",
  romantic: "浪漫",
  anxious: "焦虑",
  energetic: "充能"
};

export const weatherLabels: Record<Weather, string> = {
  sunny: "晴天",
  cloudy: "多云",
  rainy: "雨天",
  snowy: "雪天",
  windy: "有风",
  foggy: "有雾",
  unknown: "未知天气"
};

export const sceneLabels: Record<Scene, string> = {
  work: "工作",
  study: "学习",
  relax: "放松",
  sleep: "睡前",
  commute: "通勤",
  celebration: "庆祝"
};

export const timeOfDayLabels: Record<TimeOfDay, string> = {
  morning: "早晨",
  afternoon: "下午",
  evening: "傍晚",
  night: "夜晚"
};

export const tempoLabels: Record<Tempo, string> = {
  slow: "慢速",
  medium: "中速",
  fast: "快速"
};

export function formatContextLabel(items: string[]): string {
  return items
    .map((item) => {
      if (item in weatherLabels) return weatherLabels[item as Weather];
      if (item in timeOfDayLabels) return timeOfDayLabels[item as TimeOfDay];
      return item;
    })
    .join(" · ");
}

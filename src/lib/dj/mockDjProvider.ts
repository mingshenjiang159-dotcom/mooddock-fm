import type { DjTextProvider } from "@/lib/dj/types";
import { moodLabels, timeOfDayLabels, weatherLabels } from "@/lib/station/labels";
import type { StationState, Track } from "@/lib/station/types";

function weatherLine(state: StationState): string {
  if (state.weather === "rainy") return `${state.location}的雨还在。`;
  if (state.weather === "sunny") return `${state.location}今天的信号更明亮。`;
  return `${state.location}现在是${weatherLabels[state.weather]}背景。`;
}

export function generateDjLine(state: StationState, track: Track, event?: string): string {
  if (event) {
    return `${weatherLine(state)}你的状态变了，我会保留外面的天气氛围，把电台转向「${state.vibe}」。下一首是 "${track.title}"。`;
  }

  if (state.weather === "rainy" && state.currentMood === "sad") {
    return `${timeOfDayLabels[state.timeOfDay]}好。${weatherLine(state)}先不急着变热闹，我会把声音放轻一点，陪你把这段时间稳住。`;
  }

  return `${timeOfDayLabels[state.timeOfDay]}好。MoodDock 已调到「${state.vibe}」，当前心情是${moodLabels[state.currentMood]}。先从 "${track.title}" 开始。`;
}

export const mockDjProvider: DjTextProvider = {
  async generateOpening(state, queue) {
    return generateDjLine(state, queue[0]);
  },
  async generateTransition(state, previousTrack, nextTrack, userFeedback) {
    const event = userFeedback ? `"${userFeedback}"` : `from "${previousTrack.title}"`;
    return generateDjLine(state, nextTrack, event);
  }
};

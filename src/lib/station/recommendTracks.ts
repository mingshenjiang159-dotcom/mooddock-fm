import type { StationState, Track } from "@/lib/station/types";

function scoreTrack(station: StationState, track: Track): number {
  let score = 0;

  if (track.moodTags.includes(station.currentMood)) score += 3;
  if (track.weatherTags.includes(station.weather)) score += 2;
  if (track.sceneTags.includes(station.scene)) score += 2;
  score += 1 - Math.abs(track.energy - station.energy);
  if (track.tempo === station.tempo) score += 1;

  return score;
}

export function recommendTracks(
  station: StationState,
  tracks: Track[],
  currentTrackId?: string,
  limit = 6
): Track[] {
  return tracks
    .map((track, index) => ({
      track,
      index,
      score: scoreTrack(station, track) - (track.id === currentTrackId ? 1.5 : 0)
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ track }) => track);
}

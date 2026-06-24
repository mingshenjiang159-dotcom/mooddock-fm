import type { StationState, Track } from "@/lib/station/types";

export interface DjTextProvider {
  generateOpening(state: StationState, queue: Track[]): Promise<string>;
  generateTransition(
    state: StationState,
    previousTrack: Track,
    nextTrack: Track,
    userFeedback?: string
  ): Promise<string>;
}

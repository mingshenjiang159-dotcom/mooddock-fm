import { mockDjProvider } from "@/lib/dj/mockDjProvider";
import { demoTracks } from "@/lib/music/demoTracks";
import { createInitialStation } from "@/lib/station/createInitialStation";
import { recommendTracks } from "@/lib/station/recommendTracks";
import { transitionMood } from "@/lib/station/transitionMood";
import type { CreateStationInput, StationPayload, StationState } from "@/lib/station/types";

export async function buildInitialStationPayload(input: CreateStationInput): Promise<StationPayload> {
  const stationState = createInitialStation(input);
  const queue = recommendTracks(stationState, demoTracks);
  const currentTrack = queue[0];
  const djMessage = await mockDjProvider.generateOpening(stationState, queue);

  return { stationState, queue, currentTrack, djMessage };
}

export async function buildFeedbackStationPayload(
  stationState: StationState,
  message: string,
  currentTrackId?: string
): Promise<StationPayload> {
  const previousQueue = recommendTracks(stationState, demoTracks, currentTrackId);
  const previousTrack = previousQueue.find((track) => track.id === currentTrackId) ?? previousQueue[0];
  const nextStation = transitionMood(stationState, message);
  const queue = recommendTracks(nextStation, demoTracks, currentTrackId);
  const currentTrack = queue[0];
  const djMessage = await mockDjProvider.generateTransition(
    nextStation,
    previousTrack,
    currentTrack,
    message
  );

  return { stationState: nextStation, queue, currentTrack, djMessage };
}

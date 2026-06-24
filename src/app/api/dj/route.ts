import { NextResponse } from "next/server";
import { callDeepSeekDj, loadDeepSeekApiKey } from "@/lib/llm/deepseekClient";
import {
  normalizeLlmDjResult,
  type DeepSeekDjRequest,
  type NormalizedLlmDjResult,
  type QueueStrategy
} from "@/lib/llm/schema";
import { demoTracks } from "@/lib/music/demoTracks";
import { generateDjLine } from "@/lib/dj/mockDjProvider";
import { recommendTracks } from "@/lib/station/recommendTracks";
import { transitionMood } from "@/lib/station/transitionMood";
import type { StationPayload, StationState, Track } from "@/lib/station/types";

interface DjRouteResponse extends StationPayload {
  aiReply: string;
  provider: "deepseek" | "local";
}

function currentFromQueue(queue: Track[], fallback?: Track): Track {
  return queue[0] ?? fallback ?? demoTracks[0];
}

function scoreTrackWithStrategy(station: StationState, track: Track, strategy?: QueueStrategy): number {
  let score = 0;
  const prefer = (strategy?.prefer ?? []).join(" ").toLowerCase();
  const avoid = (strategy?.avoid ?? []).join(" ").toLowerCase();
  const targetMood = strategy?.targetMood?.toLowerCase();
  const targetEnergy =
    typeof strategy?.targetEnergy === "number" ? Math.min(1, Math.max(0, strategy.targetEnergy / 100)) : station.energy;

  if (targetMood && track.moodTags.includes(targetMood as never)) score += 4;
  if (track.moodTags.includes(station.currentMood)) score += 3;
  if (track.weatherTags.includes(station.weather)) score += 2;
  if (track.sceneTags.includes(station.scene)) score += 2;
  if (track.tempo === station.tempo) score += 1.5;
  if (prefer.includes(track.tempo)) score += 1;
  if (prefer.includes("rain") && track.weatherTags.includes("rainy")) score += 1.5;
  if (prefer.includes("uplifting") && track.moodTags.includes("happy")) score += 1.5;
  if ((station.currentMood === "happy" || station.scene === "celebration") && track.moodTags.includes("happy")) score += 2;
  if ((station.currentMood === "happy" || station.scene === "celebration") && track.energy >= 0.45 && track.energy <= 0.72) score += 2;
  if ((station.currentMood === "happy" || station.scene === "celebration") && track.tempo === "medium") score += 1.5;
  if ((station.currentMood === "focused" || station.scene === "work" || station.scene === "study") && track.moodTags.includes("focused")) score += 3;
  if ((station.currentMood === "focused" || station.scene === "work" || station.scene === "study") && track.tempo === "medium") score += 2;
  if ((station.currentMood === "focused" || station.scene === "work" || station.scene === "study") && track.energy >= 0.38 && track.energy <= 0.62) score += 2;
  if ((station.currentMood === "tired" || station.scene === "sleep") && track.tempo === "slow") score += 3;
  if ((station.currentMood === "tired" || station.scene === "sleep") && track.moodTags.includes("calm")) score += 2;
  if ((station.currentMood === "tired" || station.scene === "sleep") && track.energy <= 0.35) score += 3;
  if ((avoid.includes("loud") || avoid.includes("high energy")) && (track.tempo === "fast" || track.energy > 0.68)) score -= 4;
  if (avoid.includes("aggressive") && track.energy > 0.72) score -= 3;
  score += 1 - Math.abs(track.energy - targetEnergy);

  return score;
}

function recommendTracksWithStrategy(
  station: StationState,
  strategy?: QueueStrategy,
  currentTrackId?: string
): Track[] {
  return demoTracks
    .map((track, index) => ({
      index,
      track,
      score: scoreTrackWithStrategy(station, track, strategy) - (track.id === currentTrackId ? 1.2 : 0)
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 6)
    .map(({ track }) => track);
}

function buildStationFromLlm(
  request: DeepSeekDjRequest,
  result: NormalizedLlmDjResult
): StationState {
  const previous = request.stationState;
  const energy = Math.min(1, Math.max(0, result.energy / 100));

  return {
    ...previous,
    currentMood: result.currentMood,
    scene: result.scene,
    energy,
    tempo: result.tempo,
    vibe: result.vibe,
    stationName: result.stationName,
    stationSubtitle: result.stationSubtitle,
    atmosphereLines: result.atmosphereLines,
    lastUserFeedback: request.userMessage,
    transitionReason: {
      emotion: result.currentMood,
      event: result.transitionReason,
      constraint: result.constraint,
      scene: result.scene,
      previousEnergy: previous.energy,
      nextEnergy: energy,
      preservedContext: result.keptContext,
      summary: result.transitionReason
    },
    updatedAt: new Date().toISOString()
  };
}

async function fallbackMockDj(
  stationState: StationState,
  userMessage: string,
  currentTrackId?: string
): Promise<DjRouteResponse> {
  const previousQueue = recommendTracks(stationState, demoTracks, currentTrackId);
  const previousTrack = previousQueue.find((track) => track.id === currentTrackId) ?? previousQueue[0];
  const nextStation = transitionMood(stationState, userMessage);
  const queue = recommendTracks(nextStation, demoTracks, currentTrackId);
  const currentTrack = currentFromQueue(queue, previousTrack);
  const djMessage = generateDjLine(nextStation, currentTrack, userMessage);

  return {
    provider: "local",
    stationState: nextStation,
    queue,
    currentTrack,
    djMessage,
    aiReply: "我先根据本地规则帮你调频，稍后可以继续尝试 AI 调频。"
  };
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<DeepSeekDjRequest> & {
    currentTrackId?: string;
  };

  if (!body.userMessage || !body.stationState) {
    return NextResponse.json(
      { error: "userMessage and stationState are required" },
      { status: 400 }
    );
  }

  const currentTrackId = body.currentTrackId;
  const llmRequest: DeepSeekDjRequest = {
    userMessage: body.userMessage,
    stationState: body.stationState,
    currentTrack: body.currentTrack,
    recentMessages: body.recentMessages
  };
  const apiKey = await loadDeepSeekApiKey();

  if (!apiKey) {
    const fallback = await fallbackMockDj(body.stationState, body.userMessage, currentTrackId);
    return NextResponse.json(fallback);
  }

  try {
    const rawResult = await callDeepSeekDj(llmRequest);
    const result = normalizeLlmDjResult(rawResult, llmRequest.stationState);
    const stationState = buildStationFromLlm(llmRequest, result);
    const queue = recommendTracksWithStrategy(stationState, result.queueStrategy, currentTrackId);
    const currentTrack = {
      ...currentFromQueue(queue),
      atmosphereLines: stationState.atmosphereLines?.length
        ? stationState.atmosphereLines
        : currentFromQueue(queue).atmosphereLines
    };
    const normalizedQueue = queue.map((track) => (track.id === currentTrack.id ? currentTrack : track));

    return NextResponse.json({
      provider: "deepseek",
      stationState,
      queue: normalizedQueue,
      currentTrack,
      djMessage: result.djMessage,
      aiReply: result.aiReply
    } satisfies DjRouteResponse);
  } catch (error) {
    console.error("MoodDock DeepSeek tuning failed:", error);
    const fallback = await fallbackMockDj(body.stationState, body.userMessage, currentTrackId);
    return NextResponse.json(fallback);
  }
}

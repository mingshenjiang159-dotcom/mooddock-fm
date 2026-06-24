"use client";

import { create } from "zustand";
import { generateDjLine } from "@/lib/dj/mockDjProvider";
import { demoTracks } from "@/lib/music/demoTracks";
import { createInitialStation } from "@/lib/station/createInitialStation";
import { recommendTracks } from "@/lib/station/recommendTracks";
import { transitionMood } from "@/lib/station/transitionMood";
import type { CreateStationInput, Mood, Scene, StationState, Track, Weather } from "@/lib/station/types";

type DockMode = "compact" | "expanded";
type AiMode = "local" | "deepseek";

const defaultInput: CreateStationInput = {
  location: "Shanghai",
  weather: "rainy",
  mood: "sad",
  scene: "work"
};

const demoInitialNow = new Date("2026-06-16T13:00:00+08:00");
const initialStation = createInitialStation({ ...defaultInput, now: demoInitialNow });
const initialQueue = recommendTracks(initialStation, demoTracks);

interface StationStore {
  dockMode: DockMode;
  aiMode: AiMode;
  station: StationState;
  queue: Track[];
  currentTrack: Track;
  currentIndex: number;
  djMessage: string;
  isPlaying: boolean;
  progress: number;
  volume: number;
  isTuning: boolean;
  contextDraft: {
    location: string;
    weather: Weather;
    mood: Mood;
    scene: Scene;
  };
  chatLog: Array<{ role: "user" | "dj"; message: string }>;
  expandDock: () => void;
  collapseDock: () => void;
  toggleDockMode: () => void;
  setContextDraft: (patch: Partial<StationStore["contextDraft"]>) => void;
  regenerateStation: () => void;
  sendFeedback: (message: string) => Promise<void>;
  togglePlayback: () => void;
  nextTrack: () => void;
  previousTrack: () => void;
  setProgress: (progress: number) => void;
  setVolume: (volume: number) => void;
}

interface DjApiResponse {
  provider: AiMode;
  stationState: StationState;
  queue: Track[];
  currentTrack: Track;
  djMessage: string;
  aiReply: string;
}

function queueFor(station: StationState, currentTrackId?: string): Track[] {
  return recommendTracks(station, demoTracks, currentTrackId);
}

function currentFromQueue(queue: Track[], fallback: Track): Track {
  return queue[0] ?? fallback;
}

export const useStationStore = create<StationStore>((set, get) => ({
  dockMode: "compact",
  aiMode: "local",
  station: initialStation,
  queue: initialQueue,
  currentTrack: initialQueue[0],
  currentIndex: 0,
  djMessage: generateDjLine(initialStation, initialQueue[0]),
  isPlaying: false,
  progress: 18,
  volume: 72,
  isTuning: false,
  contextDraft: defaultInput,
  chatLog: [
    {
      role: "dj",
      message: generateDjLine(initialStation, initialQueue[0])
    }
  ],
  expandDock: () => set({ dockMode: "expanded" }),
  collapseDock: () => set({ dockMode: "compact" }),
  toggleDockMode: () =>
    set((state) => ({
      dockMode: state.dockMode === "compact" ? "expanded" : "compact"
    })),
  setContextDraft: (patch) =>
    set((state) => ({
      contextDraft: {
        ...state.contextDraft,
        ...patch
      }
    })),
  regenerateStation: () => {
    const nextStation = createInitialStation(get().contextDraft);
    const nextQueue = queueFor(nextStation);
    const currentTrack = currentFromQueue(nextQueue, get().currentTrack);
    const djMessage = generateDjLine(nextStation, currentTrack);

    set({
      station: nextStation,
      queue: nextQueue,
      currentTrack,
      currentIndex: 0,
      progress: 8,
      djMessage,
      chatLog: [{ role: "dj", message: djMessage }]
    });
  },
  sendFeedback: async (message) => {
    const trimmed = message.trim();
    if (!trimmed) return;

    const state = get();
    const nextChatLog = [
      ...state.chatLog.slice(-4),
      { role: "user" as const, message: trimmed }
    ];

    set({
      chatLog: nextChatLog,
      djMessage: "正在为你重新调频...",
      isTuning: true
    });

    try {
      const response = await fetch("/api/dj", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userMessage: trimmed,
          stationState: state.station,
          currentTrackId: state.currentTrack.id,
          currentTrack: {
            title: state.currentTrack.title,
            artist: state.currentTrack.artist
          },
          recentMessages: state.chatLog.slice(-4).map((item) => ({
            role: item.role === "dj" ? "ai" : "user",
            content: item.message
          }))
        })
      });

      if (!response.ok) {
        throw new Error(`DJ route failed with status ${response.status}`);
      }

      const payload = (await response.json()) as DjApiResponse;
      const nextStation = payload.stationState;

      set({
        aiMode: payload.provider,
        station: nextStation,
        queue: payload.queue,
        currentTrack: payload.currentTrack,
        currentIndex: 0,
        contextDraft: {
          location: nextStation.location,
          weather: nextStation.weather,
          mood: nextStation.currentMood,
          scene: nextStation.scene
        },
        progress: 3,
        isPlaying: true,
        isTuning: false,
        djMessage: payload.djMessage,
        chatLog: [
          ...nextChatLog.slice(-4),
          { role: "dj", message: payload.aiReply || payload.djMessage }
        ]
      });
    } catch (error) {
      console.error("MoodDock DJ feedback failed:", error);
      const currentState = get();
      const nextStation = transitionMood(state.station, trimmed);
      const nextQueue = queueFor(nextStation, state.currentTrack.id);
      const currentTrack = currentFromQueue(nextQueue, state.currentTrack);
      const djMessage = generateDjLine(nextStation, currentTrack, trimmed);

      set({
        aiMode: "local",
        station: nextStation,
        queue: nextQueue,
        currentTrack,
        currentIndex: 0,
        contextDraft: {
          location: nextStation.location,
          weather: nextStation.weather,
          mood: nextStation.currentMood,
          scene: nextStation.scene
        },
        progress: 3,
        isPlaying: true,
        isTuning: false,
        djMessage,
        chatLog: [
          ...currentState.chatLog.slice(-4),
          {
            role: "dj",
            message: "我先根据本地规则帮你调频，稍后可以继续尝试 AI 调频。"
          }
        ]
      });
    }
  },
  togglePlayback: () => set((state) => ({ isPlaying: !state.isPlaying })),
  nextTrack: () => {
    const state = get();
    const currentIndex = (state.currentIndex + 1) % state.queue.length;
    const currentTrack = state.queue[currentIndex];
    set({
      currentIndex,
      currentTrack,
      progress: 0,
      djMessage: generateDjLine(state.station, currentTrack, "manual skip")
    });
  },
  previousTrack: () => {
    const state = get();
    const currentIndex = (state.currentIndex - 1 + state.queue.length) % state.queue.length;
    const currentTrack = state.queue[currentIndex];
    set({
      currentIndex,
      currentTrack,
      progress: 0,
      djMessage: generateDjLine(state.station, currentTrack, "rewind")
    });
  },
  setProgress: (progress) => set({ progress: Math.min(100, Math.max(0, progress)) }),
  setVolume: (volume) => set({ volume: Math.min(100, Math.max(0, volume)) })
}));

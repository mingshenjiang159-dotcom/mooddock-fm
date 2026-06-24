export type Mood =
  | "calm"
  | "sad"
  | "happy"
  | "focused"
  | "tired"
  | "romantic"
  | "anxious"
  | "energetic";

export type Weather =
  | "sunny"
  | "cloudy"
  | "rainy"
  | "snowy"
  | "windy"
  | "foggy"
  | "unknown";

export type Scene =
  | "work"
  | "study"
  | "relax"
  | "sleep"
  | "commute"
  | "celebration";

export type TimeOfDay = "morning" | "afternoon" | "evening" | "night";

export type Tempo = "slow" | "medium" | "fast";

export interface StationState {
  location: string;
  weather: Weather;
  timeOfDay: TimeOfDay;
  baseMood: Mood;
  currentMood: Mood;
  scene: Scene;
  energy: number;
  tempo: Tempo;
  vibe: string;
  stationName: string;
  stationSubtitle?: string;
  djPersona: string;
  lastUserFeedback?: string;
  atmosphereLines?: string[];
  transitionReason?: {
    emotion?: Mood;
    event?: string;
    constraint?: string;
    scene?: Scene;
    energyPreference?: "lower" | "medium" | "higher";
    previousEnergy?: number;
    nextEnergy?: number;
    preservedContext: string[];
    summary: string;
  };
  updatedAt: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  src: string;
  duration?: number;
  moodTags: Mood[];
  weatherTags: Weather[];
  sceneTags: Scene[];
  energy: number;
  tempo: Tempo;
  description: string;
  atmosphereLines: string[];
}

export interface CreateStationInput {
  location: string;
  weather: Weather;
  mood: Mood;
  scene: Scene;
  now?: Date;
  energy?: number;
}

export interface StationPayload {
  stationState: StationState;
  queue: Track[];
  currentTrack: Track;
  djMessage: string;
}

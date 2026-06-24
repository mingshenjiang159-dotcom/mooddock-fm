import type { Track } from "@/lib/station/types";

export const demoTracks: Track[] = [
  {
    id: "track_001",
    title: "Windowlight Drizzle",
    artist: "Local Signal Lab",
    src: "/audio/windowlight-drizzle.mp3",
    duration: 188,
    moodTags: ["sad", "calm", "focused"],
    weatherTags: ["rainy", "foggy", "cloudy"],
    sceneTags: ["work", "study", "relax"],
    energy: 0.28,
    tempo: "slow",
    description: "Soft keys and rain-textured pads for staying gentle but present.",
    atmosphereLines: [
      "雨声还在窗边",
      "低落不需要被催促",
      "把今天先放慢一点",
      "你只要继续在这里呼吸"
    ]
  },
  {
    id: "track_002",
    title: "Offer Day Neon",
    artist: "Dockside Ensemble",
    src: "/audio/offer-day-neon.mp3",
    duration: 205,
    moodTags: ["happy", "energetic"],
    weatherTags: ["rainy", "cloudy", "sunny"],
    sceneTags: ["celebration", "commute", "relax"],
    energy: 0.72,
    tempo: "fast",
    description: "Rainy city-pop shimmer with a quiet celebration pulse.",
    atmosphereLines: [
      "雨声还在窗边",
      "但今天的心情已经变亮",
      "好消息不需要太吵",
      "轻轻庆祝就很好"
    ]
  },
  {
    id: "track_003",
    title: "Inbox Rain Loop",
    artist: "Terminal Garden",
    src: "/audio/inbox-rain-loop.mp3",
    duration: 224,
    moodTags: ["focused", "calm"],
    weatherTags: ["rainy", "cloudy", "unknown"],
    sceneTags: ["work", "study"],
    energy: 0.48,
    tempo: "medium",
    description: "Minimal percussion and muted chords for task flow.",
    atmosphereLines: [
      "把通知声放远一点",
      "让雨点替你计时",
      "一行一行推进",
      "专注也可以很温柔"
    ]
  },
  {
    id: "track_004",
    title: "Umbrella Victory Lap",
    artist: "Nite Tram Club",
    src: "/audio/umbrella-victory-lap.mp3",
    duration: 196,
    moodTags: ["happy", "energetic"],
    weatherTags: ["rainy", "windy", "cloudy"],
    sceneTags: ["celebration", "commute"],
    energy: 0.82,
    tempo: "fast",
    description: "Brighter drums for good news that still belongs to a rainy street.",
    atmosphereLines: [
      "伞面接住城市的光",
      "脚步比刚才轻快一点",
      "快乐不用冲破雨声",
      "它可以安静地发亮"
    ]
  },
  {
    id: "track_005",
    title: "Low Battery Moon",
    artist: "Sleep Mode Radio",
    src: "/audio/low-battery-moon.mp3",
    duration: 246,
    moodTags: ["tired", "calm"],
    weatherTags: ["foggy", "rainy", "snowy"],
    sceneTags: ["sleep", "relax"],
    energy: 0.18,
    tempo: "slow",
    description: "Sparse textures for decompression and late-night recovery.",
    atmosphereLines: [
      "电量慢慢降下来",
      "夜晚替你关掉噪音",
      "今天已经足够了",
      "把自己交给柔软的尾声"
    ]
  },
  {
    id: "track_006",
    title: "Clear Cache Focus",
    artist: "Blue Cursor",
    src: "/audio/clear-cache-focus.mp3",
    duration: 214,
    moodTags: ["focused", "calm"],
    weatherTags: ["sunny", "cloudy", "unknown"],
    sceneTags: ["work", "study"],
    energy: 0.55,
    tempo: "medium",
    description: "Clean synth arps and steady rhythm for writing and deep work.",
    atmosphereLines: [
      "光标在安静闪烁",
      "思路一点点变清楚",
      "别急着完成所有事",
      "先完成眼前这一段"
    ]
  },
  {
    id: "track_007",
    title: "Soft Signal Repair",
    artist: "Pocket Weather",
    src: "/audio/soft-signal-repair.mp3",
    duration: 230,
    moodTags: ["sad", "anxious", "calm"],
    weatherTags: ["rainy", "foggy", "snowy"],
    sceneTags: ["relax", "sleep", "work"],
    energy: 0.22,
    tempo: "slow",
    description: "A gentle bed for emotional support without forcing cheer.",
    atmosphereLines: [
      "不用马上开心起来",
      "阴影也有自己的节奏",
      "让声音托住你",
      "慢慢回到可呼吸的地方"
    ]
  },
  {
    id: "track_008",
    title: "Late Tram Spark",
    artist: "Pixel Avenue",
    src: "/audio/late-tram-spark.mp3",
    duration: 201,
    moodTags: ["happy", "romantic", "calm"],
    weatherTags: ["rainy", "windy", "cloudy"],
    sceneTags: ["commute", "relax", "celebration"],
    energy: 0.64,
    tempo: "medium",
    description: "Warm bass and tiny neon melodies for a lifted rainy evening.",
    atmosphereLines: [
      "晚风穿过站台灯",
      "雨后的路面在发亮",
      "心情被轻轻抬高",
      "下一站会更近一点"
    ]
  },
  {
    id: "track_009",
    title: "Sun Patch Sprint",
    artist: "Morning Patch",
    src: "/audio/sun-patch-sprint.mp3",
    duration: 176,
    moodTags: ["energetic", "happy"],
    weatherTags: ["sunny", "unknown"],
    sceneTags: ["commute", "celebration"],
    energy: 0.9,
    tempo: "fast",
    description: "Bright quick tempo for a clear-day confidence boost.",
    atmosphereLines: [
      "阳光落在肩上",
      "今天适合向前一点",
      "步伐不用解释",
      "你已经准备好出发"
    ]
  },
  {
    id: "track_010",
    title: "Study Lantern",
    artist: "Quiet Build",
    src: "/audio/study-lantern.mp3",
    duration: 219,
    moodTags: ["focused", "calm"],
    weatherTags: ["cloudy", "rainy", "foggy"],
    sceneTags: ["study", "work"],
    energy: 0.42,
    tempo: "medium",
    description: "A soft metronome for reading, coding, and patient progress.",
    atmosphereLines: [
      "书页和屏幕都安静下来",
      "节奏保持在中速",
      "不用追赶世界",
      "只要守住这一小时"
    ]
  }
];

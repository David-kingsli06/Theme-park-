export interface SceneConfig {
  id: string;
  name: string;
  startProgress: number; // 0.0 to 1.0 (relative to hero scroll)
  endProgress: number;   // 0.0 to 1.0
  peakProgress: number;  // point of highest focus/opacity
  startFrame: number;    // Exact matching video frame start
  endFrame: number;      // Exact matching video frame end
  tag: string;
  title: string;
  subtitle: string;
  position: "top-left" | "bottom-left" | "top-right" | "bottom-right" | "center-right" | "center-left";
  accentColor: string;
  rideStats?: {
    label: string;
    value: string;
  }[];
}

/**
 * Frame ranges, counted from the first frame shown:
 *
 * 1. Water Ride Flume & Double Splash: frames 1 - 41
 * 2. Cup & Saucer Spin: frames 42 - 101
 * 3. Bumper Cars Arena: frames 102 - 156
 * 4. Impact Collision & Climax: frames 157 - 176
 *
 * The files are numbered from 065: the footage before it was a storyboard.
 */
export const SCENE_CONFIGS: SceneConfig[] = [
  {
    id: "arrival",
    name: "The Arrival",
    startProgress: 0.00,
    endProgress: 0.09,
    peakProgress: 0.04,
    startFrame: 1,
    endFrame: 16,
    tag: "SCENE 01 / THE ARRIVAL",
    title: "THE ADVENTURE BEGINS",
    subtitle: "Hold on. The park is waiting.",
    position: "top-left",
    accentColor: "#f59e0b", // Amber / Gold
  },
  {
    id: "water_ride",
    name: "Aqueduct Flume",
    startProgress: 0.09,
    endProgress: 0.23,
    peakProgress: 0.16,
    startFrame: 17,
    endFrame: 41,
    tag: "SCENE 02 / HYDRO CANYON",
    title: "MAKE A SPLASH",
    subtitle: "Every turn brings a sudden rush of white water.",
    position: "top-right",
    accentColor: "#06b6d4", // Electric Cyan
    rideStats: [
      { label: "Water Flow", value: "12,000 L/min" },
      { label: "Drop", value: "24m" },
    ],
  },
  {
    id: "cup_saucer",
    name: "Centrifugal Whirl",
    startProgress: 0.23,
    endProgress: 0.57,
    peakProgress: 0.40,
    startFrame: 42,
    endFrame: 101,
    tag: "SCENE 03 / VORTEX CAROUSEL",
    title: "SPIN INTO THE FUN",
    subtitle: "Round and round, the kaleidoscopic rhythm never stops.",
    position: "bottom-right",
    accentColor: "#ec4899", // Vibrant Pink
    rideStats: [
      { label: "RPM", value: "45 RPM" },
      { label: "Motion", value: "Tri-Axial" },
    ],
  },
  {
    id: "bumper_cars",
    name: "Electric Arena",
    startProgress: 0.57,
    endProgress: 0.89,
    peakProgress: 0.73,
    startFrame: 102,
    endFrame: 156,
    tag: "SCENE 04 / KINETIC ARENA",
    title: "READY FOR IMPACT?",
    subtitle: "Your next collision is waiting. No brakes, pure momentum.",
    position: "top-left",
    accentColor: "#8b5cf6", // Electric Purple / Violet
    rideStats: [
      { label: "Grid Power", value: "48V DC" },
      { label: "Arena", value: "850 m²" },
    ],
  },
  {
    id: "climax_impact",
    name: "The Impact Climax",
    startProgress: 0.89,
    endProgress: 1.00,
    peakProgress: 0.95,
    startFrame: 157,
    endFrame: 176,
    tag: "CLIMAX / ZERO DISTANCE",
    title: "MOMENTUM UNLEASHED",
    subtitle: "Three legendary rides. One continuous pulse.",
    position: "bottom-left",
    accentColor: "#10b981", // Emerald
  },
];

export const TOTAL_FRAMES = 176;
// File number of the first frame shown.
const FIRST_FILE_NUMBER = 65;
export const FRAME_DIR = "/frames/coaster";

/**
 * Path of frame 1 to TOTAL_FRAMES: /frames/coaster/frame_065.webp to frame_240.webp
 */
export function getFramePath(index: number): string {
  const clamped = Math.max(1, Math.min(TOTAL_FRAMES, Math.round(index)));
  const padded = String(clamped + FIRST_FILE_NUMBER - 1).padStart(3, "0");
  return `${FRAME_DIR}/frame_${padded}.webp`;
}

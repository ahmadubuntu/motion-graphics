/**
 * Shared video canvas settings.
 *
 * Change these values once to switch the whole project
 * (e.g. 3840×2160 @ 60 for 4K).
 */
export const VIDEO = {
  width: 1920,
  height: 1080,
  fps: 30,
} as const;

/** Seconds → frames at the project fps. */
export const seconds = (s: number) => Math.round(s * VIDEO.fps);

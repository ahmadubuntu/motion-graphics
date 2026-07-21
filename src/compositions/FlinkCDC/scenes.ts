/**
 * Scene timeline for FlinkCDC visuals.
 * Narration text lives in voiceover/flink-cdc/ (not on-screen).
 */

export type SceneId =
  | 'intro'
  | 'capture'
  | 'pipeline'
  | 'operators'
  | 'sinks'
  | 'fraud'
  | 'compare'
  | 'summary';

export type Scene = {
  id: SceneId;
  label: string;
  /** Inclusive start frame */
  start: number;
  /** Exclusive end frame */
  end: number;
};

const s = (sec: number) => Math.round(sec * 30);

/** Crossfade length between scenes */
export const SCENE_FADE = 24;

export const SCENES: Scene[] = [
  {
    id: 'intro',
    label: '01  ·  OVERVIEW',
    start: 0,
    end: s(11),
  },
  {
    id: 'capture',
    label: '02  ·  CAPTURE CHANGES',
    start: s(11) - SCENE_FADE,
    end: s(26),
  },
  {
    id: 'pipeline',
    label: '03  ·  STREAMING PIPELINE',
    start: s(26) - SCENE_FADE,
    end: s(40),
  },
  {
    id: 'operators',
    label: '04  ·  FLINK OPERATORS',
    start: s(40) - SCENE_FADE,
    end: s(56),
  },
  {
    id: 'sinks',
    label: '05  ·  DELIVER',
    start: s(56) - SCENE_FADE,
    end: s(68),
  },
  {
    id: 'fraud',
    label: '06  ·  USE CASE · FRAUD',
    start: s(68) - SCENE_FADE,
    end: s(85),
  },
  {
    id: 'compare',
    label: '07  ·  FLINK  vs  DEBEZIUM',
    start: s(85) - SCENE_FADE,
    end: s(105),
  },
  {
    id: 'summary',
    label: '08  ·  SUMMARY',
    start: s(105) - SCENE_FADE,
    end: s(116),
  },
];

export const TOTAL_FRAMES = SCENES[SCENES.length - 1].end;

export const sceneById = (id: SceneId) => {
  const scene = SCENES.find((item) => item.id === id);
  if (!scene) throw new Error(`Unknown scene: ${id}`);
  return scene;
};

/** Smooth crossfade opacity for a scene window */
export const sceneOpacity = (
  frame: number,
  start: number,
  end: number,
  fade = SCENE_FADE,
) => {
  const fadeInEnd = start + fade;
  const fadeOutStart = end - fade;
  if (frame < start || frame >= end) return 0;
  if (frame < fadeInEnd) {
    return (frame - start) / fade;
  }
  if (frame > fadeOutStart) {
    return (end - frame) / fade;
  }
  return 1;
};

export const activeScene = (frame: number): Scene => {
  for (let i = SCENES.length - 1; i >= 0; i--) {
    if (frame >= SCENES[i].start) return SCENES[i];
  }
  return SCENES[0];
};

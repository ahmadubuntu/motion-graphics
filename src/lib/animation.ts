import {Easing, interpolate, spring} from 'remotion';

type EnterExitOpts = {
  frame: number;
  durationInFrames: number;
  fps: number;
  /** Frames used for enter / exit (defaults to ~0.4s). */
  transitionFrames?: number;
};

/**
 * Opacity that eases in at the start and out at the end so nothing hard-cuts.
 */
export const enterExitOpacity = ({
  frame,
  durationInFrames,
  transitionFrames = 12,
}: Omit<EnterExitOpts, 'fps'>) => {
  const exitStart = durationInFrames - transitionFrames;

  return (
    interpolate(frame, [0, transitionFrames], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }) *
    interpolate(frame, [exitStart, durationInFrames], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.in(Easing.cubic),
    })
  );
};

/**
 * Spring-driven progress (0 → 1) for enter, then interpolate back to 0 on exit.
 */
export const enterExitProgress = ({
  frame,
  durationInFrames,
  fps,
  transitionFrames = 12,
}: EnterExitOpts) => {
  const enter = spring({
    frame,
    fps,
    config: {damping: 200},
    durationInFrames: transitionFrames,
  });

  const exitStart = durationInFrames - transitionFrames;
  const exit = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  return enter * exit;
};

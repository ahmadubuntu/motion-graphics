import {z} from 'zod';
import {zColor} from '@remotion/zod-types';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {fontFamily} from '../lib/fonts';
import {enterExitOpacity} from '../lib/animation';

export const kineticTextSchema = z.object({
  text: z.string(),
  backgroundColor: zColor(),
  textColor: zColor(),
});

export type KineticTextProps = z.infer<typeof kineticTextSchema>;

export const kineticTextDefaultProps: KineticTextProps = {
  text: 'Motion starts here',
  backgroundColor: '#141414',
  textColor: '#f0f0f0',
};

export const KineticText: React.FC<KineticTextProps> = ({
  text,
  backgroundColor,
  textColor,
}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const words = text.split(' ');

  const containerOpacity = enterExitOpacity({
    frame,
    durationInFrames,
    transitionFrames: 10,
  });

  // Scale the whole line slightly on exit so it doesn't vanish mid-word
  const exitStart = durationInFrames - 12;
  const exitScale = interpolate(frame, [exitStart, durationInFrames], [1, 0.96], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily,
        color: textColor,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '0.35em',
          opacity: containerOpacity,
          transform: `scale(${exitScale})`,
          padding: '0 10%',
          maxWidth: '80%',
          fontSize: 84,
          fontWeight: 700,
          letterSpacing: '-0.03em',
          lineHeight: 1.15,
          textAlign: 'center',
        }}
      >
        {words.map((word, i) => {
          const delay = i * 4;
          const wordSpring = spring({
            frame: frame - delay,
            fps,
            config: {damping: 16, stiffness: 120},
          });
          const y = interpolate(wordSpring, [0, 1], [50, 0]);
          const opacity = interpolate(wordSpring, [0, 1], [0, 1]);

          return (
            <span
              key={`${word}-${i}`}
              style={{
                display: 'inline-block',
                opacity,
                transform: `translateY(${y}px)`,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

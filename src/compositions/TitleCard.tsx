import {z} from 'zod';
import {zColor} from '@remotion/zod-types';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {fontFamily} from '../lib/fonts';
import {enterExitOpacity, enterExitProgress} from '../lib/animation';

export const titleCardSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  backgroundColor: zColor(),
  textColor: zColor(),
});

export type TitleCardProps = z.infer<typeof titleCardSchema>;

export const titleCardDefaultProps: TitleCardProps = {
  title: 'Title Card',
  subtitle: 'A simple starting point',
  backgroundColor: '#1a1a1a',
  textColor: '#f5f5f5',
};

export const TitleCard: React.FC<TitleCardProps> = ({
  title,
  subtitle,
  backgroundColor,
  textColor,
}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  const opacity = enterExitOpacity({frame, durationInFrames});
  const progress = enterExitProgress({frame, durationInFrames, fps});
  const y = interpolate(progress, [0, 1], [40, 0]);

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
      {/* Example: play a short SFX shortly after the enter begins */}
      <Sequence from={8} durationInFrames={Math.round(fps * 0.5)}>
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.4} />
      </Sequence>

      <div
        style={{
          opacity,
          transform: `translateY(${y}px)`,
          textAlign: 'center',
          // Title-safe-ish padding (~10% inset)
          padding: '0 10%',
          maxWidth: '80%',
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: 96,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            lineHeight: 1.1,
          }}
        >
          {title}
        </h1>
        <p
          style={{
            margin: '24px 0 0',
            fontSize: 36,
            fontWeight: 400,
            opacity: 0.75,
          }}
        >
          {subtitle}
        </p>
      </div>
    </AbsoluteFill>
  );
};

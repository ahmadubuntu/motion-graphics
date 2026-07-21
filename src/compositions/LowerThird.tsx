import {z} from 'zod';
import {zColor} from '@remotion/zod-types';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {fontFamily} from '../lib/fonts';
import {enterExitOpacity, enterExitProgress} from '../lib/animation';

export const lowerThirdSchema = z.object({
  name: z.string(),
  role: z.string(),
  accentColor: zColor(),
  textColor: zColor(),
  backgroundColor: zColor(),
});

export type LowerThirdProps = z.infer<typeof lowerThirdSchema>;

export const lowerThirdDefaultProps: LowerThirdProps = {
  name: 'Alex Rivera',
  role: 'Designer',
  accentColor: '#4a4a4a',
  textColor: '#f5f5f5',
  backgroundColor: '#111111',
};

export const LowerThird: React.FC<LowerThirdProps> = ({
  name,
  role,
  accentColor,
  textColor,
  backgroundColor,
}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  const opacity = enterExitOpacity({frame, durationInFrames});
  const progress = enterExitProgress({frame, durationInFrames, fps});
  const x = interpolate(progress, [0, 1], [-80, 0]);

  return (
    <AbsoluteFill style={{backgroundColor}}>
      <div
        style={{
          position: 'absolute',
          // Lower-third / title-safe area (bottom-left inset)
          left: '8%',
          bottom: '12%',
          display: 'flex',
          alignItems: 'stretch',
          opacity,
          transform: `translateX(${x}px)`,
          fontFamily,
          color: textColor,
        }}
      >
        <div
          style={{
            width: 6,
            backgroundColor: accentColor,
            marginRight: 20,
            borderRadius: 2,
          }}
        />
        <div>
          <div
            style={{
              fontSize: 42,
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: '-0.01em',
            }}
          >
            {name}
          </div>
          <div
            style={{
              marginTop: 6,
              fontSize: 26,
              fontWeight: 400,
              opacity: 0.7,
            }}
          >
            {role}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

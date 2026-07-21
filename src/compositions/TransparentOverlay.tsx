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

export const transparentOverlaySchema = z.object({
  label: z.string(),
  badgeColor: zColor(),
  textColor: zColor(),
});

export type TransparentOverlayProps = z.infer<typeof transparentOverlaySchema>;

export const transparentOverlayDefaultProps: TransparentOverlayProps = {
  label: 'LIVE',
  badgeColor: '#222222',
  textColor: '#ffffff',
};

/**
 * Badge over a truly transparent canvas (no background fill).
 * Export with ProRes 4444 or PNG sequence to keep the alpha channel.
 */
export const TransparentOverlay: React.FC<TransparentOverlayProps> = ({
  label,
  badgeColor,
  textColor,
}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  const opacity = enterExitOpacity({frame, durationInFrames});
  const progress = enterExitProgress({frame, durationInFrames, fps});
  const scale = interpolate(progress, [0, 1], [0.85, 1]);

  return (
    // No backgroundColor → real alpha. Enable checkerboard in Studio to verify.
    <AbsoluteFill
      style={{
        backgroundColor: 'transparent',
        justifyContent: 'flex-start',
        alignItems: 'flex-end',
        padding: '8%',
      }}
    >
      <div
        style={{
          opacity,
          transform: `scale(${scale})`,
          backgroundColor: badgeColor,
          color: textColor,
          fontFamily,
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: '0.12em',
          padding: '14px 28px',
          borderRadius: 8,
        }}
      >
        {label}
      </div>
    </AbsoluteFill>
  );
};

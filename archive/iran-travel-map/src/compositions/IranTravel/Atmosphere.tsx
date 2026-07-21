import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {theme} from './theme';

/** Soft radial wash + drifting light orbs for depth (no clutter). */
export const Atmosphere: React.FC<{intensity: number}> = ({intensity}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 40) * 18;
  const drift2 = Math.cos(frame / 55) * 22;

  return (
    <AbsoluteFill style={{opacity: intensity, pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 50% 42%, ${theme.bg1} 0%, ${theme.bg0} 70%),
            radial-gradient(circle at 30% 20%, rgba(70, 130, 150, 0.12), transparent 45%),
            radial-gradient(circle at 72% 78%, rgba(232, 165, 75, 0.08), transparent 40%)
          `,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 520,
          height: 520,
          left: `calc(18% + ${drift}px)`,
          top: `calc(12% + ${drift2}px)`,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(120, 180, 200, 0.14), transparent 68%)',
          filter: 'blur(8px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 420,
          height: 420,
          right: `calc(10% + ${-drift}px)`,
          bottom: `calc(8% + ${drift2 * 0.5}px)`,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(232, 165, 75, 0.1), transparent 70%)',
          filter: 'blur(10px)',
        }}
      />
      {/* Fine film grain via SVG feTurbulence (Remotion-safe) */}
      <AbsoluteFill style={{opacity: interpolate(intensity, [0, 1], [0, 0.07])}}>
        <svg width="100%" height="100%" preserveAspectRatio="none">
          <filter id="grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.9"
              numOctaves={3}
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#grain)" opacity={0.5} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

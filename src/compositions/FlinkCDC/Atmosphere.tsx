import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {theme} from './theme';

export const Atmosphere: React.FC<{intensity: number}> = ({intensity}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 45) * 20;

  return (
    <AbsoluteFill style={{opacity: intensity, pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(ellipse 90% 70% at 50% 40%, ${theme.bg1} 0%, ${theme.bg0} 68%),
            radial-gradient(circle at 18% 25%, rgba(230, 82, 111, 0.12), transparent 42%),
            radial-gradient(circle at 82% 70%, rgba(62, 207, 207, 0.1), transparent 40%)
          `,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 480,
          height: 480,
          left: `calc(12% + ${drift}px)`,
          top: '8%',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(230,82,111,0.14), transparent 70%)',
          filter: 'blur(6px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 420,
          height: 420,
          right: `calc(8% + ${-drift}px)`,
          bottom: '10%',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(62,207,207,0.12), transparent 70%)',
          filter: 'blur(8px)',
        }}
      />
      <AbsoluteFill style={{opacity: interpolate(intensity, [0, 1], [0, 0.06])}}>
        <svg width="100%" height="100%" preserveAspectRatio="none">
          <filter id="flinkGrain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves={3}
              stitchTiles="stitch"
            />
          </filter>
          <rect
            width="100%"
            height="100%"
            filter="url(#flinkGrain)"
            opacity={0.45}
          />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

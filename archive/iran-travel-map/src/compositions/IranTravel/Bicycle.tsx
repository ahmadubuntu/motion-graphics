import {interpolate} from 'remotion';
import {theme} from './theme';

type Props = {
  x: number;
  y: number;
  angle: number;
  progress: number;
  opacity: number;
};

/** Compact side-view bicycle mark that reads at map scale. */
export const Bicycle: React.FC<Props> = ({x, y, angle, progress, opacity}) => {
  const bounce = Math.sin(progress * Math.PI * 18) * 1.6;
  const wheelSpin = progress * 720;

  return (
    <g
      opacity={opacity}
      transform={`translate(${x}, ${y + bounce}) rotate(${angle})`}
      style={{filter: `drop-shadow(0 0 6px ${theme.routeGlow})`}}
    >
      {/* Soft ground glow */}
      <ellipse
        cx={0}
        cy={10}
        rx={14}
        ry={4}
        fill={theme.routeSoft}
        opacity={0.7}
      />
      <g transform="translate(-16, -10) scale(0.95)">
        {/* Frame */}
        <path
          d="M8 14 L16 4 L26 14 M16 4 L16 0 M12 8 L22 8"
          fill="none"
          stroke={theme.bike}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Seat + bars */}
        <path
          d="M13 0 H19 M26 14 L30 8"
          fill="none"
          stroke={theme.route}
          strokeWidth={2}
          strokeLinecap="round"
        />
        {/* Wheels */}
        <g transform={`rotate(${wheelSpin} 8 14)`}>
          <circle
            cx={8}
            cy={14}
            r={5.5}
            fill="none"
            stroke={theme.bike}
            strokeWidth={1.8}
          />
          <line
            x1={8}
            y1={8.5}
            x2={8}
            y2={19.5}
            stroke={theme.route}
            strokeWidth={1}
            opacity={0.8}
          />
          <line
            x1={2.5}
            y1={14}
            x2={13.5}
            y2={14}
            stroke={theme.route}
            strokeWidth={1}
            opacity={0.8}
          />
        </g>
        <g transform={`rotate(${-wheelSpin} 26 14)`}>
          <circle
            cx={26}
            cy={14}
            r={5.5}
            fill="none"
            stroke={theme.bike}
            strokeWidth={1.8}
          />
          <line
            x1={26}
            y1={8.5}
            x2={26}
            y2={19.5}
            stroke={theme.route}
            strokeWidth={1}
            opacity={0.8}
          />
          <line
            x1={20.5}
            y1={14}
            x2={31.5}
            y2={14}
            stroke={theme.route}
            strokeWidth={1}
            opacity={0.8}
          />
        </g>
        {/* Rider hint */}
        <circle cx={17} cy={2.5} r={2.2} fill={theme.pin} />
      </g>
      {/* Motion streak */}
      <line
        x1={-22}
        y1={2}
        x2={-10}
        y2={2}
        stroke={theme.route}
        strokeWidth={1.5}
        strokeLinecap="round"
        opacity={interpolate(progress, [0, 0.05, 0.95, 1], [0, 0.55, 0.55, 0])}
      />
    </g>
  );
};

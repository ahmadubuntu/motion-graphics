import {interpolate, spring} from 'remotion';
import {CITIES, IRAN_PROVINCES, IRAN_VIEWBOX} from '../../data/iranMap';
import {angleOnRoute, pointOnRoute, routePathD} from './geometry';
import {Bicycle} from './Bicycle';
import {theme} from './theme';

type Props = {
  frame: number;
  fps: number;
  /** 0–1 province color reveal */
  fillProgress: number;
  /** 0–1 outer border draw */
  borderProgress: number;
  /** 0–1 route draw */
  routeProgress: number;
  /** 0–1 bike travel along route */
  bikeProgress: number;
  showBike: number;
  highlightTravel: number;
};

const provinceFill = (
  id: string,
  index: number,
  fillProgress: number,
  highlightTravel: number,
) => {
  const staggered = interpolate(
    fillProgress,
    [index / 40, Math.min(1, index / 40 + 0.35)],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  let base: string = index % 2 === 0 ? theme.land : theme.landAlt;
  if (id === 'Tehran') {
    base = theme.landTehran;
  }
  if (id === 'Esfahan') {
    base = theme.landEsfahan;
  }

  const highlightBoost =
    (id === 'Tehran' || id === 'Esfahan' || id === 'Qom' || id === 'Markazi') &&
    highlightTravel > 0
      ? highlightTravel * 0.35
      : 0;

  return {
    fill: base,
    opacity: 0.25 + staggered * 0.75 + highlightBoost * 0.2,
  };
};

const CityPin: React.FC<{
  x: number;
  y: number;
  label: string;
  appear: number;
  pulse: number;
  align?: 'left' | 'right';
}> = ({x, y, label, appear, pulse, align = 'right'}) => {
  const scale = 0.6 + appear * 0.4;
  const labelX = align === 'right' ? 14 : -14;
  const anchor = align === 'right' ? 'start' : 'end';

  return (
    <g opacity={appear} transform={`translate(${x}, ${y}) scale(${scale})`}>
      <circle
        r={10 + pulse * 8}
        fill="none"
        stroke={theme.route}
        strokeWidth={1.2}
        opacity={0.45 * (1 - pulse)}
      />
      <circle r={5.5} fill={theme.route} opacity={0.95} />
      <circle r={2.2} fill={theme.ink} />
      <text
        x={labelX}
        y={-12}
        fill={theme.ink}
        fontSize={13}
        fontWeight={600}
        textAnchor={anchor}
        style={{letterSpacing: '0.04em'}}
      >
        {label}
      </text>
    </g>
  );
};

export const IranMap: React.FC<Props> = ({
  frame,
  fps,
  fillProgress,
  borderProgress,
  routeProgress,
  bikeProgress,
  showBike,
  highlightTravel,
}) => {
  const bike = pointOnRoute(bikeProgress);
  const bikeAngle = angleOnRoute(bikeProgress);

  const tehranAppear = spring({
    frame: frame - 150,
    fps,
    config: {damping: 16, stiffness: 120},
  });
  const isfahanAppear = spring({
    frame: frame - 195,
    fps,
    config: {damping: 16, stiffness: 120},
  });

  const pulseT =
    (Math.sin((frame / fps) * Math.PI * 2) + 1) / 2;
  const pulseI =
    (Math.sin((frame / fps) * Math.PI * 2 + 1.2) + 1) / 2;

  return (
    <svg
      viewBox={IRAN_VIEWBOX}
      width="100%"
      height="100%"
      style={{overflow: 'visible'}}
    >
      <defs>
        <filter id="mapGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="routeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F2D39A" />
          <stop offset="55%" stopColor={theme.route} />
          <stop offset="100%" stopColor="#C47A2C" />
        </linearGradient>
        <filter id="routeBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
      </defs>

      {/* Soft country under-glow */}
      <g opacity={interpolate(fillProgress, [0, 0.4], [0, 0.9], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })}>
        {IRAN_PROVINCES.map((p) => (
          <path
            key={`glow-${p.id}`}
            d={p.d}
            fill={theme.glow}
            opacity={0.08}
            transform="translate(0, 4)"
          />
        ))}
      </g>

      {/* Provinces */}
      <g>
        {IRAN_PROVINCES.map((p, i) => {
          const {fill, opacity} = provinceFill(
            p.id,
            i,
            fillProgress,
            highlightTravel,
          );
          return (
            <path
              key={p.id}
              d={p.d}
              fill={fill}
              fillOpacity={opacity}
              stroke={theme.border}
              strokeWidth={0.6}
              strokeOpacity={0.35 + fillProgress * 0.45}
            />
          );
        })}
      </g>

      {/* National outline draw-on */}
      <g filter="url(#mapGlow)">
        {IRAN_PROVINCES.map((p) => (
          <path
            key={`outline-${p.id}`}
            d={p.d}
            fill="none"
            stroke={theme.borderStrong}
            strokeWidth={1.15}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - borderProgress}
            strokeLinejoin="round"
            opacity={0.85}
          />
        ))}
      </g>

      {/* Route glow + core */}
      <path
        d={routePathD}
        fill="none"
        stroke={theme.routeGlow}
        strokeWidth={7}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - routeProgress}
        opacity={0.45}
        filter="url(#routeBlur)"
      />
      <path
        d={routePathD}
        fill="none"
        stroke="url(#routeGrad)"
        strokeWidth={2.8}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - routeProgress}
      />
      {/* Dashed travel lane */}
      <path
        d={routePathD}
        fill="none"
        stroke={theme.ink}
        strokeWidth={1}
        strokeLinecap="round"
        strokeDasharray="3 5"
        pathLength={1}
        strokeDashoffset={1 - routeProgress}
        opacity={0.35 * routeProgress}
      />

      <CityPin
        x={CITIES.tehran.x}
        y={CITIES.tehran.y}
        label={CITIES.tehran.label}
        appear={tehranAppear}
        pulse={pulseT}
        align="right"
      />
      <CityPin
        x={CITIES.isfahan.x}
        y={CITIES.isfahan.y}
        label={CITIES.isfahan.label}
        appear={isfahanAppear}
        pulse={pulseI}
        align="left"
      />

      {showBike > 0.01 ? (
        <Bicycle
          x={bike.x}
          y={bike.y}
          angle={bikeAngle}
          progress={bikeProgress}
          opacity={showBike}
        />
      ) : null}
    </svg>
  );
};

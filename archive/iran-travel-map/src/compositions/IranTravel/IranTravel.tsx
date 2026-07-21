import {z} from 'zod';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {outfit} from '../../lib/fonts';
import {CITIES, IRAN_HEIGHT, IRAN_WIDTH} from '../../data/iranMap';
import {Atmosphere} from './Atmosphere';
import {IranMap} from './IranMap';
import {pointOnRoute} from './geometry';
import {theme} from './theme';

export const iranTravelSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
});

export type IranTravelProps = z.infer<typeof iranTravelSchema>;

export const iranTravelDefaultProps: IranTravelProps = {
  title: 'Tehran → Isfahan',
  subtitle: 'A bicycle crossing of central Iran',
};

/**
 * Timeline (30fps, ~20s):
 * 0–70     cold open + distant map
 * 70–160   zoom in, provinces fill, borders draw
 * 150–210  city pins
 * 210–270  route draws
 * 270–480  bicycle travels + camera follows corridor
 * 480–600  arrival hold + titles settle out
 */
export const IranTravel: React.FC<IranTravelProps> = ({title, subtitle}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames, width, height} = useVideoConfig();

  const fillProgress = interpolate(frame, [55, 150], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const borderProgress = interpolate(frame, [90, 180], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  const routeProgress = interpolate(frame, [210, 275], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const bikeProgress = interpolate(frame, [275, 480], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  const showBike = interpolate(frame, [268, 285, 500, 545], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const highlightTravel = interpolate(frame, [200, 260], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Camera: overview → Iran → corridor follow → Isfahan settle
  const mapFocus = (() => {
    if (frame < 275) {
      const overviewX = IRAN_WIDTH * 0.5;
      const overviewY = IRAN_HEIGHT * 0.48;
      const mid = {
        x: (CITIES.tehran.x + CITIES.isfahan.x) / 2,
        y: (CITIES.tehran.y + CITIES.isfahan.y) / 2,
      };
      const t = interpolate(frame, [40, 200], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      return {
        x: interpolate(t, [0, 1], [overviewX, mid.x]),
        y: interpolate(t, [0, 1], [overviewY, mid.y]),
      };
    }
    const along = pointOnRoute(bikeProgress);
    const end = CITIES.isfahan;
    const settle = interpolate(frame, [480, 560], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    return {
      x: interpolate(settle, [0, 1], [along.x, end.x]),
      y: interpolate(settle, [0, 1], [along.y - 8, end.y]),
    };
  })();

  const scale = interpolate(
    frame,
    [0, 50, 200, 275, 480, 560],
    [0.48, 0.82, 1.18, 1.62, 2.15, 2.35],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    },
  );

  // Map stage — camera pans/zooms by translating opposite the focus point
  const mapStageH = height * 0.92;
  const mapStageW = (mapStageH * IRAN_WIDTH) / IRAN_HEIGHT;
  const unit = mapStageW / IRAN_WIDTH;

  const introTitle = spring({
    frame: frame - 8,
    fps,
    config: {damping: 200},
  });
  const introOut = interpolate(frame, [95, 125], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const endCardIn = spring({
    frame: frame - 500,
    fps,
    config: {damping: 18, stiffness: 90},
  });
  const globalExit = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const distanceKm = Math.round(bikeProgress * 450);
  const hudOpacity = interpolate(frame, [270, 290, 490, 520], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg0,
        fontFamily: outfit,
        opacity: globalExit,
      }}
    >
      <Atmosphere
        intensity={interpolate(frame, [0, 40], [0.4, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })}
      />

      {/* Soft whoosh as the ride begins */}
      <Sequence from={270} durationInFrames={20}>
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.35} />
      </Sequence>

      {/* Map camera stage */}
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: mapStageW,
            height: mapStageH,
            transform: [
              `translate(${width / 2}px, ${height / 2}px)`,
              `scale(${scale})`,
              `translate(${-mapFocus.x * unit}px, ${-mapFocus.y * unit}px)`,
            ].join(' '),
            transformOrigin: '0 0',
            willChange: 'transform',
          }}
        >
          <IranMap
            frame={frame}
            fps={fps}
            fillProgress={fillProgress}
            borderProgress={borderProgress}
            routeProgress={routeProgress}
            bikeProgress={bikeProgress}
            showBike={showBike}
            highlightTravel={highlightTravel}
          />
        </div>
      </AbsoluteFill>

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 70% 65% at 50% 48%, transparent 40%, rgba(7,11,20,0.55) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Intro title */}
      <AbsoluteFill
        style={{
          justifyContent: 'flex-end',
          alignItems: 'flex-start',
          padding: '0 8% 10%',
          opacity: introTitle * introOut,
        }}
      >
        <div
          style={{
            transform: `translateY(${interpolate(introTitle, [0, 1], [24, 0])}px)`,
          }}
        >
          <div
            style={{
              fontSize: 15,
              letterSpacing: '0.42em',
              textTransform: 'uppercase',
              color: theme.route,
              fontWeight: 600,
              marginBottom: 14,
            }}
          >
            Islamic Republic of Iran
          </div>
          <div
            style={{
              fontSize: 72,
              fontWeight: 700,
              color: theme.ink,
              letterSpacing: '-0.03em',
              lineHeight: 1.05,
            }}
          >
            Central Plateau
          </div>
        </div>
      </AbsoluteFill>

      {/* Travel HUD */}
      <div
        style={{
          position: 'absolute',
          top: '8%',
          right: '7%',
          opacity: hudOpacity,
          textAlign: 'right',
          color: theme.ink,
        }}
      >
        <div
          style={{
            fontSize: 13,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: theme.muted,
            marginBottom: 8,
          }}
        >
          Route progress
        </div>
        <div style={{fontSize: 42, fontWeight: 700, letterSpacing: '-0.02em'}}>
          {distanceKm}
          <span style={{fontSize: 20, marginLeft: 8, color: theme.muted}}>
            km
          </span>
        </div>
        <div
          style={{
            marginTop: 14,
            width: 180,
            height: 3,
            background: 'rgba(244,241,234,0.12)',
            borderRadius: 2,
            overflow: 'hidden',
            marginLeft: 'auto',
          }}
        >
          <div
            style={{
              width: `${bikeProgress * 100}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${theme.route}, #F2D39A)`,
            }}
          />
        </div>
      </div>

      {/* End card */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          opacity: endCardIn,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            textAlign: 'center',
            transform: `translateY(${interpolate(endCardIn, [0, 1], [30, 0])}px)`,
            padding: '28px 48px',
            background: 'rgba(7, 11, 20, 0.55)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(232, 165, 75, 0.28)',
            borderRadius: 4,
          }}
        >
          <div
            style={{
              fontSize: 14,
              letterSpacing: '0.35em',
              textTransform: 'uppercase',
              color: theme.route,
              marginBottom: 12,
              fontWeight: 600,
            }}
          >
            Journey complete
          </div>
          <div
            style={{
              fontSize: 56,
              fontWeight: 700,
              color: theme.ink,
              letterSpacing: '-0.03em',
            }}
          >
            {title}
          </div>
          <div
            style={{
              marginTop: 12,
              fontSize: 22,
              color: theme.muted,
              fontWeight: 400,
            }}
          >
            {subtitle}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

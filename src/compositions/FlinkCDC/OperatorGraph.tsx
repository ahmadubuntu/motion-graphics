import {Easing, interpolate, spring} from 'remotion';
import {theme} from './theme';

type Props = {
  frame: number;
  fps: number;
  progress: number;
};

const OPS = [
  {label: 'Source', sub: 'postgres-cdc', x: 80},
  {label: 'Filter', sub: 'incremental ops', x: 300},
  {label: 'KeyBy', sub: 'order_id', x: 520},
  {label: 'Process', sub: 'enrich · dedupe', x: 740},
  {label: 'Sink', sub: 'upsert-kafka', x: 960},
];

/** Horizontal Flink operator chain with parallel task slots. */
export const OperatorGraph: React.FC<Props> = ({frame, fps, progress}) => {
  return (
    <div style={{width: 1120, position: 'relative', height: 220}}>
      {/* Backbone */}
      <div
        style={{
          position: 'absolute',
          left: 120,
          right: 120,
          top: 78,
          height: 3,
          background: `linear-gradient(90deg, ${theme.stream}, ${theme.flink}, ${theme.stream})`,
          opacity: interpolate(progress, [0, 0.3], [0, 0.7], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          boxShadow: `0 0 16px ${theme.flinkSoft}`,
          transformOrigin: 'left center',
          transform: `scaleX(${interpolate(progress, [0, 0.5], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.cubic),
          })})`,
        }}
      />

      {OPS.map((op, i) => {
        const enter = spring({
          frame: frame - (10 + i * 8),
          fps,
          config: {damping: 16, stiffness: 120},
        });
        const lit = interpolate(
          progress,
          [i / OPS.length, (i + 0.6) / OPS.length],
          [0.25, 1],
          {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
        );

        return (
          <div
            key={op.label}
            style={{
              position: 'absolute',
              left: op.x,
              top: 28,
              width: 150,
              opacity: enter,
              transform: `translateY(${interpolate(enter, [0, 1], [20, 0])}px)`,
            }}
          >
            <div
              style={{
                background: theme.node,
                border: `1px solid ${theme.flink}${Math.round(40 + lit * 80)
                  .toString(16)
                  .padStart(2, '0')}`,
                borderRadius: 10,
                padding: '14px 12px',
                textAlign: 'center',
                boxShadow:
                  lit > 0.6 ? `0 0 22px ${theme.flinkSoft}` : 'none',
              }}
            >
              <div
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: theme.ink,
                }}
              >
                {op.label}
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: theme.muted,
                  marginTop: 4,
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                }}
              >
                {op.sub}
              </div>
            </div>
            {/* Parallelism ticks */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: 5,
                marginTop: 10,
                opacity: lit,
              }}
            >
              {[0, 1, 2].map((slot) => (
                <div
                  key={slot}
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 2,
                    background: theme.stream,
                    opacity: 0.35 + ((frame + i * 7 + slot * 11) % 20) / 30,
                    boxShadow: `0 0 6px ${theme.streamSoft}`,
                  }}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

import {interpolate, spring} from 'remotion';
import {theme} from './theme';

const SINKS = [
  {label: 'Kafka', sub: 'upsert topic', accent: theme.flink},
  {label: 'Iceberg', sub: 'lakehouse', accent: theme.stream},
  {label: 'OpenSearch', sub: 'indexed docs', accent: theme.update},
  {label: 'OLAP DB', sub: 'analytics', accent: theme.insert},
];

type Props = {
  frame: number;
  fps: number;
  progress: number;
};

export const SinkFanout: React.FC<Props> = ({frame, fps, progress}) => {
  return (
    <div
      style={{
        display: 'flex',
        gap: 22,
        justifyContent: 'center',
        alignItems: 'stretch',
      }}
    >
      {SINKS.map((sink, i) => {
        const enter = spring({
          frame: frame - i * 6,
          fps,
          config: {damping: 16, stiffness: 120},
        });
        const lit = interpolate(
          progress,
          [i * 0.12, i * 0.12 + 0.25],
          [0.3, 1],
          {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
        );

        return (
          <div
            key={sink.label}
            style={{
              width: 200,
              opacity: enter * interpolate(progress, [0, 0.15], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
              transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px)`,
              background: theme.panel,
              border: `1px solid ${sink.accent}55`,
              borderRadius: 12,
              padding: '22px 18px',
              textAlign: 'center',
              boxShadow: lit > 0.7 ? `0 0 28px ${sink.accent}44` : 'none',
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: sink.accent,
                margin: '0 auto 14px',
                boxShadow: `0 0 12px ${sink.accent}`,
                opacity: 0.5 + lit * 0.5,
              }}
            />
            <div
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: theme.ink,
              }}
            >
              {sink.label}
            </div>
            <div
              style={{
                marginTop: 6,
                fontSize: 13,
                color: theme.muted,
              }}
            >
              {sink.sub}
            </div>
          </div>
        );
      })}
    </div>
  );
};

import {interpolate, spring} from 'remotion';
import {theme} from './theme';

type Col = {
  title: string;
  subtitle: string;
  accent: string;
  pros: string[];
  cons: string[];
};

const COLS: Col[] = [
  {
    title: 'Debezium',
    subtitle: 'CDC platform → usually Kafka',
    accent: theme.stream,
    pros: [
      'Mature CDC for many databases',
      'Kafka Connect ecosystem',
      'Great as a change event bus',
      'Operational patterns are well known',
    ],
    cons: [
      'Not a full stream processor',
      'Complex stateful logic lives elsewhere',
      'Extra services for enrich / windows',
      'E2E exactly-once needs careful design',
    ],
  },
  {
    title: 'Apache Flink',
    subtitle: 'Stream engine (+ Flink CDC)',
    accent: theme.flink,
    pros: [
      'Stateful processing & windows',
      'CDC → transform → sink in one job',
      'Checkpoints / recovery built-in',
      'Fan-out to Kafka, lake, search, OLAP',
    ],
    cons: [
      'Heavier runtime to operate',
      'Steeper learning curve',
      'Overkill if you only need Kafka CDC',
      'CDC connectors still need tuning',
    ],
  },
];

type Props = {
  localFrame: number;
  fps: number;
};

export const CompareFlinkDebezium: React.FC<Props> = ({localFrame, fps}) => {
  const noteIn = spring({
    frame: localFrame - 280,
    fps,
    config: {damping: 18, stiffness: 100},
  });

  return (
    <div style={{width: '100%', maxWidth: 1280}}>
      <div
        style={{
          fontSize: 13,
          letterSpacing: '0.28em',
          color: theme.update,
          fontWeight: 600,
          marginBottom: 10,
        }}
      >
        FLINK  vs  DEBEZIUM
      </div>
      <div
        style={{
          fontSize: 34,
          fontWeight: 700,
          letterSpacing: '-0.025em',
          marginBottom: 8,
        }}
      >
        Complementary layers — not always rivals
      </div>
      <div
        style={{
          fontSize: 17,
          color: theme.muted,
          marginBottom: 28,
          maxWidth: 900,
        }}
      >
        Debezium shines at capturing changes. Flink shines at processing them.
        Flink CDC often embeds Debezium under the hood.
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 24,
        }}
      >
        {COLS.map((col, colIndex) => {
          const colEnter = spring({
            frame: localFrame - (20 + colIndex * 12),
            fps,
            config: {damping: 16, stiffness: 110},
          });
          return (
            <div
              key={col.title}
              style={{
                opacity: colEnter,
                transform: `translateY(${interpolate(colEnter, [0, 1], [18, 0])}px)`,
                background: theme.panel,
                border: `1px solid ${col.accent}44`,
                borderRadius: 14,
                padding: 22,
                boxShadow: `0 0 28px ${col.accent}14`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  marginBottom: 18,
                  gap: 12,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 700,
                      color: theme.ink,
                    }}
                  >
                    {col.title}
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      fontSize: 13,
                      color: theme.muted,
                    }}
                  >
                    {col.subtitle}
                  </div>
                </div>
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 3,
                    background: col.accent,
                    boxShadow: `0 0 12px ${col.accent}`,
                    flexShrink: 0,
                  }}
                />
              </div>

              <Section
                title="Pros"
                color={theme.insert}
                items={col.pros}
                localFrame={localFrame}
                fps={fps}
                delay={40 + colIndex * 8}
              />
              <div style={{height: 14}} />
              <Section
                title="Cons"
                color={theme.delete}
                items={col.cons}
                localFrame={localFrame}
                fps={fps}
                delay={120 + colIndex * 8}
              />
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 22,
          opacity: noteIn,
          transform: `translateY(${interpolate(noteIn, [0, 1], [12, 0])}px)`,
          padding: '14px 18px',
          borderRadius: 10,
          background: 'rgba(240, 180, 41, 0.08)',
          border: `1px solid ${theme.update}55`,
          fontSize: 15,
          color: theme.ink,
          lineHeight: 1.45,
        }}
      >
        <span style={{color: theme.update, fontWeight: 700}}>Rule of thumb: </span>
        Need a change bus into Kafka? Start with Debezium. Need real-time logic,
        windows, and multi-sink delivery? Use Flink — often with Debezium-based
        CDC sources.
      </div>
    </div>
  );
};

const Section: React.FC<{
  title: string;
  color: string;
  items: string[];
  localFrame: number;
  fps: number;
  delay: number;
}> = ({title, color, items, localFrame, fps, delay}) => (
  <div>
    <div
      style={{
        fontSize: 12,
        letterSpacing: '0.2em',
        fontWeight: 700,
        color,
        marginBottom: 10,
      }}
    >
      {title.toUpperCase()}
    </div>
    {items.map((item, i) => {
      const enter = spring({
        frame: localFrame - (delay + i * 10),
        fps,
        config: {damping: 18, stiffness: 130},
      });
      return (
        <div
          key={item}
          style={{
            opacity: enter,
            display: 'flex',
            gap: 10,
            alignItems: 'flex-start',
            marginBottom: 8,
            fontSize: 14,
            color: theme.ink,
            lineHeight: 1.35,
          }}
        >
          <span style={{color, fontWeight: 700, marginTop: 1}}>·</span>
          <span>{item}</span>
        </div>
      );
    })}
  </div>
);

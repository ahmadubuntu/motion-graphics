import {Easing, interpolate, spring} from 'remotion';
import {theme} from './theme';

type Tx = {
  id: string;
  amount: string;
  at: number;
  risky?: boolean;
};

const TXS: Tx[] = [
  {id: 'tx-441', amount: '$42', at: 40},
  {id: 'tx-442', amount: '$38', at: 70},
  {id: 'tx-443', amount: '$1,290', at: 110, risky: true},
  {id: 'tx-444', amount: '$980', at: 145, risky: true},
  {id: 'tx-445', amount: '$1,050', at: 180, risky: true},
];

type Props = {
  localFrame: number;
  fps: number;
};

export const FraudExample: React.FC<Props> = ({localFrame, fps}) => {
  const alertIn = spring({
    frame: localFrame - 210,
    fps,
    config: {damping: 14, stiffness: 120},
  });

  const score = interpolate(localFrame, [100, 220], [12, 91], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div style={{width: '100%', maxWidth: 1240}}>
      <div
        style={{
          fontSize: 13,
          letterSpacing: '0.28em',
          color: theme.delete,
          fontWeight: 600,
          marginBottom: 10,
        }}
      >
        USE CASE · FRAUD DETECTION
      </div>
      <div
        style={{
          fontSize: 36,
          fontWeight: 700,
          letterSpacing: '-0.025em',
          marginBottom: 8,
        }}
      >
        Catch abuse as the row is written
      </div>
      <div
        style={{
          fontSize: 17,
          color: theme.muted,
          marginBottom: 36,
          maxWidth: 820,
        }}
      >
        CDC streams payment inserts into Flink; keyed windows score velocity and
        amount spikes in near real time.
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.15fr 0.95fr 0.9fr',
          gap: 22,
          alignItems: 'stretch',
        }}
      >
        {/* Payments stream */}
        <div
          style={{
            background: theme.panel,
            border: `1px solid ${theme.panelBorder}`,
            borderRadius: 14,
            padding: 20,
            minHeight: 320,
          }}
        >
          <div
            style={{
              fontSize: 12,
              letterSpacing: '0.2em',
              color: theme.stream,
              fontWeight: 600,
              marginBottom: 14,
            }}
          >
            payments · CDC stream
          </div>
          {TXS.map((tx) => {
            const enter = spring({
              frame: localFrame - tx.at,
              fps,
              config: {damping: 16, stiffness: 140},
            });
            return (
              <div
                key={tx.id}
                style={{
                  opacity: enter,
                  transform: `translateX(${interpolate(enter, [0, 1], [-16, 0])}px)`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 12px',
                  marginBottom: 8,
                  borderRadius: 8,
                  background: tx.risky
                    ? `${theme.delete}18`
                    : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${tx.risky ? theme.delete : 'transparent'}55`,
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                  fontSize: 14,
                }}
              >
                <span style={{color: theme.ink}}>
                  {tx.id}
                  <span style={{color: theme.dim, marginLeft: 10}}>
                    card··8841
                  </span>
                </span>
                <span
                  style={{
                    color: tx.risky ? theme.delete : theme.insert,
                    fontWeight: 700,
                  }}
                >
                  {tx.amount}
                </span>
              </div>
            );
          })}
        </div>

        {/* Rules */}
        <div
          style={{
            background: theme.panel,
            border: `1px solid ${theme.panelBorder}`,
            borderRadius: 14,
            padding: 22,
          }}
        >
          <div
            style={{
              fontSize: 12,
              letterSpacing: '0.2em',
              color: theme.flink,
              fontWeight: 600,
              marginBottom: 16,
            }}
          >
            Flink rules · 2 min window
          </div>
          {[
            {t: 'keyBy(card_id)', d: 'per-card state'},
            {t: 'count(tx) ≥ 3', d: 'velocity check'},
            {t: 'sum(amount) ≥ $3k', d: 'spend spike'},
            {t: 'emit alert event', d: 'risk sink'},
          ].map((rule, i) => {
            const enter = spring({
              frame: localFrame - (90 + i * 18),
              fps,
              config: {damping: 18, stiffness: 120},
            });
            return (
              <div
                key={rule.t}
                style={{
                  opacity: enter,
                  marginBottom: 14,
                  paddingBottom: 14,
                  borderBottom:
                    i < 3 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                }}
              >
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: theme.ink,
                    fontFamily:
                      'ui-monospace, SFMono-Regular, Menlo, monospace',
                  }}
                >
                  {rule.t}
                </div>
                <div style={{fontSize: 13, color: theme.muted, marginTop: 4}}>
                  {rule.d}
                </div>
              </div>
            );
          })}
        </div>

        {/* Alert */}
        <div
          style={{
            background: theme.panel,
            border: `1px solid ${theme.delete}66`,
            borderRadius: 14,
            padding: 22,
            boxShadow:
              alertIn > 0.2 ? `0 0 36px ${theme.delete}33` : 'none',
            opacity: interpolate(localFrame, [180, 210], [0.55, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            transform: `scale(${0.94 + alertIn * 0.06})`,
          }}
        >
          <div
            style={{
              fontSize: 12,
              letterSpacing: '0.22em',
              color: theme.delete,
              fontWeight: 700,
              marginBottom: 12,
            }}
          >
            RISK SCORE
          </div>
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              letterSpacing: '-0.04em',
              color: score > 70 ? theme.delete : theme.update,
              lineHeight: 1,
            }}
          >
            {Math.round(score)}
          </div>
          <div
            style={{
              marginTop: 8,
              fontSize: 14,
              color: theme.muted,
            }}
          >
            / 100
          </div>

          <div
            style={{
              marginTop: 28,
              opacity: alertIn,
              padding: '14px 16px',
              borderRadius: 10,
              background: `${theme.delete}22`,
              border: `1px solid ${theme.delete}88`,
            }}
          >
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: '0.14em',
                color: theme.delete,
              }}
            >
              ALERT
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: 15,
                color: theme.ink,
                lineHeight: 1.4,
              }}
            >
              3 high-value charges on card··8841 in under 2 minutes
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

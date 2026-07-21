import {Easing, interpolate, spring} from 'remotion';
import {theme} from './theme';

type Row = {
  id: string;
  status: string;
  flash?: 'insert' | 'update' | 'delete' | null;
};

type Props = {
  /** Frame relative to capture scene start */
  localFrame: number;
  fps: number;
  appear: number;
};

const rowsAtLocal = (localFrame: number): Row[] => {
  const rows: Row[] = [
    {id: '8839', status: 'SHIPPED'},
    {id: '8840', status: 'PAID'},
  ];

  if (localFrame >= 50) {
    rows.push({
      id: '8841',
      status: localFrame >= 110 ? 'PAID' : 'NEW',
      flash:
        localFrame < 75
          ? 'insert'
          : localFrame >= 110 && localFrame < 140
            ? 'update'
            : null,
    });
  }
  if (localFrame >= 230 && localFrame < 265) {
    rows.push({id: '55', status: 'CART', flash: 'delete'});
  }
  return rows;
};

const flashColor = (flash: Row['flash']) => {
  if (flash === 'insert') return theme.insert;
  if (flash === 'update') return theme.update;
  if (flash === 'delete') return theme.delete;
  return 'transparent';
};

export const DatabasePanel: React.FC<Props> = ({localFrame, fps, appear}) => {
  const rows = rowsAtLocal(localFrame);
  const walPulse = interpolate(localFrame % 40, [0, 20, 40], [0.35, 1, 0.35]);

  return (
    <div
      style={{
        width: 360,
        opacity: appear,
        transform: `translateY(${interpolate(appear, [0, 1], [24, 0])}px)`,
        background: theme.panel,
        border: `1px solid ${theme.panelBorder}`,
        borderRadius: 14,
        padding: 20,
        boxShadow: `0 20px 60px rgba(0,0,0,0.35)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 12,
              letterSpacing: '0.22em',
              color: theme.stream,
              fontWeight: 600,
            }}
          >
            SOURCE · OLTP
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: theme.ink,
              marginTop: 4,
            }}
          >
            orders
          </div>
        </div>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.14em',
            color: theme.bg0,
            background: theme.stream,
            padding: '6px 10px',
            borderRadius: 6,
            opacity: 0.5 + walPulse * 0.5,
            boxShadow: `0 0 16px ${theme.streamSoft}`,
          }}
        >
          WAL
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.2fr',
          gap: 8,
          fontSize: 12,
          color: theme.dim,
          marginBottom: 8,
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        }}
      >
        <div>id</div>
        <div>status</div>
      </div>

      {rows.map((row, i) => {
        const rowEnter = spring({
          frame: localFrame - (45 + i * 4),
          fps,
          config: {damping: 18, stiffness: 140},
        });
        const flash = flashColor(row.flash);
        const deleting = row.flash === 'delete';
        return (
          <div
            key={`${row.id}-${i}`}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1.2fr',
              gap: 8,
              padding: '10px 10px',
              marginBottom: 6,
              borderRadius: 8,
              background: row.flash ? `${flash}22` : 'rgba(255,255,255,0.03)',
              border: `1px solid ${row.flash ? flash : 'transparent'}`,
              opacity: deleting
                ? interpolate(localFrame, [230, 265], [1, 0], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                    easing: Easing.in(Easing.quad),
                  })
                : Math.max(rowEnter, i < 2 ? appear : 0),
              transform: deleting
                ? `scaleX(${interpolate(localFrame, [230, 265], [1, 0.4], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })})`
                : undefined,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: 14,
              color: theme.ink,
            }}
          >
            <div>{row.id}</div>
            <div style={{color: row.flash ? flash : theme.ink}}>
              {row.status}
            </div>
          </div>
        );
      })}
    </div>
  );
};

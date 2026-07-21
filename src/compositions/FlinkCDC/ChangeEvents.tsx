import {Easing, interpolate, spring} from 'remotion';
import {theme} from './theme';

export type ChangeKind = 'INSERT' | 'UPDATE' | 'DELETE';

export type ChangeEvent = {
  id: string;
  kind: ChangeKind;
  table: string;
  detail: string;
  /** Offset in frames from capture-scene start */
  at: number;
};

const kindColor = (kind: ChangeKind) => {
  if (kind === 'INSERT') return theme.insert;
  if (kind === 'UPDATE') return theme.update;
  return theme.delete;
};

/** Flink RowKind-style labels (+I / −U+U / −D). */
const kindOp = (kind: ChangeKind) => {
  if (kind === 'INSERT') return '+I';
  if (kind === 'UPDATE') return '−U +U';
  return '−D';
};

/** Timed relative to capture scene local frame 0. */
export const EVENTS: ChangeEvent[] = [
  {
    id: 'e1',
    kind: 'INSERT',
    table: 'orders',
    detail: 'id=8841 · status=NEW',
    at: 50,
  },
  {
    id: 'e2',
    kind: 'UPDATE',
    table: 'orders',
    detail: 'id=8841 · NEW→PAID',
    at: 110,
  },
  {
    id: 'e3',
    kind: 'INSERT',
    table: 'payments',
    detail: 'id=220 · amount=129.00',
    at: 170,
  },
  {
    id: 'e4',
    kind: 'DELETE',
    table: 'cart_items',
    detail: 'id=55 · expired',
    at: 230,
  },
  {
    id: 'e5',
    kind: 'UPDATE',
    table: 'inventory',
    detail: 'sku=A12 · qty=41→40',
    at: 290,
  },
];

type ChipProps = {
  event: ChangeEvent;
  /** Frame relative to capture scene start */
  localFrame: number;
  fps: number;
  travelX: number;
};

export const ChangeChip: React.FC<ChipProps> = ({
  event,
  localFrame,
  fps,
  travelX,
}) => {
  const local = localFrame - event.at;
  const enter = spring({
    frame: local,
    fps,
    config: {damping: 16, stiffness: 140},
  });
  const exit = interpolate(local, [70, 95], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });
  const opacity = enter * exit;
  if (opacity <= 0.01 || local < 0) return null;

  const color = kindColor(event.kind);
  const yDrift = interpolate(local, [0, 90], [8, -10], {
    extrapolateRight: 'clamp',
  });
  const x = travelX + interpolate(local, [0, 90], [0, 300], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: yDrift,
        opacity,
        transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px) scale(${0.86 + enter * 0.14})`,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 14px',
        background: 'rgba(12, 16, 24, 0.88)',
        border: `1px solid ${color}66`,
        borderRadius: 8,
        boxShadow: `0 0 24px ${color}33`,
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.06em',
          color,
          background: `${color}22`,
          padding: '4px 8px',
          borderRadius: 4,
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        }}
      >
        {kindOp(event.kind)}
      </span>
      <div>
        <div style={{fontSize: 13, fontWeight: 600, color: theme.ink}}>
          {event.table}
        </div>
        <div style={{fontSize: 12, color: theme.muted, marginTop: 2}}>
          {event.detail}
        </div>
      </div>
    </div>
  );
};

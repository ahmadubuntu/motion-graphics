import {Easing, interpolate, spring} from 'remotion';
import {theme} from './theme';

type NodeDef = {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  accent: string;
};

const NODES: NodeDef[] = [
  {
    id: 'db',
    label: 'PostgreSQL',
    sub: 'OLTP · WAL',
    x: 120,
    y: 320,
    accent: theme.stream,
  },
  {
    id: 'cdc',
    label: 'Flink CDC',
    sub: 'Debezium-based source',
    x: 420,
    y: 320,
    accent: theme.flink,
  },
  {
    id: 'job',
    label: 'Flink Job',
    sub: 'DataStream · Table API',
    x: 760,
    y: 320,
    accent: theme.flink,
  },
  {
    id: 'sinks',
    label: 'Sinks',
    sub: 'Kafka · Lake · Search',
    x: 1120,
    y: 320,
    accent: theme.stream,
  },
];

const EDGES = [
  {from: 0, to: 1},
  {from: 1, to: 2},
  {from: 2, to: 3},
];

type Props = {
  frame: number;
  fps: number;
  /** 0–1 overall pipeline reveal */
  reveal: number;
  /** How far changelog packets have traveled 0–1 across whole pipeline */
  flow: number;
  checkpointPulse: number;
};

const PipelineNode: React.FC<{
  node: NodeDef;
  index: number;
  frame: number;
  fps: number;
  active: number;
}> = ({node, index, frame, fps, active}) => {
  const enter = spring({
    frame: frame - (40 + index * 12),
    fps,
    config: {damping: 18, stiffness: 110},
  });

  return (
    <g
      opacity={enter}
      transform={`translate(${node.x}, ${node.y}) scale(${0.92 + enter * 0.08})`}
    >
      <rect
        x={-110}
        y={-58}
        width={220}
        height={116}
        rx={14}
        fill={active > 0.5 ? theme.nodeActive : theme.node}
        stroke={node.accent}
        strokeOpacity={0.35 + active * 0.45}
        strokeWidth={1.5 + active}
        style={{
          filter:
            active > 0.4
              ? `drop-shadow(0 0 14px ${node.accent}66)`
              : undefined,
        }}
      />
      <rect
        x={-110}
        y={-58}
        width={6}
        height={116}
        rx={3}
        fill={node.accent}
        opacity={0.85}
      />
      <text
        x={0}
        y={-8}
        textAnchor="middle"
        fill={theme.ink}
        fontSize={22}
        fontWeight={700}
      >
        {node.label}
      </text>
      <text
        x={0}
        y={22}
        textAnchor="middle"
        fill={theme.muted}
        fontSize={14}
        fontWeight={500}
      >
        {node.sub}
      </text>
    </g>
  );
};

/** Packets sliding along edges */
const FlowPacket: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  t: number;
  color: string;
}> = ({x1, y1, x2, y2, t, color}) => {
  if (t <= 0 || t >= 1) return null;
  const x = interpolate(t, [0, 1], [x1, x2]);
  const y = interpolate(t, [0, 1], [y1, y2]);
  return (
    <g>
      <circle cx={x} cy={y} r={7} fill={color} opacity={0.95} />
      <circle cx={x} cy={y} r={14} fill={color} opacity={0.18} />
    </g>
  );
};

export const Pipeline: React.FC<Props> = ({
  frame,
  fps,
  reveal,
  flow,
  checkpointPulse,
}) => {
  const edgeProgress = interpolate(reveal, [0.15, 0.85], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <svg
      width={1400}
      height={640}
      viewBox="0 0 1400 640"
      style={{overflow: 'visible'}}
    >
      <defs>
        <linearGradient id="edgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={theme.stream} />
          <stop offset="50%" stopColor={theme.flink} />
          <stop offset="100%" stopColor={theme.stream} />
        </linearGradient>
        <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Edges */}
      {EDGES.map((e, i) => {
        const a = NODES[e.from];
        const b = NODES[e.to];
        const x1 = a.x + 110;
        const y1 = a.y;
        const x2 = b.x - 110;
        const y2 = b.y;
        const localDraw = interpolate(
          edgeProgress,
          [i * 0.22, i * 0.22 + 0.45],
          [0, 1],
          {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
        );
        return (
          <g key={`edge-${i}`}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="rgba(255,255,255,0.06)"
              strokeWidth={4}
            />
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="url(#edgeGrad)"
              strokeWidth={3}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - localDraw}
              opacity={0.85}
              filter="url(#softGlow)"
            />
            {[0, 1, 2].map((p) => {
              // Continuous loop — driven by unbounded `flow`, not a 0→1 clamp
              const segmentT = (flow * 0.85 + p * 0.33 + i * 0.12) % 1;
              if (segmentT > localDraw || localDraw < 0.05) return null;
              const color = p % 2 === 0 ? theme.stream : theme.flink;
              return (
                <FlowPacket
                  key={`pkt-${i}-${p}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  t={segmentT}
                  color={color}
                />
              );
            })}
          </g>
        );
      })}

      {/* Runtime checkpoint barrier (aligned with Flink Job node) */}
      <g opacity={checkpointPulse}>
        <rect
          x={760 - 8 + Math.sin(frame / 8) * 36}
          y={220}
          width={4}
          height={200}
          rx={2}
          fill={theme.flink}
          opacity={0.75}
          filter="url(#softGlow)"
        />
        <text
          x={760}
          y={208}
          textAnchor="middle"
          fill={theme.flink}
          fontSize={12}
          fontWeight={600}
          letterSpacing={1.5}
        >
          FLINK CHECKPOINT
        </text>
      </g>

      {NODES.map((node, index) => {
        // Looping highlight so nodes stay alive after the first pass
        const cycle = (flow * 0.55 + index * 0.22) % 1;
        const activeWindow = interpolate(
          cycle,
          [0, 0.25, 0.55, 1],
          [0.3, 1, 0.55, 0.3],
          {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
        );
        return (
          <PipelineNode
            key={node.id}
            node={node}
            index={index}
            frame={frame}
            fps={fps}
            active={activeWindow}
          />
        );
      })}
    </svg>
  );
};

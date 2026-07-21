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
import {Atmosphere} from './Atmosphere';
import {ChangeChip, EVENTS} from './ChangeEvents';
import {DatabasePanel} from './DatabasePanel';
import {CompareFlinkDebezium} from './CompareFlinkDebezium';
import {FraudExample} from './FraudExample';
import {OperatorGraph} from './OperatorGraph';
import {Pipeline} from './Pipeline';
import {SinkFanout} from './SinkFanout';
import {
  SCENE_FADE,
  activeScene,
  sceneById,
  sceneOpacity,
} from './scenes';
import {theme} from './theme';

export const flinkCdcSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
});

export type FlinkCdcProps = z.infer<typeof flinkCdcSchema>;

export const flinkCdcDefaultProps: FlinkCdcProps = {
  title: 'Apache Flink CDC',
  subtitle: 'Capture → Process → Deliver — sync, fraud signals, and more',
};

export const FlinkCDC: React.FC<FlinkCdcProps> = ({title, subtitle}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  const intro = sceneById('intro');
  const capture = sceneById('capture');
  const pipeline = sceneById('pipeline');
  const operators = sceneById('operators');
  const sinks = sceneById('sinks');
  const fraud = sceneById('fraud');
  const compare = sceneById('compare');
  const summary = sceneById('summary');

  const introOp = sceneOpacity(frame, intro.start, intro.end);
  const sourceOp = sceneOpacity(frame, capture.start, capture.end);
  const pipeOp = sceneOpacity(frame, pipeline.start, pipeline.end);
  const opsOp = sceneOpacity(frame, operators.start, operators.end);
  const sinksOp = sceneOpacity(frame, sinks.start, sinks.end);
  const fraudOp = sceneOpacity(frame, fraud.start, fraud.end);
  const compareOp = sceneOpacity(frame, compare.start, compare.end);
  const endOp = sceneOpacity(frame, summary.start, summary.end);

  const captureLocal = frame - capture.start;
  const pipelineLocal = frame - pipeline.start;
  const opsLocal = frame - operators.start;
  const sinksLocal = frame - sinks.start;
  const fraudLocal = frame - fraud.start;
  const compareLocal = frame - compare.start;

  const current = activeScene(frame);

  const globalExit = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const pipelineReveal = interpolate(
    pipelineLocal,
    [SCENE_FADE, SCENE_FADE + 90],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    },
  );
  // Keep increasing through the whole chapter (no early clamp at 1 — that froze packets)
  const pipelineFlow = Math.max(0, (pipelineLocal - 50) / 70);
  // Soft recurring checkpoint pulse until the scene fades out
  const checkpointPulse =
    pipelineLocal < 160
      ? 0
      : interpolate((pipelineLocal - 160) % 90, [0, 20, 55, 90], [0, 1, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const opsProgress = interpolate(opsLocal, [40, 360], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const sinksProgress = interpolate(sinksLocal, [30, 280], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg0,
        fontFamily: outfit,
        color: theme.ink,
        opacity: globalExit,
      }}
    >
      <Atmosphere
        intensity={interpolate(frame, [0, 30], [0.5, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })}
      />

      <Sequence from={capture.start + 10} durationInFrames={18}>
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.25} />
      </Sequence>
      <Sequence from={pipeline.start + 12} durationInFrames={16}>
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.2} />
      </Sequence>
      <Sequence from={sinks.start + 12} durationInFrames={16}>
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.2} />
      </Sequence>
      <Sequence from={fraud.start + 12} durationInFrames={16}>
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.2} />
      </Sequence>
      <Sequence from={compare.start + 12} durationInFrames={16}>
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.2} />
      </Sequence>

      {/* Top chrome */}
      <div
        style={{
          position: 'absolute',
          top: '5.5%',
          left: '6%',
          right: '6%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: interpolate(frame, [8, 28], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          zIndex: 5,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: 3,
              background: theme.flink,
              boxShadow: `0 0 14px ${theme.flinkGlow}`,
            }}
          />
          <div
            style={{
              fontSize: 14,
              letterSpacing: '0.28em',
              fontWeight: 600,
              color: theme.muted,
            }}
          >
            APACHE FLINK
          </div>
        </div>
        <div
          style={{
            fontSize: 13,
            letterSpacing: '0.18em',
            color: theme.dim,
            fontWeight: 500,
          }}
        >
          {current.label}
        </div>
      </div>

      {/* INTRO */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          opacity: introOp,
          zIndex: 2,
        }}
      >
        <div style={{textAlign: 'center', padding: '0 10%'}}>
          <div
            style={{
              fontSize: 15,
              letterSpacing: '0.4em',
              color: theme.flink,
              fontWeight: 600,
              marginBottom: 18,
              opacity: spring({
                frame: frame - 6,
                fps,
                config: {damping: 200},
              }),
            }}
          >
            CHANGE DATA CAPTURE
          </div>
          <div
            style={{
              fontSize: 72,
              fontWeight: 700,
              letterSpacing: '-0.035em',
              lineHeight: 1.05,
              transform: `translateY(${interpolate(
                spring({frame: frame - 12, fps, config: {damping: 18}}),
                [0, 1],
                [28, 0],
              )}px)`,
            }}
          >
            Database changes,
            <br />
            <span style={{color: theme.flink}}>as a stream.</span>
          </div>
          <div
            style={{
              marginTop: 22,
              fontSize: 22,
              color: theme.muted,
              maxWidth: 760,
              marginLeft: 'auto',
              marginRight: 'auto',
              opacity: interpolate(frame, [28, 50], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }}
          >
            Flink CDC source connectors read the transaction log (WAL / binlog)
            and emit a continuous changelog.
          </div>
        </div>
      </AbsoluteFill>

      {/* SOURCE + CHANGELOG */}
      <AbsoluteFill
        style={{
          opacity: sourceOp,
          zIndex: 2,
          padding: '11% 6% 8%',
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'nowrap',
          gap: 48,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{flexShrink: 0}}>
          <DatabasePanel
            localFrame={captureLocal}
            fps={fps}
            appear={interpolate(captureLocal, [0, 30], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })}
          />
        </div>

        <div
          style={{
            flex: 1,
            minWidth: 0,
            maxWidth: 780,
            position: 'relative',
            height: 380,
          }}
        >
          <div
            style={{
              fontSize: 13,
              letterSpacing: '0.24em',
              color: theme.flink,
              fontWeight: 600,
              marginBottom: 12,
            }}
          >
            CHANGELOG STREAM
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              marginBottom: 10,
            }}
          >
            Every commit becomes an event
          </div>
          <div style={{fontSize: 17, color: theme.muted, maxWidth: 540}}>
            No table polling. Events mirror Flink RowKind:{' '}
            <span style={{color: theme.insert}}>+I</span>,{' '}
            <span style={{color: theme.update}}>−U +U</span>,{' '}
            <span style={{color: theme.delete}}>−D</span>.
          </div>

          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 40,
              bottom: 70,
              height: 4,
              borderRadius: 2,
              background: `linear-gradient(90deg, ${theme.stream}, ${theme.flink})`,
              opacity: 0.55,
              boxShadow: `0 0 18px ${theme.streamSoft}`,
            }}
          />
          <div style={{position: 'absolute', left: 0, bottom: 40, right: 0}}>
            {EVENTS.map((event, i) => (
              <ChangeChip
                key={event.id}
                event={event}
                localFrame={captureLocal}
                fps={fps}
                travelX={20 + (i % 3) * 12}
              />
            ))}
          </div>

          <div
            style={{
              position: 'absolute',
              right: 0,
              bottom: 52,
              display: 'flex',
              gap: 10,
            }}
          >
            {[
              {c: theme.insert, t: '+I'},
              {c: theme.update, t: '−U +U'},
              {c: theme.delete, t: '−D'},
            ].map((k) => (
              <span
                key={k.t}
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: k.c,
                  border: `1px solid ${k.c}66`,
                  padding: '4px 8px',
                  borderRadius: 4,
                  letterSpacing: '0.04em',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                }}
              >
                {k.t}
              </span>
            ))}
          </div>
        </div>
      </AbsoluteFill>

      {/* PIPELINE */}
      <AbsoluteFill
        style={{
          opacity: pipeOp,
          zIndex: 2,
          justifyContent: 'center',
          alignItems: 'center',
          paddingTop: 40,
        }}
      >
        <div style={{textAlign: 'center', marginBottom: 8}}>
          <div
            style={{
              fontSize: 13,
              letterSpacing: '0.28em',
              color: theme.stream,
              fontWeight: 600,
              marginBottom: 10,
            }}
          >
            END-TO-END ARCHITECTURE
          </div>
          <div
            style={{
              fontSize: 38,
              fontWeight: 700,
              letterSpacing: '-0.025em',
            }}
          >
            From transaction log to sinks — continuously
          </div>
        </div>
        <Pipeline
          frame={pipelineLocal}
          fps={fps}
          reveal={pipelineReveal}
          flow={pipelineFlow}
          checkpointPulse={checkpointPulse}
        />
      </AbsoluteFill>

      {/* OPERATORS */}
      <AbsoluteFill
        style={{
          opacity: opsOp,
          zIndex: 2,
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 6%',
        }}
      >
        <div style={{width: '100%', maxWidth: 1180}}>
          <div
            style={{
              fontSize: 13,
              letterSpacing: '0.28em',
              color: theme.flink,
              fontWeight: 600,
              marginBottom: 10,
            }}
          >
            FLINK DATASTREAM JOB
          </div>
          <div
            style={{
              fontSize: 36,
              fontWeight: 700,
              letterSpacing: '-0.025em',
              marginBottom: 8,
            }}
          >
            Process changes with checkpoints &amp; keyed state
          </div>
          <div
            style={{
              fontSize: 17,
              color: theme.muted,
              marginBottom: 36,
              maxWidth: 780,
            }}
          >
            Parallel tasks keep throughput high. End-to-end exactly-once holds
            when the sink participates in Flink&apos;s two-phase commit.
          </div>
          <OperatorGraph
            frame={opsLocal}
            fps={fps}
            progress={opsProgress}
          />
        </div>
      </AbsoluteFill>

      {/* SINKS */}
      <AbsoluteFill
        style={{
          opacity: sinksOp,
          zIndex: 2,
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 6%',
        }}
      >
        <div style={{width: '100%', textAlign: 'center'}}>
          <div
            style={{
              fontSize: 13,
              letterSpacing: '0.28em',
              color: theme.stream,
              fontWeight: 600,
              marginBottom: 10,
            }}
          >
            FAN-OUT DELIVERY
          </div>
          <div
            style={{
              fontSize: 38,
              fontWeight: 700,
              letterSpacing: '-0.025em',
              marginBottom: 12,
            }}
          >
            One changelog, many destinations
          </div>
          <div
            style={{
              fontSize: 17,
              color: theme.muted,
              marginBottom: 48,
            }}
          >
            OLTP stays the source of truth — search, lake, and analytics stay in
            sync with low lag.
          </div>
          <SinkFanout
            frame={sinksLocal}
            fps={fps}
            progress={sinksProgress}
          />
        </div>
      </AbsoluteFill>

      {/* FRAUD USE CASE */}
      <AbsoluteFill
        style={{
          opacity: fraudOp,
          zIndex: 2,
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 5%',
        }}
      >
        <FraudExample localFrame={fraudLocal} fps={fps} />
      </AbsoluteFill>

      {/* FLINK vs DEBEZIUM */}
      <AbsoluteFill
        style={{
          opacity: compareOp,
          zIndex: 2,
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 5%',
        }}
      >
        <CompareFlinkDebezium localFrame={compareLocal} fps={fps} />
      </AbsoluteFill>

      {/* END CARD */}
      <AbsoluteFill
        style={{
          opacity: endOp,
          zIndex: 3,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            textAlign: 'center',
            padding: '36px 56px',
            background: 'rgba(10, 12, 16, 0.72)',
            border: `1px solid ${theme.flink}44`,
            borderRadius: 6,
            backdropFilter: 'blur(12px)',
            transform: `translateY(${interpolate(endOp, [0, 1], [24, 0])}px)`,
            maxWidth: 900,
          }}
        >
          <div
            style={{
              fontSize: 14,
              letterSpacing: '0.32em',
              color: theme.flink,
              fontWeight: 600,
              marginBottom: 14,
            }}
          >
            CDC WITH APACHE FLINK
          </div>
          <div
            style={{
              fontSize: 52,
              fontWeight: 700,
              letterSpacing: '-0.03em',
            }}
          >
            {title}
          </div>
          <div
            style={{
              marginTop: 14,
              fontSize: 20,
              color: theme.muted,
              lineHeight: 1.45,
            }}
          >
            {subtitle}
          </div>
          <div
            style={{
              marginTop: 28,
              display: 'flex',
              justifyContent: 'center',
              gap: 18,
              fontSize: 13,
              letterSpacing: '0.12em',
              color: theme.dim,
              fontWeight: 600,
            }}
          >
            <span>CAPTURE</span>
            <span style={{color: theme.flink}}>→</span>
            <span>PROCESS</span>
            <span style={{color: theme.flink}}>→</span>
            <span>DELIVER</span>
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 75% 70% at 50% 45%, transparent 45%, rgba(10,12,16,0.55) 100%)',
          pointerEvents: 'none',
          zIndex: 4,
        }}
      />
    </AbsoluteFill>
  );
};

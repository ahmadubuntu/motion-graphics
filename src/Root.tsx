import {Composition} from 'remotion';
import {VIDEO, seconds} from './lib/video';
import {
  TitleCard,
  titleCardDefaultProps,
  titleCardSchema,
} from './compositions/TitleCard';
import {
  LowerThird,
  lowerThirdDefaultProps,
  lowerThirdSchema,
} from './compositions/LowerThird';
import {
  KineticText,
  kineticTextDefaultProps,
  kineticTextSchema,
} from './compositions/KineticText';
import {
  TransparentOverlay,
  transparentOverlayDefaultProps,
  transparentOverlaySchema,
} from './compositions/TransparentOverlay';
import {
  FlinkCDC,
  flinkCdcDefaultProps,
  flinkCdcSchema,
} from './compositions/FlinkCDC';
import {TOTAL_FRAMES} from './compositions/FlinkCDC/scenes';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="FlinkCDC"
        component={FlinkCDC}
        durationInFrames={TOTAL_FRAMES}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        schema={flinkCdcSchema}
        defaultProps={flinkCdcDefaultProps}
      />
      <Composition
        id="TitleCard"
        component={TitleCard}
        durationInFrames={seconds(3)}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        schema={titleCardSchema}
        defaultProps={titleCardDefaultProps}
      />
      <Composition
        id="LowerThird"
        component={LowerThird}
        durationInFrames={seconds(4)}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        schema={lowerThirdSchema}
        defaultProps={lowerThirdDefaultProps}
      />
      <Composition
        id="KineticText"
        component={KineticText}
        durationInFrames={seconds(3)}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        schema={kineticTextSchema}
        defaultProps={kineticTextDefaultProps}
      />
      <Composition
        id="TransparentOverlay"
        component={TransparentOverlay}
        durationInFrames={seconds(3)}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        schema={transparentOverlaySchema}
        defaultProps={transparentOverlayDefaultProps}
      />
    </>
  );
};

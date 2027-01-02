import { workLevel, type SetsByMuscle } from '@/domain/muscles';
import './body-figure.css';
import { BACK, FRONT } from './bodyPaths';

export type BodySide = 'front' | 'back';
/** The whole body, or a close-up of the torso or legs. */
export type BodyCrop = 'full' | 'upper' | 'lower';

const CROPS: Record<BodyCrop, string> = {
  full: '85 644 1280',
  upper: '229 644 428',
  lower: '635 644 428',
};

interface Props {
  side: BodySide;
  sets: SetsByMuscle;
  crop?: BodyCrop;
}

/** The body from one side, with each muscle redder the more sets it has. */
export function BodyFigure({ side, sets, crop = 'full' }: Props) {
  const { outline, hair, plain, muscles } = side === 'front' ? FRONT : BACK;
  return (
    <svg
      className="body-figure"
      viewBox={`${side === 'front' ? 40 : 764} ${CROPS[crop]}`}
      aria-hidden="true"
    >
      <defs>
        {[0, 1, 2, 3].map((level) => (
          <linearGradient key={level} id={`muscle-${level}`} x1="0" y1="0" x2="0.6" y2="1">
            <stop className={`muscle-${level}-light`} />
            <stop className={`muscle-${level}-dark`} offset="1" />
          </linearGradient>
        ))}
      </defs>
      <path className="body-outline" d={outline} />
      <path fill="url(#muscle-0)" d={plain} />
      <path className="body-hair" d={hair} />
      {muscles.map(({ muscle, path }) => (
        <path key={muscle} fill={`url(#muscle-${workLevel(sets[muscle])})`} d={path} />
      ))}
    </svg>
  );
}

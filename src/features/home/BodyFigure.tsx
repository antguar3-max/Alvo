import { workLevel, type SetsByMuscle } from '@/domain/muscles';
import { HEAD, SILHOUETTE, type MuscleShape } from './bodyPaths';

interface Props {
  shapes: MuscleShape[];
  sets: SetsByMuscle;
}

export function BodyFigure({ shapes, sets }: Props) {
  const half = (
    <>
      <path className="outline" d={SILHOUETTE} />
      {shapes.map(({ muscle, path }) => (
        <path key={muscle} className={`level-${workLevel(sets[muscle])}`} d={path} />
      ))}
    </>
  );
  return (
    <svg viewBox="22 6 156 386" aria-hidden="true">
      <path className="outline" d={HEAD} />
      <g>{half}</g>
      <g transform="matrix(-1 0 0 1 200 0)">{half}</g>
    </svg>
  );
}

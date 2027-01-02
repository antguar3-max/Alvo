import { Link } from 'react-router';
import { paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { BodyFigure } from '@/components/BodyFigure';
import { Icon } from '@/components/Icon';
import { useDocs } from '@/data/store';
import { setsThisWeek } from '@/domain/muscles';

export function MusclesCard() {
  const sets = setsThisWeek(useDocs(), useToday());
  return (
    <Link className="card muscles-card" to={paths.muscles}>
      <div className="row row-spread">
        <h2>Muscles this week</h2>
        <Icon name="next" size={20} />
      </div>
      <div className="body-pair">
        <BodyFigure side="front" sets={sets} />
        <BodyFigure side="back" sets={sets} />
      </div>
    </Link>
  );
}

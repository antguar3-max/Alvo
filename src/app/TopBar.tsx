import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import { useDocs } from '@/data/store';
import { pluralize } from '@/domain/format';
import { getProgress } from '@/domain/level';
import { getProfile, initials } from '@/domain/profile';
import { computeStreak } from '@/domain/streak';
import { paths } from './paths';
import { useToday } from './useToday';

export function TopBar() {
  const docs = useDocs();
  const today = useToday();
  const { current } = computeStreak(docs, today);
  const { level, into, size } = getProgress(docs, today);
  return (
    <div className="top-bar">
      <div className="row row-tight">
        <Link
          to={paths.streak}
          className={`streak-pill ${current ? 'lit' : ''}`}
          aria-label={`Streak: ${pluralize(current, 'day')} in a row`}
        >
          <Icon name="flame" size={22} />
          {current}
        </Link>
        <Link
          to={paths.level}
          className="level-pill"
          aria-label={`Level ${level}, ${Math.floor((into / size) * 100)}% to the next`}
        >
          Level {level}
          <span>
            <i style={{ width: `${(into / size) * 100}%` }} />
          </span>
        </Link>
      </div>
      <Link to={paths.profile} className="avatar" aria-label="Profile">
        {initials(getProfile(docs).name) || <Icon name="person" size={20} />}
      </Link>
    </div>
  );
}

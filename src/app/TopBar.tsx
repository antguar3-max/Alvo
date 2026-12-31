import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import { useDocs } from '@/data/store';
import { pluralize } from '@/domain/format';
import { getProfile, initials } from '@/domain/profile';
import { computeStreak } from '@/domain/streak';
import { Logo } from './Logo';
import { paths } from './paths';
import { useToday } from './useToday';

export function TopBar() {
  const docs = useDocs();
  const { current } = computeStreak(docs, useToday());
  return (
    <div className="top-bar">
      <Link
        to={paths.streak}
        className={`streak-pill ${current ? 'lit' : ''}`}
        aria-label={`Streak: ${pluralize(current, 'workout')} in a row`}
      >
        <Icon name="flame" size={22} />
        {current}
      </Link>
      <Logo />
      <Link to={paths.profile} className="avatar" aria-label="Profile">
        {initials(getProfile(docs).name) || <Icon name="person" size={20} />}
      </Link>
    </div>
  );
}

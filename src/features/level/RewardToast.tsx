import { Link } from 'react-router';
import { paths } from '@/app/paths';
import './level.css';
import { dismissReward, useReward } from './rewards';

/** Pops up over any screen when something earns XP. Tapping it opens the Level page. */
export function RewardToast() {
  const reward = useReward();
  const details = reward && [
    reward.level !== null && reward.xp > 0 && `+${reward.xp} XP`,
    ...reward.unlocked.map((name) => `Achievement: ${name}`),
  ];
  return (
    <div className="reward-area" role="status">
      {reward && details && (
        <Link className="reward" to={paths.level} onClick={dismissReward}>
          <b>
            {reward.level !== null
              ? `Level ${reward.level}!`
              : reward.xp > 0
                ? `+${reward.xp} XP`
                : 'Nice work!'}
          </b>
          {details.filter(Boolean).map((detail) => (
            <span key={String(detail)}>{detail}</span>
          ))}
        </Link>
      )}
    </div>
  );
}

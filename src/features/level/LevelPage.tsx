import { paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { Icon, type IconName } from '@/components/Icon';
import { PageHeader } from '@/components/PageHeader';
import { useDocs } from '@/data/store';
import { formatNumber } from '@/domain/format';
import {
  CHECK_IN_XP,
  getProgress,
  MEAL_XP,
  WORKOUT_XP,
  type Achievement,
  type AchievementGroup,
} from '@/domain/level';
import './level.css';

const GROUPS: { group: AchievementGroup; icon: IconName }[] = [
  { group: 'Workouts', icon: 'dumbbell' },
  { group: 'Streak', icon: 'flame' },
  { group: 'Food', icon: 'utensils' },
  { group: 'Mind', icon: 'moon' },
];

function AchievementRow({ achievement, icon }: { achievement: Achievement; icon: IconName }) {
  const { name, task, done, goal, unlocked } = achievement;
  return (
    <li className={unlocked ? 'unlocked' : undefined}>
      <span className="badge">
        <Icon name={icon} size={22} />
      </span>
      <span>
        <b>{name}</b>
        <span className="muted small">{task}</span>
      </span>
      {unlocked ? (
        <span className="achievement-done" role="img" aria-label="Unlocked">
          <Icon name="tick" size={20} />
        </span>
      ) : (
        <span className="muted small">
          {done}/{goal}
        </span>
      )}
    </li>
  );
}

export function LevelPage() {
  const { level, into, size, xp, achievements } = getProgress(useDocs(), useToday());
  const unlocked = achievements.filter((a) => a.unlocked).length;
  return (
    <>
      <PageHeader title="Level" back={{ to: paths.home, label: 'Back to home' }} />
      <section className="level-hero">
        <span>Level</span>
        <b>{level}</b>
        <div className="level-bar">
          <i style={{ width: `${(into / size) * 100}%` }} />
        </div>
        <p>
          {formatNumber(size - into)} XP to level {level + 1}
        </p>
        <p className="small">{formatNumber(xp)} XP total</p>
      </section>
      <section className="card">
        <h2>How to earn XP</h2>
        <div className="pair">
          <span>Finish a workout, once a day</span>
          <b>+{WORKOUT_XP}</b>
        </div>
        <div className="pair">
          <span>Track a meal, each one once a day</span>
          <b>+{MEAL_XP}</b>
        </div>
        <div className="pair">
          <span>Log your sleep, once a day</span>
          <b>+{CHECK_IN_XP}</b>
        </div>
        <div className="pair">
          <span>Pick a mood or journal, once a day</span>
          <b>+{CHECK_IN_XP}</b>
        </div>
      </section>
      <div className="row row-spread achievements-title">
        <h2>Achievements</h2>
        <span className="muted">
          {unlocked} of {achievements.length}
        </span>
      </div>
      {GROUPS.map(({ group, icon }) => (
        <section className="card" key={group}>
          <h2>{group}</h2>
          <ul className="achievements">
            {achievements
              .filter((a) => a.group === group)
              .map((a) => (
                <AchievementRow key={a.id} achievement={a} icon={icon} />
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}

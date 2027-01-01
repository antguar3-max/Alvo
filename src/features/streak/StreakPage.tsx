import { paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { Icon } from '@/components/Icon';
import { PageHeader } from '@/components/PageHeader';
import { useDocs } from '@/data/store';
import { computeStreak, trainedDaysPerWeek } from '@/domain/streak';
import { MonthCalendar } from './MonthCalendar';
import './streak.css';
import { WeeklyBars } from './WeeklyBars';

export function StreakPage() {
  const docs = useDocs();
  const today = useToday();
  const { current, best, missed } = computeStreak(docs, today);
  return (
    <>
      <PageHeader title="Streak" back={{ to: paths.home, label: 'Back to home' }} />
      <section className="card">
        <div className={`streak-total ${current ? 'lit' : ''}`}>
          <Icon name="flame" size={64} />
          <b>{current}</b>
          <span>
            {current === 1 ? 'day' : 'days'} in a row
            <br />
            <span className="muted">Best: {best}</span>
          </span>
        </div>
      </section>
      <MonthCalendar missed={missed} />
      <WeeklyBars weeks={trainedDaysPerWeek(docs, today)} />
      <p className="muted small">
        Workouts and logged rest days add to your streak. Forgetting to log a rest day doesn't break
        it. Missing a planned workout does, unless you make it up that same week.
      </p>
    </>
  );
}

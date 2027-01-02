import { paths } from '@/app/paths';
import { ButtonLink } from '@/components/Button';
import { LineChart } from '@/components/LineChart';
import { useDocs } from '@/data/store';
import { getWeighIns, weighInList } from '@/domain/coach/weighIns';
import { exerciseRecords } from '@/domain/records';
import { RecordRow } from './RecordRow';
import './records.css';

const SHOWN = 4;

/** The Profile page's look at strength and body weight. */
export function StrengthSection() {
  const docs = useDocs();
  const records = exerciseRecords(docs);
  const weights = weighInList(getWeighIns(docs)).reverse();
  return (
    <>
      <section className="card">
        <h2>Personal records</h2>
        {records.length ? (
          <>
            {records.slice(0, SHOWN).map((record) => (
              <RecordRow key={record.id} record={record} />
            ))}
            <ButtonLink className="records-all" to={paths.records}>
              All PRs and graphs
            </ButtonLink>
          </>
        ) : (
          <p className="muted section-note">Finish a workout and your best sets show up here.</p>
        )}
      </section>
      <section className="card">
        <h2>Body weight</h2>
        {weights.length > 1 ? (
          <LineChart
            label="Body weight"
            unit="lb"
            points={weights.map(({ date, lb }) => ({ date, value: lb }))}
          />
        ) : (
          <p className="muted section-note">
            {weights.length
              ? 'Log one more weigh-in in Coach to start your graph.'
              : 'Log weigh-ins in Coach to see your weight over time.'}
          </p>
        )}
      </section>
    </>
  );
}

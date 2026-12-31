import { tipFor } from '@/domain/tips';
import type { SessionExercise } from '@/domain/types';

export function FormTips({ exercise }: { exercise: SessionExercise }) {
  const tip = tipFor(exercise);
  const isCardio = exercise.k === 'c';
  const rows = [
    { title: 'Set up', text: tip.setUp },
    { title: isCardio ? 'Easy days' : 'Every rep', text: tip.everyRep },
    { title: isCardio ? 'Hard days' : 'Last reps', text: tip.lastReps },
  ];
  return (
    <section className="card form-tips">
      <h2>Make it hit harder</h2>
      {rows.map(({ title, text }) => (
        <div key={title}>
          <b>{title}</b>
          <p>{text}</p>
        </div>
      ))}
    </section>
  );
}

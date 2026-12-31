import { EVIDENCE_LABEL, type Advice } from '@/domain/coach/advice';
import { RESEARCH } from '@/domain/coach/research';
import { StudyEntry } from './StudyList';

export function AdviceCard({ advice, number }: { advice: Advice; number?: number }) {
  return (
    <article className="card advice">
      <h3>
        {number !== undefined && <span className="advice-number">{number}</span>}
        {advice.title}
      </h3>
      <p>{advice.body}</p>
      {advice.studies.length > 0 ? (
        <details>
          <summary>Why: {EVIDENCE_LABEL[advice.evidence].toLowerCase()}</summary>
          {advice.studies.map((id) => (
            <StudyEntry key={id} study={RESEARCH[id]} />
          ))}
        </details>
      ) : (
        <p className="muted small">{EVIDENCE_LABEL[advice.evidence]}, not a study</p>
      )}
    </article>
  );
}

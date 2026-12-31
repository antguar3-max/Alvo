import { RESEARCH, type Study } from '@/domain/coach/research';

export function StudyEntry({ study }: { study: Study }) {
  return (
    <div className="study">
      <p>{study.finding}</p>
      <p className="muted small">Keep in mind: {study.limits}</p>
      <a href={study.url} target="_blank" rel="noopener noreferrer">
        {study.cite}: {study.title}
      </a>
    </div>
  );
}

export function StudyList() {
  const studies = Object.values(RESEARCH);
  return (
    <section className="card section advice">
      <details>
        <summary>All {studies.length} sources</summary>
        {studies.map((study) => (
          <StudyEntry key={study.url} study={study} />
        ))}
      </details>
    </section>
  );
}

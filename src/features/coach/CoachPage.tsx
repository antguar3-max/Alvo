import { paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { ButtonLink } from '@/components/Button';
import { useDocs } from '@/data/store';
import { buildAdvice, topPriorities, type Topic } from '@/domain/coach/advice';
import { getAnswers, getBody } from '@/domain/coach/body';
import { planNutrition } from '@/domain/coach/nutrition';
import { getProfile } from '@/domain/profile';
import { AdviceCard } from './AdviceCard';
import './coach.css';
import { MuscleTargets } from './MuscleTargets';
import { PlanSummary } from './PlanSummary';
import { StudyList } from './StudyList';
import { WeighInCard } from './WeighInCard';

const TOPICS: Topic[] = ['Training', 'Food', 'Recovery'];

export function CoachPage() {
  const docs = useDocs();
  const today = useToday();
  const answers = getAnswers(docs);
  const body = getBody(getProfile(docs));

  if (!answers || !body) {
    return (
      <>
        <header className="page-header">
          <h1>Coach</h1>
        </header>
        <section className="card stack">
          <h2>{answers ? 'Your weight or height is missing' : 'Get a plan built around you'}</h2>
          <p>
            Answer 5 short steps about your goal, body, training and habits. You get calories,
            protein, weekly sets for each muscle, and the three changes likely to help most.
          </p>
          <p className="muted">
            It takes about 2 minutes. Every tip shows the research behind it and how solid it is.
            Your answers stay on this device.
          </p>
          <div>
            <ButtonLink variant="primary" to={paths.coachQuestions}>
              {answers ? 'Fill it in' : 'Start'}
            </ButtonLink>
          </div>
        </section>
      </>
    );
  }

  const nutrition = planNutrition(answers, body);
  const advice = buildAdvice(docs, answers, body, today);
  const priorities = topPriorities(advice);
  const others = advice.filter((a) => !priorities.includes(a));

  return (
    <>
      <header className="page-header row row-spread">
        <h1>Coach</h1>
        <ButtonLink to={paths.coachQuestions}>Edit answers</ButtonLink>
      </header>

      <PlanSummary answers={answers} body={body} plan={nutrition} />

      {priorities.length > 0 && (
        <section className="section">
          <h2 className="coach-heading">Work on these first</h2>
          {priorities.map((item, index) => (
            <AdviceCard key={item.id} advice={item} number={index + 1} />
          ))}
        </section>
      )}

      {nutrition && <WeighInCard answers={answers} body={body} plan={nutrition} />}
      {!answers.caution && <MuscleTargets answers={answers} />}

      {TOPICS.map((topic) => {
        const items = others.filter((a) => a.topic === topic);
        return (
          items.length > 0 && (
            <section className="section" key={topic}>
              <h2 className="coach-heading">{topic}</h2>
              {items.map((item) => (
                <AdviceCard key={item.id} advice={item} />
              ))}
            </section>
          )
        );
      })}

      <StudyList />
      <p className="muted small coach-disclaimer">
        General fitness guidance, not medical advice. Stop and get help if you have chest pain,
        faint, or feel badly unwell while training.
      </p>
    </>
  );
}

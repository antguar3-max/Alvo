import { useLayoutEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { paths } from '@/app/paths';
import { Button } from '@/components/Button';
import { PageHeader } from '@/components/PageHeader';
import { store, useDocs } from '@/data/store';
import { getAnswers, parseAge, parseHeightInches, parseWeight } from '@/domain/coach/body';
import { COACHED_MUSCLES } from '@/domain/coach/volume';
import { toDateKey } from '@/domain/dates';
import { getProfile } from '@/domain/profile';
import type { CoachDoc } from '@/domain/types';
import { Choice } from './Choice';
import './coach.css';
import {
  ACTIVITY_OPTIONS,
  CARDIO_OPTIONS,
  DAY_OPTIONS,
  EXPERIENCE_OPTIONS,
  GOAL_OPTIONS,
  PROTEIN_OPTIONS,
  SEX_OPTIONS,
  SLEEP_OPTIONS,
  SORE_OPTIONS,
  YES_NO,
  type Option,
} from './questions';

const MAX_FOCUS = 3;

/** Everything on the form. Single choices start undefined so none is answered by accident. */
type Draft = Partial<Omit<CoachDoc, 'k' | 'age' | 'focus' | 'sore' | 'since' | 'adjust'>> &
  Pick<CoachDoc, 'focus' | 'sore'> & {
    age: string;
    weight: string;
    ft: string;
    inch: string;
    target: string;
  };

interface Step {
  title: string;
  content: ReactNode;
  /** What is still missing, or undefined when the step is done. */
  problem: string | undefined;
}

export function QuestionnairePage() {
  const docs = useDocs();
  const navigate = useNavigate();
  const profile = getProfile(docs);
  const saved = getAnswers(docs);
  const [index, setIndex] = useState(0);
  const [showProblem, setShowProblem] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => ({
    ...saved,
    focus: saved?.focus ?? [],
    sore: saved?.sore ?? [],
    age: saved ? String(saved.age) : '',
    weight: profile.weight,
    ft: profile.ft,
    inch: profile.inch,
    target: profile.target,
  }));

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [index]);

  const set = (change: Partial<Draft>) => setDraft((d) => ({ ...d, ...change }));

  function single<K extends keyof Draft>(
    field: K,
    label: string,
    options: Option<Extract<Draft[K], string | number | boolean>>[],
    hint?: string,
  ) {
    return (
      <Choice
        label={label}
        hint={hint}
        options={options}
        isChosen={(value) => draft[field] === value}
        onChoose={(value) => set({ [field]: value })}
      />
    );
  }

  function text(field: 'age' | 'weight' | 'ft' | 'inch' | 'target', label: string) {
    return (
      <label>
        {label}
        <input
          inputMode="decimal"
          autoComplete="off"
          maxLength={6}
          value={draft[field]}
          onChange={(event) => set({ [field]: event.target.value })}
        />
      </label>
    );
  }

  const unanswered = (...fields: (keyof Draft)[]) =>
    fields.some((field) => draft[field] === undefined) ? 'Answer each question first.' : undefined;

  function bodyProblem() {
    if (parseAge(draft.age) === null) return 'Enter your age, 13 or over.';
    if (parseWeight(draft.weight) === null) return 'Enter your weight in pounds.';
    if (parseHeightInches(draft.ft, draft.inch) === null) return 'Enter your height.';
    if (draft.target.trim() && parseWeight(draft.target) === null) {
      return 'Enter your goal weight in pounds, or leave it blank.';
    }
    return unanswered('sex');
  }

  const steps: Step[] = [
    {
      title: 'Your goal',
      problem: unanswered('goal', 'experience'),
      content: (
        <>
          {single('goal', 'What matters most right now?', GOAL_OPTIONS)}
          {single('experience', 'How long have you lifted regularly?', EXPERIENCE_OPTIONS)}
        </>
      ),
    },
    {
      title: 'Your body',
      problem: bodyProblem(),
      content: (
        <>
          <div className="two-up">
            {text('age', 'Age')}
            {text('weight', 'Weight (lb)')}
            {text('ft', 'Height (ft)')}
            {text('inch', 'Height (in)')}
          </div>
          {text('target', 'Goal weight (lb), if you have one')}
          {single('sex', 'Sex', SEX_OPTIONS, 'The calorie formula needs this.')}
        </>
      ),
    },
    {
      title: 'Your training',
      problem: unanswered('days'),
      content: (
        <>
          {single('days', 'How many days a week can you train?', DAY_OPTIONS)}
          <Choice
            label="Any muscles to bring up?"
            hint={`Pick up to ${MAX_FOCUS}, or none.`}
            options={COACHED_MUSCLES.map((m) => ({ value: m, label: m }))}
            isChosen={(m) => draft.focus.includes(m)}
            onChoose={(m) => {
              if (draft.focus.includes(m)) set({ focus: draft.focus.filter((f) => f !== m) });
              else if (draft.focus.length < MAX_FOCUS) set({ focus: [...draft.focus, m] });
            }}
          />
          <Choice
            label="Does anything hurt when you train?"
            hint="Pick all that apply, or none."
            options={SORE_OPTIONS}
            isChosen={(area) => draft.sore.includes(area)}
            onChoose={(area) =>
              set({
                sore: draft.sore.includes(area)
                  ? draft.sore.filter((s) => s !== area)
                  : [...draft.sore, area],
              })
            }
          />
        </>
      ),
    },
    {
      title: 'Your days',
      problem: unanswered('activity', 'cardio', 'sleep'),
      content: (
        <>
          {single('activity', 'What is a normal day like, outside the gym?', ACTIVITY_OPTIONS)}
          {single(
            'cardio',
            'How much cardio do you do in a week?',
            CARDIO_OPTIONS,
            'Brisk walking counts.',
          )}
          {single('sleep', 'How much do you sleep on a normal night?', SLEEP_OPTIONS)}
        </>
      ),
    },
    {
      title: 'Food and health',
      problem: unanswered('proteinMeals', 'creatine', 'caution'),
      content: (
        <>
          {single(
            'proteinMeals',
            'How many meals a day have a good serving of protein?',
            PROTEIN_OPTIONS,
            'A palm of meat or fish, 4 eggs, or a scoop of whey.',
          )}
          {single('creatine', 'Do you take creatine?', YES_NO)}
          <div>
            {single('caution', 'Do any of these apply to you?', YES_NO)}
            <ul className="muted small health-list">
              <li>Heart condition, high blood pressure, kidney disease or diabetes</li>
              <li>Chest pain, fainting or dizziness</li>
              <li>Pregnant, or gave birth in the last 6 months</li>
              <li>An eating disorder, now or in the past</li>
              <li>A doctor told you to limit exercise or follow a special diet</li>
            </ul>
            <p className="muted small">Only your yes or no is saved, on this device.</p>
          </div>
        </>
      ),
    },
  ];

  const step = steps[index]!;
  const isLast = index === steps.length - 1;

  function finish() {
    const { goal, sex, experience, days, activity, cardio, sleep, proteinMeals } = draft;
    const { creatine, caution } = draft;
    const age = parseAge(draft.age);
    if (
      goal === undefined ||
      sex === undefined ||
      experience === undefined ||
      days === undefined ||
      activity === undefined ||
      cardio === undefined ||
      sleep === undefined ||
      proteinMeals === undefined ||
      creatine === undefined ||
      caution === undefined ||
      age === null
    ) {
      return;
    }
    // A calorie correction was measured against the old answers. Keep it only if they still hold.
    const sameEstimate =
      saved?.activity === activity && saved.sex === sex && saved.age === age && saved.days === days;
    const samePace = sameEstimate && saved.goal === goal && saved.experience === experience;
    store.putAll({
      coach: {
        k: 'coach',
        goal,
        sex,
        age,
        experience,
        days,
        activity,
        cardio,
        sleep,
        proteinMeals,
        focus: draft.focus,
        sore: draft.sore,
        creatine,
        caution,
        since: samePace ? saved.since : toDateKey(new Date()),
        adjust: sameEstimate ? saved.adjust : 0,
      },
      profile: {
        ...profile,
        weight: draft.weight.trim(),
        ft: draft.ft.trim(),
        inch: draft.inch.trim(),
        target: draft.target.trim(),
      },
    });
    void navigate(paths.coach, { replace: true });
  }

  function advance() {
    setShowProblem(Boolean(step.problem));
    if (step.problem) return;
    if (isLast) finish();
    else setIndex(index + 1);
  }

  return (
    <>
      <PageHeader title={step.title} back={{ to: paths.coach, label: 'Leave' }}>
        <p className="muted">
          Step {index + 1} of {steps.length}
        </p>
      </PageHeader>
      <div className="questions">{step.content}</div>
      <div className="bottom-bar">
        <div>
          {showProblem && step.problem && (
            <p className="form-problem" role="alert">
              {step.problem}
            </p>
          )}
          <div className="row row-tight">
            {index > 0 && (
              <Button
                onClick={() => {
                  setShowProblem(false);
                  setIndex(index - 1);
                }}
              >
                Back
              </Button>
            )}
            <Button variant="primary" className="grow" onClick={advance}>
              {isLast ? 'See my plan' : 'Next'}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

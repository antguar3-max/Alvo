import { toDateKey, addDays } from '../dates';
import { pluralize } from '../format';
import type { CoachDoc, Docs, SoreArea } from '../types';
import type { Body } from './body';
import { planNutrition } from './nutrition';
import type { StudyId } from './research';
import { exercisesToWatch, muscleStatus, plannedDays } from './volume';
import { getWeighIns, weighInList } from './weighIns';

export type Evidence = 'strong' | 'good' | 'early' | 'judgment';

export const EVIDENCE_LABEL: Record<Evidence, string> = {
  strong: 'Strong evidence',
  good: 'Good evidence',
  early: 'Early evidence',
  judgment: "Coach's judgment",
};

export type Topic = 'Training' | 'Food' | 'Recovery';

export interface Advice {
  id: string;
  topic: Topic;
  title: string;
  body: string;
  evidence: Evidence;
  studies: StudyId[];
  /** Over 0 when the answers show something to change. The highest come first. */
  priority: number;
}

const AREA: Record<SoreArea, string> = {
  shoulders: 'shoulders',
  elbows: 'elbows',
  back: 'lower back',
  knees: 'knees',
};

const list = (items: string[]) =>
  items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;

function trainingAdvice(docs: Docs, answers: CoachDoc): Advice[] {
  const days = plannedDays(docs).length;
  const freeDays = answers.days - days;
  const behind = muscleStatus(docs, answers).filter((m) => m.planned < m.target * 0.6);
  const watch = exercisesToWatch(docs, answers.sore);
  const strength = answers.goal === 'strength';

  const advice: Advice[] = [
    {
      id: 'volume',
      topic: 'Training',
      title: behind.length ? 'Fill the gaps in your week' : 'Your weekly sets are on track',
      body: behind.length
        ? `${list(behind.slice(0, 3).map((m) => m.muscle))} ${behind.length === 1 ? 'is' : 'are'} furthest behind. ${
            days === 0
              ? 'Plan your first day, then add from the muscle list below.'
              : freeDays > 0
                ? `You can train ${pluralize(answers.days, 'day')} but have planned ${days}, so there is room.`
                : 'Add an exercise at a time and see how you recover.'
          }`
        : 'Hold here while your lifts are going up. Add an exercise only when a muscle stops progressing and you are recovering well.',
      evidence: 'strong',
      studies: ['volume'],
      priority: behind.length ? 60 + Math.min(30, behind.length * 4) : 0,
    },
    {
      id: 'effort',
      topic: 'Training',
      title: 'Push the last reps, safely',
      body: 'Take machine, cable and dumbbell sets to failure or one rep short. On barbell squats and deadlifts, stop with a rep or two left.',
      evidence: 'good',
      studies: ['failure'],
      priority: 0,
    },
    {
      id: 'overload',
      topic: 'Training',
      title: 'Beat last time by a little',
      body: 'Add reps until every set hits the top of your range, then add the smallest weight you can and start again. On assisted dips and pull-ups, progress means less help.',
      evidence: 'good',
      studies: ['overload'],
      priority: 0,
    },
    strength
      ? {
          id: 'load',
          topic: 'Training',
          title: 'Go heavier on your main lifts',
          body: 'Do your big lifts for 8 reps or fewer, and train each one more than once a week if you can. Keep smaller exercises at 8 to 12.',
          evidence: 'strong',
          studies: ['load', 'volume'],
          priority: 45,
        }
      : {
          id: 'load',
          topic: 'Training',
          title: 'Pick a weight that suits your joints',
          body: 'Light, medium and heavy weights all build muscle if the set is hard. 8 to 12 reps is a practical middle.',
          evidence: 'strong',
          studies: ['load'],
          priority: 0,
        },
    {
      id: 'rest',
      topic: 'Training',
      title: 'Rest at least 90 seconds',
      body: 'Take 2 to 3 minutes on big lifts so your next set stays strong. The rest timer already does this.',
      evidence: 'early',
      studies: ['rest'],
      priority: 0,
    },
  ];

  if (answers.sore.length) {
    advice.push({
      id: 'sore',
      topic: 'Training',
      title: `Train around your ${list(answers.sore.map((area) => AREA[area]))}`,
      body: `${
        watch.length
          ? `Take care with ${list(watch.slice(0, 3))}. Swap ${watch.length === 1 ? 'it' : 'any'} that hurts for something that doesn't.`
          : 'Nothing in your plan is an obvious problem.'
      } Suggestions below skip the usual troublemakers. See a doctor or physio about pain that is sharp, getting worse, or lasts more than a couple of weeks.`,
      evidence: 'judgment',
      studies: [],
      priority: watch.length ? 88 : 0,
    });
  }
  return advice;
}

function foodAdvice(docs: Docs, answers: CoachDoc, body: Body, now: Date): Advice[] {
  // No food plan for minors or anyone with a health flag, so no food advice either.
  const plan = planNutrition(answers, body);
  if (!plan) return [];
  const { protein, phase } = plan;
  const cutting = phase === 'lose' || phase === 'recomp';
  const weighed = weighInList(getWeighIns(docs))[0]?.date;
  const weighInDue = !weighed || weighed < toDateKey(addDays(now, -7));

  const pace: Partial<Record<typeof phase, Advice>> = {
    lose: {
      id: 'pace',
      topic: 'Food',
      title: 'Lose slowly to keep your muscle',
      body: 'This plan never cuts more than 500 calories a day. Keep lifting just as heavy: that tells your body to keep the muscle.',
      evidence: 'good',
      studies: ['deficit', 'lossRate'],
      priority: 40,
    },
    build: {
      id: 'pace',
      topic: 'Food',
      title: 'Gain slowly to stay lean',
      body: 'A small surplus is enough. Eating much more than this mostly adds fat.',
      evidence: 'early',
      studies: ['gainRate', 'surplus'],
      priority: 40,
    },
    recomp: {
      id: 'pace',
      topic: 'Food',
      title: 'Go by the mirror and your lifts',
      body: 'Gaining muscle while losing fat barely moves the scale. It works best if you are newer to lifting or have fat to lose, and it is slower than doing one at a time.',
      evidence: 'judgment',
      studies: ['deficit', 'proteinCut'],
      priority: 40,
    },
  };

  const advice: Advice[] = [
    {
      id: 'protein',
      topic: 'Food',
      title: `Eat ${protein.low} to ${protein.high} g of protein a day`,
      body: `That is about ${protein.perMeal} g at each of 4 meals. ${
        answers.proteinMeals < 3
          ? `You get protein at ${pluralize(answers.proteinMeals, 'meal')} now, so start by adding one more.`
          : 'Chicken, fish, lean beef, eggs, Greek yogurt, tofu and whey all count.'
      }`,
      evidence: 'strong',
      studies: cutting ? ['protein', 'proteinCut', 'proteinMeals'] : ['protein', 'proteinMeals'],
      priority: answers.proteinMeals < 3 ? 80 : 0,
    },
    {
      id: 'weigh',
      topic: 'Food',
      title: 'Let the scale correct the plan',
      body: 'Weigh in 2 or more mornings a week, after the bathroom and before eating. After two weeks the coach checks your trend and offers to change your calories.',
      evidence: 'good',
      studies: ['weighing', 'calories'],
      priority: weighInDue ? 50 : 0,
    },
    {
      id: 'creatine',
      topic: 'Food',
      title: answers.creatine ? 'Keep taking creatine' : 'Consider creatine',
      body: `3 to 5 g of creatine monohydrate a day, at any time. ${
        answers.creatine ? '' : 'Expect a pound or two of water at first. '
      }It is optional: food, training and sleep matter far more. Ask your doctor first if you take medicine.`,
      evidence: 'strong',
      studies: ['creatine', 'creatineLean'],
      priority: answers.creatine || answers.goal === 'health' ? 0 : 30,
    },
  ];
  const paceAdvice = pace[phase];
  return paceAdvice ? [paceAdvice, ...advice] : advice;
}

function recoveryAdvice(answers: CoachDoc): Advice[] {
  const cutting = answers.goal === 'lose' || answers.goal === 'recomp';
  const shortSleep = answers.sleep < 7;
  const advice: Advice[] = [
    {
      id: 'sleep',
      topic: 'Recovery',
      title: shortSleep ? 'Get to 7 hours of sleep' : 'Protect your sleep',
      body: shortSleep
        ? 'This may be your biggest win. Set a fixed wake-up time, then move bedtime 15 minutes earlier every few days.'
        : 'You are at 7 hours or more. Keep it there, above all when you are eating less.',
      evidence: 'good',
      studies: cutting ? ['sleepAdult', 'sleepDiet', 'sleepMuscle'] : ['sleepAdult', 'sleepMuscle'],
      priority: shortSleep ? (answers.sleep < 6 ? 95 : 85) : 0,
    },
    {
      id: 'cardio',
      topic: 'Recovery',
      title: answers.cardio < 150 ? 'Build up to 150 minutes of cardio' : 'Keep your cardio going',
      body:
        answers.cardio < 150
          ? "Add 10 to 15 minutes a week. Brisk incline walking counts. It won't cost you muscle. When you can, do it apart from lifting."
          : "You meet the health guideline, and it won't cost you muscle.",
      evidence: 'strong',
      studies: cutting ? ['who', 'cardio', 'aerobicFat'] : ['who', 'cardio'],
      priority: answers.cardio < 150 ? (cutting || answers.goal === 'health' ? 65 : 35) : 0,
    },
  ];
  if (answers.activity === 'sitting') {
    advice.push({
      id: 'steps',
      topic: 'Recovery',
      title: 'Walk about 7,000 steps a day',
      body: 'You sit for most of the day. A 10-minute walk after meals gets you a long way there.',
      evidence: 'good',
      studies: ['steps'],
      priority: cutting ? 55 : 25,
    });
  }
  return advice;
}

const NEEDS_CLEARANCE = new Set(['volume', 'effort', 'overload', 'load', 'cardio']);

/** All advice for these answers, the most useful changes first. */
export function buildAdvice(docs: Docs, answers: CoachDoc, body: Body, now: Date): Advice[] {
  const advice = [
    ...trainingAdvice(docs, answers),
    ...foodAdvice(docs, answers, body, now),
    ...recoveryAdvice(answers),
  ];
  // With a health flag, a doctor should clear harder training before the coach suggests any.
  const safe = answers.caution ? advice.filter((a) => !NEEDS_CLEARANCE.has(a.id)) : advice;
  return safe.sort((a, b) => b.priority - a.priority);
}

/** The few changes to work on now. More than three at once rarely stick. */
export const topPriorities = (advice: Advice[]) => advice.filter((a) => a.priority > 0).slice(0, 3);

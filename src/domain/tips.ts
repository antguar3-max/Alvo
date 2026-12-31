import type { ExerciseKind } from './types';

export interface FormTip {
  /** Tested against the lower-case exercise name. */
  match: RegExp;
  /** Compound lifts get a longer default rest. */
  compound: boolean;
  setUp: string;
  everyRep: string;
  lastReps: string;
}

/** The first matching entry wins, so keep specific patterns above general ones. */
const TIPS: FormTip[] = [
  {
    match: /assisted.*dip/,
    compound: true,
    setUp:
      'Lean your torso forward 20 to 30 degrees and let your elbows flare a little. Upright turns it into triceps. The weight you log is help, so less is harder.',
    everyRep:
      'Lower for 3 seconds until you feel a deep chest stretch, then drive up by squeezing your arms toward each other.',
    lastReps:
      'When you cannot finish a rep, lower slowly for one more. The machine makes this safe.',
  },
  {
    match: /bench dip/,
    compound: false,
    setUp: 'Hands on the bench edge just outside your hips, back close to the bench.',
    everyRep:
      'Lower until your upper arms are about level with the floor, then press through your palms to a full lockout.',
    lastReps:
      'Bend your knees when you fail and get a few more reps. Stop if the front of your shoulder pinches.',
  },
  {
    match: /triceps dip/,
    compound: true,
    setUp: 'Stay upright with elbows tucked back, not out.',
    everyRep:
      'Lower under control to about 90 degrees, then lock out hard and squeeze for a second.',
    lastReps: 'Keep your chest tall as you tire. Leaning forward hands the work to your chest.',
  },
  {
    match: /dip/,
    compound: true,
    setUp: 'Lean forward 20 to 30 degrees, chin tucked, elbows slightly out.',
    everyRep:
      'Lower for 3 seconds into a deep chest stretch, then drive up without fully resting at the top.',
    lastReps: 'Stop when you can no longer control the bottom. That is your failure point here.',
  },
  {
    match: /close-grip bench|jm press/,
    compound: true,
    setUp: 'Hands about shoulder width. Any closer just hurts your wrists.',
    everyRep:
      'Keep elbows tucked near your ribs, touch low on the chest, and press to a hard lockout.',
    lastReps: 'Use a spotter or safety pins if you are going to failure.',
  },
  {
    match: /incline.*(press|bench)/,
    compound: true,
    setUp:
      'Set the bench around 30 degrees. Steeper turns it into a shoulder press. Pull your shoulder blades back and down and keep them there.',
    everyRep:
      'Lower for 2 to 3 seconds to your upper chest, pause for a beat in the stretch, then press up and slightly in.',
    lastReps:
      'Keep your chest up when it gets hard. If your shoulders roll forward, the chest has quit. On a Smith or barbell, set the safeties first.',
  },
  {
    match: /(dumbbell|decline dumbbell).*bench|decline dumbbell press/,
    compound: true,
    setUp:
      'Shoulder blades pinched back and down, feet planted, elbows about 45 to 60 degrees from your body.',
    everyRep:
      'Lower for 2 to 3 seconds until you feel your chest stretch, then press up and bring the dumbbells toward each other without clanking them.',
    lastReps:
      'Think about bringing your biceps to your chest, not pushing the weight. At failure, bring them down to your thighs or drop them to the sides safely.',
  },
  {
    match: /bench press|chest press|floor press/,
    compound: true,
    setUp:
      'Pinch your shoulder blades together, keep a slight arch, and drive your feet into the floor.',
    everyRep:
      'Lower under control to mid chest, pause for a beat, then press hard. Elbows about 45 to 60 degrees out.',
    lastReps:
      'Do not bounce the last reps. On a barbell, only go to failure with a spotter or safety pins.',
  },
  {
    match: /^(?!rear|reverse).*(pec deck|fly|crossover)/,
    compound: false,
    setUp:
      'Chest up, shoulder blades back, a slight bend in the elbows that never changes. On the pec deck, set the seat so your hands are level with mid chest.',
    everyRep:
      'Open for 3 seconds into a big stretch, then hug a tree. Squeeze for a full second where your hands meet.',
    lastReps:
      'When full reps are gone, do 3 to 5 short reps from the stretched half. That is where the chest works hardest.',
  },
  {
    match: /push-up/,
    compound: true,
    setUp: 'Hands just outside your shoulders, body in one straight line.',
    everyRep: 'Lower for 2 seconds until your chest nearly touches, then push the floor away.',
    lastReps: 'Drop to your knees when you fail and keep going.',
  },
  {
    match: /pullover/,
    compound: false,
    setUp: 'Hips low, ribs down, slight bend in the elbows.',
    everyRep:
      'Reach the weight back slowly until you feel a long stretch, then pull it over with your upper arms.',
    lastReps: 'Stop when your elbows start bending to cheat it.',
  },
  {
    match: /straight-arm/,
    compound: false,
    setUp: 'Hinge slightly at the hips, arms nearly straight, step back for tension.',
    everyRep:
      'Sweep the bar down to your thighs with your elbows, squeeze your lats, and let it rise slowly.',
    lastReps: 'Lighten it if your triceps take over. This one is about feel.',
  },
  {
    match: /pulldown/,
    compound: true,
    setUp:
      'Lock your thighs in, grip just outside your shoulders, chest up with a slight lean back.',
    everyRep:
      'Drive your elbows down to your back pockets and pull to your upper chest. Take 3 seconds to let it up to a full stretch.',
    lastReps:
      'Use straps if your grip dies first. Finish with a few half reps from the top stretch.',
  },
  {
    match: /assisted pull/,
    compound: true,
    setUp:
      'Start from a full hang and pull your shoulders down first. The weight you log is help, so less is harder.',
    everyRep: 'Drive your elbows down, get your chin over the bar, and lower for 3 seconds.',
    lastReps:
      'When you cannot pull up, lower slowly for 2 or 3 more. Drop the help by one plate once you hit your top reps.',
  },
  {
    match: /pull-up|chin-up/,
    compound: true,
    setUp: 'Start from a dead hang and pull your shoulders down before you bend your arms.',
    everyRep: 'Drive your elbows down and get your chin over the bar, then lower for 3 seconds.',
    lastReps: 'When you cannot pull up, step up to the top and lower slowly for 2 or 3 more.',
  },
  {
    match: /upright row/,
    compound: false,
    setUp: 'Grip a bit wider than your shoulders.',
    everyRep: 'Lead with your elbows and stop at chest height.',
    lastReps: 'Stop the set if your shoulders pinch. Lateral raises do the same job.',
  },
  {
    match: /chest-supported|t-bar|machine row|inverted/,
    compound: true,
    setUp: 'Chest glued to the pad, or body straight on inverted rows.',
    everyRep:
      'Let your shoulders reach forward at the bottom, then pull your elbows back and squeeze for a second.',
    lastReps: 'Your chest should never leave the pad. Finish with half reps from the stretch.',
  },
  {
    match: /cable row|dumbbell row/,
    compound: true,
    setUp: 'Brace, keep your back flat, and start with the shoulder reaching forward.',
    everyRep:
      'Pull your elbow toward your hip, not straight up. Take 2 to 3 seconds on the way back.',
    lastReps: 'Use straps if grip is the limit. No twisting to steal reps.',
  },
  {
    match: /row(?!ing)/,
    compound: true,
    setUp: 'Hinge until your torso is close to flat, back tight, knees soft.',
    everyRep: 'Pull to your lower ribs, squeeze for a beat, and lower with control.',
    lastReps: 'End the set when your torso starts rising. That is your lower back taking over.',
  },
  {
    match: /face pull|rear delt|reverse pec/,
    compound: false,
    setUp: 'Go lighter than you want to. Rear delts are small.',
    everyRep: 'Pull out and back with your elbows, not your hands, and squeeze for a second.',
    lastReps: 'If your traps take over, drop the weight. Chase the burn with 12 to 20 reps.',
  },
  {
    match: /shrug/,
    compound: false,
    setUp: 'Arms straight, slight forward lean.',
    everyRep:
      'Lift straight up toward your ears, hold for 2 seconds, and lower slowly to a full stretch.',
    lastReps: 'Do not roll your shoulders. Use straps and hold the last rep as long as you can.',
  },
  {
    match: /lateral raise/,
    compound: false,
    setUp: 'Lean slightly forward with a soft bend in the elbows.',
    everyRep:
      'Push your hands out toward the walls, not up. Stop at shoulder height and lower for 3 seconds.',
    lastReps:
      'When full reps are gone, keep going with half reps from the bottom until it will not move.',
  },
  {
    match: /front raise/,
    compound: false,
    setUp: 'Stand tall with ribs down.',
    everyRep: 'Raise to eye level without swinging and lower for 3 seconds.',
    lastReps: 'Your pressing already hits front delts, so keep this light and strict.',
  },
  {
    match:
      /shoulder press|overhead press|barbell press|arnold|push press|seated dumbbell press|clean and press|thruster/,
    compound: true,
    setUp:
      'Squeeze your glutes and keep your ribs down. If you are seated, set the back one notch short of upright.',
    everyRep:
      'Lower to about ear or chin level with elbows slightly in front of you, then press up and a little back.',
    lastReps:
      'Stop when your lower back starts arching hard. Never grind to failure standing without a rack.',
  },
  {
    match: /overhead.*extension/,
    compound: false,
    setUp: 'Elbows pointed forward and as still as you can keep them.',
    everyRep:
      'Lower deep behind your head for 3 seconds. The stretch here is what grows the long head.',
    lastReps: 'Finish with short reps out of the bottom stretch.',
  },
  {
    match: /skull/,
    compound: false,
    setUp:
      'Lower the bar behind your head, not to your forehead. It keeps tension on and is easier on elbows.',
    everyRep: 'Upper arms stay angled back while only your forearms move.',
    lastReps: 'When you fail, press the bar up like a close-grip bench and lower it slowly.',
  },
  {
    match: /pushdown|dumbbell kickback|triceps/,
    compound: false,
    setUp: 'Pin your elbows to your sides and lean slightly forward.',
    everyRep:
      'Lock out hard and squeeze for a full second, then let it rise until your forearms pass level.',
    lastReps: 'Drop the weight by a third at failure and go again right away.',
  },
  {
    match: /hammer|reverse curl/,
    compound: false,
    setUp: 'Neutral or overhand grip, elbows by your sides.',
    everyRep: 'Curl without swinging and lower for 3 seconds.',
    lastReps: 'Squeeze the handle hard the whole set to bring in your forearms.',
  },
  {
    match: /preacher|spider|concentration/,
    compound: false,
    setUp: 'Keep the back of your arm flat on the pad or braced on your thigh.',
    everyRep: 'Lower almost to straight for 3 seconds, then curl and squeeze hard.',
    lastReps: 'Do not bounce out of the bottom. Finish with half reps from there instead.',
  },
  {
    match: /incline dumbbell curl|bayesian/,
    compound: false,
    setUp: 'Let your arm hang behind your body. That stretch is the whole point.',
    everyRep: 'Keep your elbow back as you curl and lower all the way for 3 seconds.',
    lastReps: 'Go lighter than a normal curl. If your elbow drifts forward, the set is over.',
  },
  {
    match: /wrist|carry|dead hang|pinch/,
    compound: false,
    setUp: 'Use the full range or the longest hold you can control.',
    everyRep: 'Squeeze like you are trying to crush the handle.',
    lastReps: 'Go until your fingers open. Do these after anything that needs grip.',
  },
  {
    match: /leg curl|nordic|glute-ham/,
    compound: false,
    setUp: 'Hips pressed into the pad, toes pulled up toward your shins.',
    everyRep: 'Curl hard, squeeze for a second, and take 3 seconds back to a full stretch.',
    lastReps:
      'If your hips lift, the weight is too heavy. Finish with half reps from the stretched end.',
  },
  {
    match: /curl/,
    compound: false,
    setUp: 'Elbows by your sides, shoulders back, no lean.',
    everyRep: 'Turn your pinky up as you curl, squeeze at the top, and lower for 3 seconds.',
    lastReps: 'Swinging ends the set. At failure, lower the last rep as slowly as you can.',
  },
  {
    match: /hack|pendulum|smith machine squat|leg press(?!.*calf)/,
    compound: true,
    setUp: 'Feet lower on the platform hits quads more. Keep your whole foot down.',
    everyRep:
      'Go as deep as you can without your lower back rounding. Take 3 seconds down and pause for a beat.',
    lastReps: 'Do not rest at lockout. Set the safeties so you can truly fail.',
  },
  {
    match: /split squat|lunge|step-up/,
    compound: true,
    setUp: 'Shorter step for quads, longer step for glutes.',
    everyRep: 'Drop straight down and push through your front foot only.',
    lastReps: 'Start with your weaker leg. Hold onto something so balance is not what stops you.',
  },
  {
    match: /squat/,
    compound: true,
    setUp: 'Big breath, brace hard, and keep your whole foot planted.',
    everyRep:
      'Go down under control to at least parallel, knees tracking over your toes, then drive up.',
    lastReps: 'Leave one rep in the tank on barbell squats unless you have safety pins set.',
  },
  {
    match: /leg extension/,
    compound: false,
    setUp: 'Line your knee up with the machine pivot and lean back slightly to stretch the quads.',
    everyRep: 'Kick up, squeeze for a full second, and lower for 3 seconds.',
    lastReps: 'Finish with half reps from the bottom until your legs will not move.',
  },
  {
    match: /romanian|stiff|good morning/,
    compound: true,
    setUp: 'Soft knees, flat back, weight close to your legs.',
    everyRep:
      'Push your hips straight back until your hamstrings stop you, about mid shin. Stand by driving your hips forward.',
    lastReps: 'Use straps. Stop when your back starts rounding, not when the weight will not move.',
  },
  {
    match: /deadlift|rack pull|clean/,
    compound: true,
    setUp: 'Weight over mid foot, lats tight, brace before it leaves the floor.',
    everyRep:
      'Push the floor away and keep the bar against your legs. Stand tall without leaning back.',
    lastReps:
      'Do not take these to failure. Stop with 1 or 2 clean reps left because your lower back pays for the last one.',
  },
  {
    match: /hip thrust|glute bridge/,
    compound: true,
    setUp: 'Upper back on the bench, chin tucked, shins straight up and down at the top.',
    everyRep: 'Drive through your heels and hold the top for a full second.',
    lastReps: 'Do not arch your back to finish. Add short reps at the top when full ones are gone.',
  },
  {
    match: /abduction|adduction|cable kickback|pull-through/,
    compound: false,
    setUp: 'Brace and move only at the hip.',
    everyRep: 'Squeeze for a second at the end and take 3 seconds back.',
    lastReps: 'Slow reps beat heavy ones here. Go for the burn at 12 to 20.',
  },
  {
    match: /calf|tibialis/,
    compound: false,
    setUp: 'Ball of your foot on the edge, knees locked for standing work.',
    everyRep:
      'Sink into a full stretch for 2 seconds, then rise as high as you can and hold for a second.',
    lastReps: 'Do not bounce. Finish with short reps from the bottom stretch.',
  },
  {
    match: /plank|dead bug/,
    compound: false,
    setUp: 'Squeeze your glutes and pull your ribs down.',
    everyRep: 'Breathe behind the brace and keep your lower back from sagging.',
    lastReps: 'Stop when your form breaks, not when it burns.',
  },
  {
    match: /leg raise|knee raise/,
    compound: false,
    setUp: 'Hang still and tilt your pelvis up before you lift.',
    everyRep: 'Curl your hips toward your ribs instead of just lifting your legs. Lower slowly.',
    lastReps: 'Bend your knees when you fail and keep going.',
  },
  {
    match: /crunch|sit-up|rollout|twist|woodchop/,
    compound: false,
    setUp: 'Breathe out and pull your ribs toward your hips.',
    everyRep: 'Move from your spine, not your arms or neck. Take 2 to 3 seconds back.',
    lastReps: 'Add weight once you can do 15 clean reps. Abs grow like any other muscle.',
  },
];

/** For cardio, `everyRep` covers easy days and `lastReps` covers hard days. */
const CARDIO_TIP: FormTip = {
  match: /run|walk|bike|row|stair|elliptical|hike|jump rope|rope/,
  compound: false,
  setUp: 'Start easy for the first 5 minutes.',
  everyRep: 'For easy days, stay at a pace where you can talk in full sentences.',
  lastReps: 'For hard days, do short all-out efforts with full recovery between them.',
};

const DEFAULT_TIP: FormTip = {
  match: /./,
  compound: false,
  setUp: 'Set up the same way every time so your numbers mean something.',
  everyRep: 'Control the way down for 2 to 3 seconds and use the fullest range you can.',
  lastReps: 'Take the last set until you cannot do another clean rep.',
};

export function tipFor(exercise: { n: string; k: ExerciseKind }): FormTip {
  if (exercise.k === 'c') return CARDIO_TIP;
  const name = exercise.n.toLowerCase();
  return [...TIPS, CARDIO_TIP].find((tip) => tip.match.test(name)) ?? DEFAULT_TIP;
}

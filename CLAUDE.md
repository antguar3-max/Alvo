# Alvo

AG's personal health and fitness app. AG picked the name. AG chose the icon, a split A in steel and red. It is only the app icon: ask before putting a logo inside the app. One user, phone first. React, TypeScript and Vite. Firebase holds accounts and synced data.

Run `npm run check` before committing. It runs formatting, lint, tests and the build, the same as CI. Pushing to `main` publishes to GitHub Pages.

## Layout

| Folder                 | What goes there                                                                                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/domain/`          | The rules, as plain functions: plans, sessions, streak, muscles, exercise database, form tips. No React, storage or screens (lint enforces it). Pass in `docs` and `now`. |
| `src/data/`            | The store and where it saves.                                                                                                                                             |
| `src/features/<name>/` | One folder per feature: its pages, parts and CSS.                                                                                                                         |
| `src/components/`      | Parts shared by several features.                                                                                                                                         |
| `src/app/`             | Routes (`App.tsx`), addresses (`paths.ts`), bottom tabs (`TabBar.tsx`), page frames.                                                                                      |
| `legacy/`              | The original claude.ai artifact, unchanged. Reference only.                                                                                                               |

## Adding a feature

1. Put the logic in `src/domain/` with tests.
2. Make `src/features/<name>/` with a page and its CSS.
3. Add its address to `paths.ts` and its route to `App.tsx`. Routes inside `TabLayout` show the bottom tabs.
4. The five bottom tabs are all used. Put new things inside a tab, or open them from the top bar.

To add a built-in exercise, add a row to `catalog.ts`, and a tip to `tips.ts` if no pattern fits. The first matching tip wins.

## Data

All state is `docs`, an `{id: document}` map typed in `src/domain/types.ts`. Read it with `useDocs()` and write only through `store.put` or `store.putAll`. Never change a document in place.

| Id                   | Contents                                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------ |
| `plan-0` to `plan-6` | A day's plan. **0 is Monday, 6 is Sunday**, though screens list Sunday first. `rest` marks a chosen rest day |
| `s-<timestamp>`      | A workout. `end` is null while in progress. Sets are `{w, r}` plus `d` (ticked) until finished               |
| `r-<date>`           | A logged rest day                                                                                            |
| `f-<date>`           | Foods eaten that day, each with a meal, calories and macros                                                  |
| `w-<date>`           | Water that day, in ounces, one number per drink                                                              |
| `z-<date>`           | A night's sleep, filed under the morning: bed and wake times, how rested                                     |
| `j-<date>`           | A journal entry: mood from 1 to 5 or null, and text                                                          |
| `x-<timestamp>`      | A custom exercise                                                                                            |
| `profile`            | Name, weight, height, goals, goal weight                                                                     |
| `settings`           | Rest timer length per exercise, and the water goal                                                           |
| `coach`              | Coach questionnaire answers and the calorie correction                                                       |
| `weigh-ins`          | Body weight by date                                                                                          |

- It is saved in `localStorage` under `tw`, in the same shape as the original app. Changing a shape or an exercise id needs a migration, or saved history breaks.
- A new kind of document also needs a check in `backup.ts`, or backups containing it won't import. Also raise `FORMAT` in `domain/sync.ts`, or devices on the old version never receive it.
- **The repository is public.** Never commit names, body stats or workout logs, including in `seed.ts` and tests.

## Accounts and sync

The device is saved first, and the account is a copy. The app must keep working signed out and offline.

- `domain/sync.ts` has the merge rules, `data/syncEngine.ts` runs them, `data/firebase.ts` talks to Firebase and loads only when an account is used.
- Each document is stored at `users/<uid>/docs/<id>`. The latest edit wins, one whole document at a time.
- `store.put` marks a change to send. `store.receive` is for changes from the account.
- Signing out clears the device, but only after everything is sent.
- `firestore.rules` is not deployed automatically. AG pastes it into the Firebase console, so tell AG when it changes.
- The Firebase config is public by design. Never commit a service account key.
- Test against the Firebase emulator (build with `VITE_FIREBASE_EMULATOR=1`), never the real project.

## Home

Top to bottom: the day's quote, today's workout, rings, muscles, the week, next and last workouts. AG picked this layout from mockups.

- Every part opens its page: the workout card its day, rings Fuel or Mind, muscles `/muscles`.
- Today's card shows only the name, counts and one main button. Never list the exercises there. Its body lights up what that workout trains (`workoutFocus`).
- `domain/rings.ts` fills the rings. Food goals come from Coach and water from AG's goal, with no goal shown until there is one.
- Quotes in `domain/quotes.ts` are written for Alvo. Don't add someone else's words without checking who said them.
- The body drawing is open source. Keep its license in `public/licenses.txt`.

## Coach

`src/domain/coach/` turns the questionnaire into calories, protein, weekly sets per muscle and ranked advice.

- Every claim links to an entry in `research.ts` or is marked as the coach's judgment. Only add a number you have seen in the source.
- It works from AG's own plan. It suggests exercises, never a split.
- Safety limits have tests, so keep them: no food numbers under 18 or after a yes to the health question, no cut below BMI 20, no deficit over 500 calories, and a calorie floor.
- The scale corrects the formula: `weighIns.ts` compares the trend with the plan and offers small calorie changes.

## Fuel

The food tracker. Foods are typed in by hand, by meal: AG wants it manual for now. Food pages are `/fuel/<date>/<meal>/<id>`, without an id for a new one.

- Name and all three macros are required. Blank calories are worked out from the macros.
- Goals come from `planNutrition`. When that returns null, show totals without goals, so the Coach's safety limits hold here too.
- A day is one document, so if two devices add food to the same day while offline, the later one wins.

- AG sets the water goal. The app doesn't suggest one, since there is no source for a number.

## Mind

Sleep and a journal, one of each a day, in `domain/mind.ts` and `features/mind/`.

- Sleep is typed in by hand. Over 16 hours is treated as AM and PM mixed up.
- The journal saves on every key. Mood and text are each optional.
- Journal entries are private. Never log them, send them anywhere but AG's own account, or use real ones in tests.

## Levels and achievements

`domain/level.ts` works out XP, levels and achievements from the logs. Nothing extra is saved, so past logs count and deleting a log takes its XP back.

- A workout earns 100 XP once a day. Each meal tracked, a night of sleep and a journal entry earn 20 once a day each. A new way to earn goes in `tally`, an achievement in `RULES`.
- Reward training and logging only. Never reward a good mood, a long night, eating less, losing weight or skipping rest.
- Log things that earn XP through `saveAndReward`, which shows the pop-up. Syncing and importing don't.

## Records and graphs

`domain/records.ts` finds the best set for each exercise from the logs. They show on Profile, with a graph for each exercise at `/records/<exercise>`.

- A PR is more weight, or more reps at the same weight. Less help wins on assisted machines. A first try is listed but never announced.
- Weighted exercises graph an estimated one-rep max, so extra reps show up too. Body weight comes from the Coach weigh-ins.
- Use `components/LineChart.tsx` for any line over time. Its color is `--chart`.

## Rules AG has set

- Dark look: matte black, metallic red accent, brushed steel buttons, very subtle background texture. No blue accent, no weight plate art, no diamond plate.
- Screens should have bold graphics but few words and numbers: not basic, not distracting, right to the point.
- No target weight when planning. Weight is entered during the workout, and last time's numbers are shown.
- Workouts show one exercise at a time on their own page, without the bottom tabs.
- Week view uses day letters, no dates. No suggested splits.
- Home is the middle tab and opens first. Streak, Level and Profile are separate pages.
- AG trains 2 sets per exercise, to failure.

## Behavior to keep

- Workouts and logged rest days add to the streak. Only a chosen rest day can be logged, on the day or later that week. An unlogged rest day or empty day changes nothing. A missed planned day breaks it, unless made up by Saturday.
- Muscle map counts sets since Sunday: 1 to 5 dark red, 6 to 11 red, 12 or more bright red.
- On assisted dips and pull-ups the logged weight is help, so lower is better. Any PR logic must flip for these.

## Not done yet

- Ideas for Mind: Coach using the real sleep average, and comparing sleep with workouts.
- A barcode scanner for food was built, then removed because AG doesn't want it yet. Commit `5393622` has it. Ask before bringing it back.
- Ideas suggested, not chosen: beat-it alerts, weight suggestions, exercise swap, per-exercise notes, warm-up sets, finish summary, copy a day, favorites, helper muscles on the map.
- The reset button on Profile (`ResetSection.tsx`) is for testing only. AG wants it removed when the app is finished.
- Not tested on a real phone.

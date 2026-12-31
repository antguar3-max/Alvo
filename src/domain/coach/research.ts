export interface Study {
  /** Short name shown on links. */
  cite: string;
  title: string;
  finding: string;
  /** What to keep in mind before leaning on it. */
  limits: string;
  url: string;
}

const pubmed = (id: number) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;

/**
 * The studies behind the coach's advice. Findings come from abstracts as quoted in
 * search results in December 2026, not from the full papers. Only add numbers you have seen in the source.
 */
export const RESEARCH = {
  volume: {
    cite: 'Pelland 2026',
    title: 'Weekly sets and training frequency, 67 studies',
    finding:
      'More weekly sets build more muscle, with each extra set adding less. Counting helping muscles as half a set fit the results best. Training more often clearly helped strength, but not muscle size.',
    limits: 'Averages across many programs. It shows a curve, not one perfect number of sets.',
    url: pubmed(41343037),
  },
  failure: {
    cite: 'Robinson 2024',
    title: 'How close to failure to train',
    finding:
      'Muscle growth improved as sets ended closer to failure. Strength gains were similar across a wide range of reps left in the tank.',
    limits: 'Reps in reserve were often estimated, so the exact cutoff is unclear.',
    url: 'https://rke.abertay.ac.uk/en/publications/exploring-the-dose-response-relationship-between-estimated-resist/',
  },
  load: {
    cite: 'Lopez 2021',
    title: 'Light, medium and heavy weights, 28 studies',
    finding:
      'When sets were taken to failure, muscle growth was the same with light, medium and heavy weights. Heavier weights built more strength.',
    limits: 'Only covers sets taken to failure.',
    url: pubmed(33433148),
  },
  overload: {
    cite: 'Plotkin 2022',
    title: 'Adding reps or adding weight',
    finding:
      'Over 8 weeks, trained lifters grew about the same whether they added reps or added weight.',
    limits: 'One trial of leg training in 43 people.',
    url: pubmed(36199287),
  },
  rest: {
    cite: 'Singer 2024',
    title: 'Rest between sets, 9 studies',
    finding:
      'Resting more than 60 seconds grew slightly more muscle. Going past 90 seconds made no clear difference.',
    limits: 'The benefit was small and uncertain.',
    url: pubmed(39205815),
  },
  cardio: {
    cite: 'Schumann 2022',
    title: 'Cardio and lifting together, 43 studies',
    finding:
      "Adding cardio didn't hold back muscle size or maximal strength. Explosive strength dropped a little, mostly when both were done in the same session.",
    limits: 'Looks at whole muscles. A related review saw a small effect on single fibers.',
    url: pubmed(34757594),
  },
  aerobicFat: {
    cite: 'Jayedi 2024',
    title: 'Cardio and fat loss, 116 trials',
    finding:
      'Each extra 30 minutes of cardio a week went with about 1.1 lb less body weight, up to 300 minutes. At least 150 minutes gave meaningful drops in waist and body fat.',
    limits: 'Adults with overweight or obesity. Few trials ran longer than a year.',
    url: pubmed(39724371),
  },
  who: {
    cite: 'WHO 2020',
    title: 'World Health Organization activity guidelines',
    finding:
      'Adults should get 150 to 300 minutes of moderate activity a week, or 75 to 150 hard, plus muscle work on 2 or more days.',
    limits: 'Set for general health, not for building muscle.',
    url: 'https://www.who.int/news-room/fact-sheets/detail/physical-activity',
  },
  steps: {
    cite: 'Lancet Public Health 2025',
    title: 'Daily steps and health, 31 studies',
    finding:
      'People walking 7,000 steps a day had a 47% lower risk of death than people walking 2,000. Benefits mostly leveled off around 5,000 to 7,000.',
    limits: "Observational, so it can't prove the steps were the cause.",
    url: pubmed(40713949),
  },
  protein: {
    cite: 'Morton 2018',
    title: 'Protein and lifting, 49 studies',
    finding:
      'Extra protein added muscle and strength up to about 1.6 g per kg of body weight a day (0.73 g per lb). More than that added nothing further on average.',
    limits: 'The average extra gain was modest, about 0.7 lb of lean mass.',
    url: pubmed(28698222),
  },
  proteinCut: {
    cite: 'Longland 2016',
    title: 'High protein while losing weight',
    finding:
      'On a steep 4-week diet with hard training, 2.4 g per kg of protein beat 1.2 g for lean mass, and more fat was lost: 10.6 lb against 7.7 lb.',
    limits: 'One trial of 40 overweight men, on a much steeper diet than this plan uses.',
    url: pubmed(26817506),
  },
  proteinMeals: {
    cite: 'ISSN 2017',
    title: 'Sports nutrition position stand on protein',
    finding: 'Suggests 20 to 40 g of protein per serving, spread evenly every 3 to 4 hours.',
    limits: 'Daily total matters more than timing.',
    url: pubmed(28642676),
  },
  deficit: {
    cite: 'Murphy 2022',
    title: 'Lifting while eating less',
    finding:
      'Eating less than you burn limits muscle gain but not strength. A deficit of about 500 calories a day was enough to cancel lean mass gains.',
    limits: 'The 500 figure is estimated from a trend across studies.',
    url: pubmed(34623696),
  },
  lossRate: {
    cite: 'Garthe 2011',
    title: 'Slow or fast weight loss in athletes',
    finding:
      'Losing 0.7% of body weight a week while lifting added 2.1% lean mass. Losing 1.4% a week added none.',
    limits: 'Only 24 athletes, and the groups looked alike a year later.',
    url: pubmed(21558571),
  },
  gainRate: {
    cite: 'Iraki 2019',
    title: 'Off-season nutrition for bodybuilders',
    finding:
      'Recommends gaining 0.25 to 0.5% of body weight a week, and slower than that for advanced lifters.',
    limits: 'An expert review, not a trial.',
    url: pubmed(31247944),
  },
  surplus: {
    cite: 'Helms 2023',
    title: 'Small or large calorie surplus',
    finding: 'Gaining weight faster mostly added fat, with little extra muscle or strength.',
    limits: 'Only 17 lifters finished the 8 weeks.',
    url: pubmed(37914977),
  },
  sleepDiet: {
    cite: 'Nedeltcheva 2010',
    title: 'Sleep while dieting',
    finding:
      'On the same diet, 5.5 hours in bed instead of 8.5 cut fat loss by 55% and raised lean mass loss by 60%.',
    limits: 'Ten people for two weeks each way.',
    url: pubmed(20921542),
  },
  sleepMuscle: {
    cite: 'Lamon 2021',
    title: 'One night without sleep',
    finding: 'A single night of no sleep lowered muscle building by 18%.',
    limits: '13 people, and total sleep loss is worse than a short night.',
    url: pubmed(33400856),
  },
  sleepAdult: {
    cite: 'AASM 2015',
    title: 'Sleep experts’ consensus for adults',
    finding: 'Adults should sleep 7 or more hours a night. Six or fewer is not enough.',
    limits: 'Expert consensus on overall health.',
    url: pubmed(25979105),
  },
  creatine: {
    cite: 'ISSN 2017 (creatine)',
    title: 'Sports nutrition position stand on creatine',
    finding:
      'Creatine improves hard efforts and training gains. It was safe and well tolerated in healthy people. 3 g a day fills your muscles in about 28 days.',
    limits: 'Some of the early weight gain is water.',
    url: pubmed(28615996),
  },
  creatineLean: {
    cite: 'Creatine meta-analysis 2022',
    title: 'Creatine and lean mass',
    finding: 'Creatine with lifting added about 2.4 lb more lean mass than lifting alone.',
    limits: 'Lean mass includes water held in the muscle.',
    url: pubmed(35986981),
  },
  weighing: {
    cite: 'Madigan 2015',
    title: 'Weighing yourself',
    finding: 'Weight loss programs that include regular weighing beat minimal programs.',
    limits: 'Weighing with no other plan has little evidence behind it.',
    url: pubmed(26293454),
  },
  calories: {
    cite: 'Frankenfield 2005',
    title: 'Which calorie formula is most accurate',
    finding:
      'Mifflin-St Jeor, the formula used here, landed within 10% of measured resting calories for more people than the others tested.',
    limits: 'It can still be well off for one person, so the scale has the final say.',
    url: 'https://pure.psu.edu/en/publications/comparison-of-predictive-equations-for-resting-metabolic-rate-in-/',
  },
} satisfies Record<string, Study>;

export type StudyId = keyof typeof RESEARCH;

/** Written for Alvo, so there is no one to credit. Add a line to add a quote. */
export const QUOTES = [
  'Show up. The rest follows.',
  'Two sets. Leave nothing in them.',
  'Strong is built on ordinary days.',
  'The last rep is the one that counts.',
  'You don’t have to feel ready. Just start.',
  'Small days add up to big years.',
  'Do it for the person you’ll be in a year.',
  'Heavy today is light later.',
  'You’ll be glad you went.',
  'Consistency beats a perfect plan.',
  'Rest is part of the work.',
  'Earn the next pound.',
  'Good enough, every day, gets great.',
  'The hard part is the first five minutes.',
  'Write it down. Then beat it.',
  'Your only competition is last week.',
  'Discipline is keeping a promise to yourself.',
  'One more honest rep.',
  'Be patient with the results, not with the work.',
  'Eat well, sleep well, lift well. Repeat.',
  'Progress hides in boring weeks.',
  'Start where you are. Add a little.',
  'Bring what you have today. Use all of it.',
  'A slow rep still counts.',
  'Make today easy to be proud of.',
  'Strength is a habit before it’s a number.',
  'You’ve done hard things before.',
  'Train like you plan to keep going.',
  'Quiet work, loud results.',
  'Keep the streak. Keep the standard.',
  'Every strong body started with a first set.',
];

/** The same quote all day, and a new one each day until the list starts over. */
export function quoteOfTheDay(today: Date): string {
  const day = Math.round(
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86_400_000,
  );
  return QUOTES[day % QUOTES.length] ?? '';
}

import { CATALOG } from './catalog';
import { CATEGORIES, type Category, type Docs, type LibraryExercise } from './types';

const BUILT_IN: LibraryExercise[] = CATEGORIES.flatMap((category) =>
  CATALOG[category].map(([name, equipment, kind = 'w']) => ({
    // Saved plans and workouts refer to this id, so renaming an exercise orphans its history.
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name,
    equipment,
    kind,
    category,
  })),
);

/** The user's own exercises, then the built-in ones. */
export function exerciseLibrary(docs: Docs): LibraryExercise[] {
  const custom = Object.entries(docs).flatMap(([id, doc]) =>
    doc.k === 'x'
      ? [{ id, name: doc.n, equipment: 'Custom', kind: doc.kind, category: doc.c }]
      : [],
  );
  return [...custom, ...BUILT_IN];
}

/** Every word in `query` must appear in the name, equipment or category. */
export function searchExercises(
  library: LibraryExercise[],
  query: string,
  category: Category | 'All',
): LibraryExercise[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return library.filter((exercise) => {
    if (category !== 'All' && exercise.category !== category) return false;
    const text = `${exercise.name} ${exercise.equipment} ${exercise.category}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

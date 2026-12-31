import { useState } from 'react';
import { Navigate, Outlet } from 'react-router';
import { paths } from '@/app/paths';
import { addExercise, newPlannedExercise, removeExercise } from '@/domain/plan';
import type { Picker } from './picker';
import './planner.css';
import { usePlanEditor } from './usePlanEditor';

export function PickerLayout() {
  const editor = usePlanEditor();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Picker['category']>('All');
  const [added, setAdded] = useState<string[]>([]);
  if (!editor) return <Navigate to={paths.week()} replace />;
  const { day, plan, save } = editor;

  const picker: Picker = {
    day,
    plan,
    query,
    setQuery,
    category,
    setCategory,
    added,
    add(exercise) {
      save((p) => addExercise(p, newPlannedExercise(exercise)));
      setAdded((ids) => [...ids, exercise.id]);
    },
    remove(id) {
      save((p) => removeExercise(p, id));
      setAdded((ids) => ids.filter((other) => other !== id));
    },
  };
  return <Outlet context={picker} />;
}

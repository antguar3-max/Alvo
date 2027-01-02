import { createHashRouter, Navigate, type RouteObject } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { ConfirmProvider } from '@/components/ConfirmProvider';
import { SignInPage } from '@/features/account/SignInPage';
import { CoachPage } from '@/features/coach/CoachPage';
import { QuestionnairePage } from '@/features/coach/QuestionnairePage';
import { FoodPage } from '@/features/fuel/FoodPage';
import { FuelPage } from '@/features/fuel/FuelPage';
import { HistoryPage } from '@/features/history/HistoryPage';
import { SessionPage } from '@/features/history/SessionPage';
import { HomePage } from '@/features/home/HomePage';
import { MusclesPage } from '@/features/home/MusclesPage';
import { MindPage } from '@/features/mind/MindPage';
import { LevelPage } from '@/features/level/LevelPage';
import { EditDayPage } from '@/features/planner/EditDayPage';
import { ExerciseListPage } from '@/features/planner/ExerciseListPage';
import { NewExercisePage } from '@/features/planner/NewExercisePage';
import { PickerLayout } from '@/features/planner/PickerLayout';
import { ProfilePage } from '@/features/profile/ProfilePage';
import { ExerciseRecordPage } from '@/features/records/ExerciseRecordPage';
import { RecordsPage } from '@/features/records/RecordsPage';
import { StreakPage } from '@/features/streak/StreakPage';
import { WeekPage } from '@/features/week/WeekPage';
import { WorkoutPage } from '@/features/workout/WorkoutPage';
import { RootLayout, TabLayout } from './layouts';
import { paths } from './paths';

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      {
        element: <TabLayout topBar />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/week', element: <WeekPage /> },
          { path: '/coach', element: <CoachPage /> },
          { path: '/fuel', element: <FuelPage /> },
          { path: '/mind', element: <MindPage /> },
        ],
      },
      {
        element: <TabLayout />,
        children: [
          { path: '/history', element: <HistoryPage /> },
          { path: '/history/:id', element: <SessionPage /> },
          { path: '/streak', element: <StreakPage /> },
          { path: '/muscles', element: <MusclesPage /> },
          { path: '/level', element: <LevelPage /> },
          { path: '/profile', element: <ProfilePage /> },
          { path: '/records', element: <RecordsPage /> },
          { path: '/records/:id', element: <ExerciseRecordPage /> },
        ],
      },
      // Full-screen tasks: no tabs, so a stray thumb can't leave them.
      { path: '/week/:day/edit', element: <EditDayPage /> },
      {
        path: '/week/:day/exercises',
        element: <PickerLayout />,
        children: [
          { index: true, element: <ExerciseListPage /> },
          { path: 'new', element: <NewExercisePage /> },
        ],
      },
      { path: '/fuel/:date/:meal/:id?', element: <FoodPage /> },
      { path: '/sign-in', element: <SignInPage /> },
      { path: '/coach/questions', element: <QuestionnairePage /> },
      { path: '/workout/:id/:step', element: <WorkoutPage /> },
      { path: '*', element: <Navigate to={paths.home} replace /> },
    ],
  },
];

// Hash addresses work on any static host without server rewrite rules.
export const router = createHashRouter(routes);

export function App() {
  return (
    <ConfirmProvider>
      <RouterProvider router={router} />
    </ConfirmProvider>
  );
}

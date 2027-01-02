import { useLayoutEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { useStore } from '@/data/store';
import { SyncNotice } from '@/features/account/SyncNotice';
import { RewardToast } from '@/features/level/RewardToast';
import { TabBar } from './TabBar';
import { TopBar } from './TopBar';

/** The frame around every screen. */
export function RootLayout() {
  const { pathname } = useLocation();
  const { saveFailed } = useStore();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <main>
      {saveFailed && (
        <p className="notice small" role="status">
          This browser is blocking saves. Your changes will be lost when you close the page.
        </p>
      )}
      <SyncNotice />
      <Outlet />
      <RewardToast />
    </main>
  );
}

/** Screens with the bottom tabs, and optionally the streak and profile buttons on top. */
export function TabLayout({ topBar = false }: { topBar?: boolean }) {
  return (
    <>
      {topBar && <TopBar />}
      <Outlet />
      <TabBar />
    </>
  );
}

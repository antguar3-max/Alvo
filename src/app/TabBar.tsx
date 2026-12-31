import { Link, useLocation } from 'react-router';
import { Icon, type IconName } from '@/components/Icon';
import { paths } from './paths';

interface Tab {
  label: string;
  icon: IconName;
  to: string;
  /** Paths, and anything below them, that light up this tab. */
  owns: string[];
}

/** The bottom tabs, left to right. The three "Soon" slots are saved for future features. */
const TABS: Tab[] = [
  { label: 'Soon', icon: 'hammer', to: paths.soon(1), owns: [paths.soon(1)] },
  { label: 'Workout', icon: 'dumbbell', to: paths.week(), owns: [paths.week(), paths.history] },
  { label: 'Home', icon: 'home', to: paths.home, owns: [paths.home] },
  { label: 'Soon', icon: 'hammer', to: paths.soon(2), owns: [paths.soon(2)] },
  { label: 'Soon', icon: 'hammer', to: paths.soon(3), owns: [paths.soon(3)] },
];

const isWithin = (pathname: string, path: string) =>
  pathname === path || (path !== '/' && pathname.startsWith(`${path}/`));

export function TabBar() {
  const { pathname } = useLocation();
  return (
    <nav className="tab-bar" aria-label="Main">
      <div>
        {TABS.map((tab) => (
          <Link
            key={tab.to}
            to={tab.to}
            aria-current={tab.owns.some((path) => isWithin(pathname, path)) ? 'page' : undefined}
          >
            <Icon name={tab.icon} />
            {tab.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

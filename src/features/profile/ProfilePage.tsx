import { paths } from '@/app/paths';
import { ButtonLink } from '@/components/Button';
import { DraftInput } from '@/components/DraftInput';
import { Icon } from '@/components/Icon';
import { store, useDocs } from '@/data/store';
import { getProfile, GOALS, initials } from '@/domain/profile';
import type { ProfileDoc } from '@/domain/types';
import { AccountSection } from '@/features/account/AccountSection';
import { StrengthSection } from '@/features/records/StrengthSection';
import { AllTimeStats } from './AllTimeStats';
import { BackupSection } from './BackupSection';
import './profile.css';
import { ResetSection } from './ResetSection';

type TextField = Exclude<keyof ProfileDoc, 'k' | 'goals'>;

interface FieldProps {
  field: TextField;
  label: string;
  maxLength: number;
  inputMode?: 'text' | 'decimal' | 'numeric';
  placeholder?: string;
}

function ProfileField({ field, label, ...input }: FieldProps) {
  const profile = getProfile(useDocs());
  return (
    <label>
      {label}
      <DraftInput
        {...input}
        value={profile[field]}
        onCommit={(value) => store.put('profile', { ...profile, [field]: value })}
      />
    </label>
  );
}

export function ProfilePage() {
  const profile = getProfile(useDocs());

  function toggleGoal(goal: string) {
    const goals = profile.goals.includes(goal)
      ? profile.goals.filter((g) => g !== goal)
      : [...profile.goals, goal];
    store.put('profile', { ...profile, goals });
  }

  return (
    <>
      <header className="page-header">
        <ButtonLink variant="ghost" to={paths.home}>
          Back to home
        </ButtonLink>
        <div className="profile-title">
          <span className="profile-avatar">
            {initials(profile.name) || <Icon name="person" size={30} />}
          </span>
          <h1>{profile.name || 'Profile'}</h1>
        </div>
      </header>

      <StrengthSection />

      <section className="card stack">
        <h2>About you</h2>
        <ProfileField field="name" label="Name" maxLength={30} placeholder="Your name" />
        <ProfileField field="weight" label="Weight (lb)" maxLength={6} inputMode="decimal" />
        <div className="height-fields">
          <ProfileField field="ft" label="Height (ft)" maxLength={1} inputMode="numeric" />
          <ProfileField field="inch" label="Height (in)" maxLength={4} inputMode="decimal" />
        </div>
      </section>

      <section className="card stack">
        <h2>Goals</h2>
        <div>
          <span className="muted small">Pick all that fit</span>
          <div className="goal-chips">
            {GOALS.map((goal) => (
              <button
                type="button"
                className="chip"
                key={goal}
                aria-pressed={profile.goals.includes(goal)}
                onClick={() => toggleGoal(goal)}
              >
                {goal}
              </button>
            ))}
          </div>
        </div>
        <ProfileField field="target" label="Goal weight (lb)" maxLength={6} inputMode="decimal" />
        <ProfileField
          field="goal"
          label="In your own words"
          maxLength={120}
          placeholder="Bench 225 by summer…"
        />
      </section>

      <AccountSection />
      <AllTimeStats />
      <BackupSection />
      <ResetSection />
    </>
  );
}

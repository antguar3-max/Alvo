import { Icon } from '@/components/Icon';
import './soon.css';

/** Placeholder for tabs without a feature yet. */
export function SoonPage() {
  return (
    <div className="soon">
      <Icon name="hammer" size={48} />
      <h1>Not built yet</h1>
      <p>This tab is saved for a future feature.</p>
    </div>
  );
}

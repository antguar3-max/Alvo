import { useState } from 'react';
import { paths } from '@/app/paths';
import { PageHeader } from '@/components/PageHeader';
import { FoodResult } from './FoodResult';
import './fuel.css';
import { Scanner } from './Scanner';

export function ScanPage() {
  const [code, setCode] = useState<string | null>(null);
  return (
    <>
      <PageHeader title="Scan food" back={{ to: paths.fuel, label: 'Back to Fuel' }} />
      {code ? (
        <FoodResult code={code} onAgain={() => setCode(null)} />
      ) : (
        <Scanner onCode={setCode} />
      )}
    </>
  );
}

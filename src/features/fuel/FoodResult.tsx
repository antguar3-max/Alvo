import { useEffect, useState } from 'react';
import { Button } from '@/components/Button';
import { lookUpFood } from '@/data/foodLookup';
import type { Food } from '@/domain/food';
import { formatNumber } from '@/domain/format';

type Lookup = { status: 'loading' | 'failed' } | { status: 'done'; food: Food | null };

const grams = (value: number | null) =>
  value === null ? 'Not listed' : `${Math.round(value * 10) / 10} g`;

function FoodFacts({ food }: { food: Food }) {
  const { nutrients } = food;
  return (
    <section className="card">
      {food.brand && <p className="muted">{food.brand}</p>}
      <h2>{food.name || 'Unnamed product'}</h2>
      {nutrients ? (
        <>
          <p className="food-calories">
            <b>{formatNumber(nutrients.kcal)}</b> calories
            <span className="muted">per {food.portion}</span>
          </p>
          <div className="pair">
            <span>Protein</span>
            <b>{grams(nutrients.protein)}</b>
          </div>
          <div className="pair">
            <span>Carbs</span>
            <b>{grams(nutrients.carbs)}</b>
          </div>
          <div className="pair">
            <span>Fat</span>
            <b>{grams(nutrients.fat)}</b>
          </div>
        </>
      ) : (
        <p className="section">This product is listed, but nobody has added its nutrition facts.</p>
      )}
    </section>
  );
}

/** Looks up one barcode and shows what came back. */
export function FoodResult({ code, onAgain }: { code: string; onAgain: () => void }) {
  const [attempt, setAttempt] = useState(0);
  const [lookup, setLookup] = useState<Lookup>({ status: 'loading' });

  useEffect(() => {
    let current = true;
    lookUpFood(code).then(
      (food) => current && setLookup({ status: 'done', food }),
      () => current && setLookup({ status: 'failed' }),
    );
    return () => {
      current = false;
    };
  }, [code, attempt]);

  return (
    <>
      <div role="status">
        {lookup.status === 'loading' && <p className="card">Looking it up…</p>}
        {lookup.status === 'failed' && (
          <section className="card stack">
            <p>No answer from the food database. Check your connection and try again.</p>
            <div>
              <Button
                onClick={() => {
                  setLookup({ status: 'loading' });
                  setAttempt(attempt + 1);
                }}
              >
                Try again
              </Button>
            </div>
          </section>
        )}
        {lookup.status === 'done' &&
          (lookup.food ? (
            <FoodFacts food={lookup.food} />
          ) : (
            <p className="card">The barcode scanned, but this product isn’t in the database.</p>
          ))}
      </div>
      <p className="muted small">
        Barcode {code}. Data from{' '}
        <a className="link" href={`https://world.openfoodfacts.org/product/${code}`}>
          Open Food Facts
        </a>
        , which volunteers fill in, so check it against the label.
      </p>
      <Button variant="primary" className="wide section" onClick={onAgain}>
        Scan another
      </Button>
    </>
  );
}

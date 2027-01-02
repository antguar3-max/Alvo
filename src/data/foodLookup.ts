import { parseFood, type Food } from '@/domain/food';

const FIELDS = 'product_name,brands,serving_size,serving_quantity_unit,nutriments';
const TIMEOUT_MS = 12_000;

/** Looks a barcode up in Open Food Facts. null means it isn't listed; no answer throws. */
export async function lookUpFood(code: string): Promise<Food | null> {
  const response = await fetch(
    `https://world.openfoodfacts.org/api/v2/product/${code}?fields=${FIELDS}`,
    { signal: AbortSignal.timeout(TIMEOUT_MS) },
  );
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Open Food Facts answered ${response.status}`);
  return parseFood(code, await response.json());
}

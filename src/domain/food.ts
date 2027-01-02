export interface Nutrients {
  kcal: number;
  /** Grams. null when the database doesn't say. */
  protein: number | null;
  carbs: number | null;
  fat: number | null;
}

export interface Food {
  code: string;
  name: string;
  brand: string;
  /** What the numbers below are for, such as "39g" or "1 can (355 mL)". */
  portion: string;
  /** null when the product is listed without nutrition facts. */
  nutrients: Nutrients | null;
}

type Fields = Record<string, unknown>;

const isFields = (value: unknown): value is Fields => typeof value === 'object' && value !== null;
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/** The database holds both numbers and numbers written as text. */
function amount(value: unknown): number | null {
  const n = typeof value === 'string' && value.trim() ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : null;
}

const KJ_PER_KCAL = 4.184;

function readNutrients(facts: Fields, per: 'serving' | '100g'): Nutrients | null {
  const kj = amount(facts[`energy_${per}`]);
  const kcal =
    amount(facts[`energy-kcal_${per}`]) ?? (kj === null ? null : Math.round(kj / KJ_PER_KCAL));
  if (kcal === null) return null;
  return {
    kcal,
    protein: amount(facts[`proteins_${per}`]),
    carbs: amount(facts[`carbohydrates_${per}`]),
    fat: amount(facts[`fat_${per}`]),
  };
}

/**
 * Reads a reply from Open Food Facts. Volunteers fill the database in, so any field can be
 * missing. Returns null when the product isn't listed.
 */
export function parseFood(code: string, reply: unknown): Food | null {
  if (!isFields(reply) || !isFields(reply.product)) return null;
  const { product } = reply;
  const facts = isFields(product.nutriments) ? product.nutriments : {};
  const serving = text(product.serving_size);
  const perServing = serving ? readNutrients(facts, 'serving') : null;
  return {
    code,
    name: text(product.product_name),
    brand: text(product.brands).split(',')[0]?.trim() ?? '',
    portion: perServing ? serving : product.serving_quantity_unit === 'ml' ? '100 ml' : '100 g',
    nutrients: perServing ?? readNutrients(facts, '100g'),
  };
}

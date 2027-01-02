import { describe, expect, it } from 'vitest';
import { parseBarcode } from './barcode';
import { parseFood } from './food';

describe('parseBarcode', () => {
  it('accepts the usual lengths, with or without spaces', () => {
    expect(parseBarcode('0 16000 27528 7')).toBe('016000275287');
    expect(parseBarcode('3017620422003')).toBe('3017620422003');
    expect(parseBarcode('96385074')).toBe('96385074');
  });

  it('expands the short US kind, for every way it is shortened', () => {
    expect(parseBarcode('04252614')).toBe('042100005264');
    expect(parseBarcode('01234505')).toBe('012000003455');
    expect(parseBarcode('01234531')).toBe('012300000451');
    expect(parseBarcode('01234543')).toBe('012340000053');
    expect(parseBarcode('01234589')).toBe('012345000089');
  });

  it('rejects misreads and things that are not product codes', () => {
    for (const bad of ['016000275288', '12345', 'https://example.com', '', '000000000000'])
      expect(parseBarcode(bad)).toBeNull();
  });
});

describe('parseFood', () => {
  const facts = {
    'energy-kcal_serving': 140,
    proteins_serving: '5',
    carbohydrates_serving: 29,
    fat_serving: 2.5,
    'energy-kcal_100g': 359,
  };

  it('prefers the serving on the label', () => {
    const product = {
      product_name: ' Oat rings ',
      brands: 'Acme, Acme Foods',
      serving_size: '39g',
      nutriments: facts,
    };
    expect(parseFood('1', { status: 1, product })).toEqual({
      code: '1',
      name: 'Oat rings',
      brand: 'Acme',
      portion: '39g',
      nutrients: { kcal: 140, protein: 5, carbs: 29, fat: 2.5 },
    });
  });

  it('falls back to 100 g, and to kilojoules', () => {
    const food = parseFood('1', { product: { nutriments: { energy_100g: 836.8 } } });
    expect(food).toMatchObject({
      portion: '100 g',
      nutrients: { kcal: 200, protein: null, carbs: null, fat: null },
    });
  });

  it('tells a product without nutrition facts from one that is not listed', () => {
    expect(parseFood('1', { status: 1, product: { brands: 'Acme' } })).toMatchObject({
      brand: 'Acme',
      nutrients: null,
    });
    expect(parseFood('1', { status: 0 })).toBeNull();
    expect(parseFood('1', 'oops')).toBeNull();
  });
});

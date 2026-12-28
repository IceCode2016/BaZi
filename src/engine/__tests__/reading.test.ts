import { describe, expect, test } from '@jest/globals';
import { BirthInput, computeChart, ElementBalance } from '../bazi';
import { ELEMENTS } from '../constants';
import { TEN_GODS } from '../elements';
import { luckyElement } from '../lucky';
import { toPercents } from '../percent';

const input: BirthInput = {
  date: { year: 2005, month: 12, day: 23 },
  time: { hour: 8, minute: 37 },
  timeZone: 'Asia/Shanghai',
  longitude: 120,
  gender: 'male',
  useTrueSolarTime: false,
};

describe('Ten God distribution', () => {
  test('matches a chart worked out by hand', () => {
    // 乙酉 戊子 辛巳 壬辰, Day Master 辛 (yin metal). Total weight 3 stems + 4.5 branches = 7.5.
    const { tenGods } = computeChart(input);
    const expected = {
      friend: 1, // 酉: 辛
      robWealth: 0.1, // 巳: 庚
      eatingGod: 1.5 + 0.1, // 子 (month, ×1.5): 癸; 辰: 癸
      hurtingOfficer: 1, // 壬
      indirectWealth: 1 + 0.3, // 乙; 辰: 乙
      directWealth: 0,
      sevenKillings: 0,
      directOfficer: 0.6, // 巳: 丙
      indirectResource: 0,
      directResource: 1 + 0.3 + 0.6, // 戊; 巳: 戊; 辰: 戊
    };
    for (const g of TEN_GODS) expect(tenGods[g]).toBeCloseTo(expected[g] / 7.5, 10);
  });

  test('sums to 1 without a birth hour', () => {
    const { tenGods } = computeChart({ ...input, time: null });
    expect(Object.values(tenGods).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
  });
});

describe('lucky element', () => {
  const weights = { wood: 0.3, fire: 0.05, earth: 0.25, metal: 0.3, water: 0.1 };
  const pick = (favorable: ElementBalance['favorable']) => luckyElement({ favorable, weights } as ElementBalance);
  test('is the scarcest helpful element', () => expect(pick(['water', 'wood'])).toBe('water'));
  test('is the scarcest element of a balanced chart', () => expect(pick([])).toBe('fire'));
  test('is never an element to go easy on', () => {
    for (let year = 1950; year < 2010; year++) {
      const { elements } = computeChart({ ...input, date: { year, month: (year % 12) + 1, day: 11 } });
      expect(ELEMENTS).toContain(luckyElement(elements));
      expect(elements.unfavorable).not.toContain(luckyElement(elements));
    }
  });
});

test('percentages always add up to 100', () => {
  expect(toPercents([1 / 3, 1 / 3, 1 / 3])).toEqual([34, 33, 33]);
  expect(toPercents([0.125, 0.125, 0.25, 0.5, 0]).reduce((a, b) => a + b)).toBe(100);
});

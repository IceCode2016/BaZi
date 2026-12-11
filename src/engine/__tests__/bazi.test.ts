import { describe, expect, test } from '@jest/globals';
import { Solar } from 'lunar-javascript';
import { BirthInput, computeChart } from '../bazi';
import { NAYIN } from '../constants';
import { tenGod } from '../elements';
import { zonedToUtc } from '../time';

const labels = (c: ReturnType<typeof computeChart>) =>
  [c.year, c.month, c.day, c.hour].map((p) => (p ? p.label : '-')).join(' ');

const base: Omit<BirthInput, 'date' | 'time'> = {
  timeZone: 'Asia/Shanghai',
  longitude: 120,
  gender: 'male',
  useTrueSolarTime: false,
};

describe('four pillars', () => {
  test('matches the lunar-javascript reference chart', () => {
    // Example from the lunar-javascript README.
    const c = computeChart({ ...base, date: { year: 2005, month: 12, day: 23 }, time: { hour: 8, minute: 37 } });
    expect(labels(c)).toBe('乙酉 戊子 辛巳 壬辰');
  });

  test('year and month change at Lichun, not Chinese New Year (2024 Lichun 16:27 Beijing)', () => {
    const before = computeChart({ ...base, date: { year: 2024, month: 2, day: 4 }, time: { hour: 16, minute: 0 } });
    const after = computeChart({ ...base, date: { year: 2024, month: 2, day: 4 }, time: { hour: 17, minute: 0 } });
    expect(before.year.label).toBe('癸卯');
    expect(before.month.label).toBe('乙丑');
    expect(after.year.label).toBe('甲辰');
    expect(after.month.label).toBe('丙寅');
  });

  test('solar terms are compared by instant for births outside China', () => {
    const vancouver = { ...base, timeZone: 'America/Vancouver', longitude: -123.1 };
    // 23:50 PST on Feb 3 = 15:50 Beijing Feb 4, before Lichun.
    const before = computeChart({ ...vancouver, date: { year: 2024, month: 2, day: 3 }, time: { hour: 23, minute: 50 } });
    // 00:40 PST on Feb 4 = 16:40 Beijing, after Lichun.
    const after = computeChart({ ...vancouver, date: { year: 2024, month: 2, day: 4 }, time: { hour: 0, minute: 40 } });
    expect(before.year.label).toBe('癸卯');
    expect(after.year.label).toBe('甲辰');
  });

  test('daylight saving time is applied from the time zone database', () => {
    // July in New York is UTC-4 (EDT).
    expect(zonedToUtc({ year: 2020, month: 7, day: 1, hour: 12, minute: 0 }, 'America/New_York')).toBe(
      Date.UTC(2020, 6, 1, 16, 0),
    );
    // China used DST in 1988: April 10 to September 11, UTC+9.
    expect(zonedToUtc({ year: 1988, month: 7, day: 1, hour: 12, minute: 0 }, 'Asia/Shanghai')).toBe(
      Date.UTC(1988, 6, 1, 3, 0),
    );
  });

  test('true solar time can move the hour pillar', () => {
    // 09:05 clock time in Beijing (116.4°E) is about 08:53 true solar time: 辰 not 巳 hour.
    const input: BirthInput = {
      ...base,
      longitude: 116.4,
      date: { year: 2024, month: 6, day: 1 },
      time: { hour: 9, minute: 5 },
    };
    const clock = computeChart({ ...input, useTrueSolarTime: false });
    const solar = computeChart({ ...input, useTrueSolarTime: true });
    expect(clock.hour!.branch).toBe(5); // 巳
    expect(solar.hour!.branch).toBe(4); // 辰
    expect(solar.solarTime.hour).toBe(8);
    expect(solar.solarTime.minute).toBeGreaterThanOrEqual(50);
    expect(solar.solarTime.minute).toBeLessThanOrEqual(55);
  });

  test('day changes at 23:00 or midnight depending on the setting', () => {
    const t = { ...base, date: { year: 2024, month: 6, day: 1 }, time: { hour: 23, minute: 30 } };
    const early = computeChart({ ...t, dayStartsAt: '23:00' });
    const midnight = computeChart({ ...t, dayStartsAt: '00:00' });
    const nextDay = computeChart({ ...base, date: { year: 2024, month: 6, day: 2 }, time: { hour: 1, minute: 0 } });
    expect(early.day.label).toBe(nextDay.day.label);
    expect(midnight.day.label).not.toBe(nextDay.day.label);
    expect(early.hour!.branch).toBe(0); // 子
    expect(midnight.hour!.branch).toBe(0);
  });

  test('unknown birth hour gives three pillars', () => {
    const c = computeChart({ ...base, date: { year: 1990, month: 5, day: 15 }, time: null });
    expect(c.hour).toBeNull();
    expect(c.elements.counts.wood + c.elements.counts.fire + c.elements.counts.earth + c.elements.counts.metal + c.elements.counts.water).toBe(6);
  });
});

describe('derived data agrees with lunar-javascript', () => {
  const samples = [
    [1949, 10, 1, 15, 0],
    [1976, 3, 18, 3, 20],
    [1988, 8, 8, 8, 8],
    [2000, 1, 1, 0, 30],
    [2012, 12, 21, 21, 12],
  ];
  test.each(samples)('%i-%i-%i %i:%i', (y, m, d, h, mi) => {
    const c = computeChart({ ...base, date: { year: y, month: m, day: d }, time: { hour: h, minute: mi } });
    const ref = Solar.fromYmdHms(y, m, d, h, mi, 0).getLunar().getEightChar();
    ref.setSect(1);
    expect(labels(c)).toBe([ref.getYear(), ref.getMonth(), ref.getDay(), ref.getTime()].join(' '));
    const naYinKeys = [ref.getYearNaYin(), ref.getMonthNaYin(), ref.getDayNaYin(), ref.getTimeNaYin()];
    // Every pillar's NaYin key should map to the same row as the library's Chinese name.
    const zh = ['海中金','炉中火','大林木','路旁土','剑锋金','山头火','涧下水','城头土','白蜡金','杨柳木','泉中水','屋上土','霹雳火','松柏木','长流水','沙中金','山下火','平地木','壁上土','金箔金','覆灯火','天河水','大驿土','钗钏金','桑柘木','大溪水','沙中土','天上火','石榴木','大海水'];
    [c.year, c.month, c.day, c.hour!].forEach((p, i) => expect(zh[NAYIN.indexOf(p.naYin)]).toBe(naYinKeys[i]));
    const tenGodZh: Record<string, string> = {
      friend: '比肩', robWealth: '劫财', eatingGod: '食神', hurtingOfficer: '伤官', indirectWealth: '偏财',
      directWealth: '正财', sevenKillings: '七杀', directOfficer: '正官', indirectResource: '偏印', directResource: '正印',
    };
    expect(tenGodZh[c.year.stemTenGod!]).toBe(ref.getYearShiShenGan());
    expect(tenGodZh[c.hour!.stemTenGod!]).toBe(ref.getTimeShiShenGan());
    expect(c.month.hiddenStems.map((h) => tenGodZh[h.tenGod!])).toEqual(ref.getMonthShiShenZhi());
  });
});

describe('luck pillars', () => {
  test('direction follows year stem polarity and gender', () => {
    // 1984 is 甲子, a yang year: forward for men, backward for women.
    const t = { ...base, date: { year: 1984, month: 6, day: 1 }, time: { hour: 12, minute: 0 } };
    const man = computeChart({ ...t, gender: 'male' });
    const woman = computeChart({ ...t, gender: 'female' });
    expect(man.luck.forward).toBe(true);
    expect(woman.luck.forward).toBe(false);
    expect(man.luck.pillars).toHaveLength(8);
    // Forward luck pillars step +1 through the cycle from the month pillar.
    expect(man.luck.pillars[0].pillar.cycleIndex).toBe((man.month.cycleIndex + 1) % 60);
    expect(woman.luck.pillars[0].pillar.cycleIndex).toBe((woman.month.cycleIndex + 59) % 60);
    expect(man.luck.pillars[1].startYear - man.luck.pillars[0].startYear).toBe(10);
  });
});

describe('five elements', () => {
  test('weights sum to 1 and strength is classified', () => {
    const c = computeChart({ ...base, date: { year: 2005, month: 12, day: 23 }, time: { hour: 8, minute: 37 } });
    const sum = Object.values(c.elements.weights).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1, 10);
    expect(['strong', 'balanced', 'weak']).toContain(c.elements.strength);
    expect(c.dayMaster.element).toBe('metal'); // 辛
  });

  test('ten gods', () => {
    expect(tenGod(0, 0)).toBe('friend'); // 甲 vs 甲
    expect(tenGod(0, 3)).toBe('hurtingOfficer'); // 甲 vs 丁
    expect(tenGod(0, 6)).toBe('sevenKillings'); // 甲 vs 庚
    expect(tenGod(0, 9)).toBe('directResource'); // 甲 vs 癸
    expect(tenGod(0, 5)).toBe('directWealth'); // 甲 vs 己
  });
});

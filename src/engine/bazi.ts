import { Solar } from 'lunar-javascript';
import { BRANCHES, BRANCH_ELEMENT, Element, ELEMENTS, HIDDEN_STEMS, NAYIN, NaYin, STEMS, STEM_ELEMENT, isYang } from './constants';
import { controls, generates, TEN_GODS, TenGod, tenGod } from './elements';
import { WallTime, trueSolarOffsetMinutes, tzOffsetMinutes, utcToWall, zonedToUtc } from './time';

export type Gender = 'male' | 'female';

export interface BirthInput {
  /** Clock time on the birth certificate. Seconds are ignored. */
  date: { year: number; month: number; day: number };
  /** Null when the birth hour is unknown; the chart then has three pillars. */
  time: { hour: number; minute: number } | null;
  /** IANA time zone of the birthplace, e.g. "Asia/Shanghai". */
  timeZone: string;
  /** Birthplace longitude in degrees, east positive. Needed for true solar time. */
  longitude: number;
  gender: Gender;
  /** Use apparent solar time at the birthplace for the day and hour pillars. Default true. */
  useTrueSolarTime?: boolean;
  /** When the day pillar changes: at 23:00 (子时 starts the next day) or at midnight. Default '23:00'. */
  dayStartsAt?: '23:00' | '00:00';
}

export interface Pillar {
  stem: number;
  branch: number;
  /** Index 0..59 in the sexagenary (六十甲子) cycle. */
  cycleIndex: number;
  stemElement: Element;
  branchElement: Element;
  hiddenStems: { stem: number; element: Element; tenGod: TenGod | null }[];
  /** Ten God of the stem; null for the Day Master itself. */
  stemTenGod: TenGod | null;
  naYin: NaYin;
  /** Readable label such as "甲子". */
  label: string;
}

export interface LuckPillar {
  pillar: Pillar;
  startYear: number;
  endYear: number;
  /** Age in whole years (Western count) at the start of this period. */
  startAge: number;
}

export interface BaziChart {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar | null;
  dayMaster: { stem: number; element: Element; yang: boolean };
  /** The time actually used for the day and hour pillars. */
  solarTime: WallTime;
  /** UTC instant of birth. */
  birthUtc: number;
  elements: ElementBalance;
  /** Share of each Ten God as fractions summing to 1, weighted like the elements. The Day Master itself is left out. */
  tenGods: Record<TenGod, number>;
  luck: {
    forward: boolean;
    /** When the first luck pillar begins. */
    start: WallTime;
    pillars: LuckPillar[];
  };
}

export interface ElementBalance {
  /** Count of visible stems and main branch elements (max 8). */
  counts: Record<Element, number>;
  /** Weighted score including hidden stems, as fractions summing to 1. */
  weights: Record<Element, number>;
  /** Share held by the Day Master's own and supporting elements. */
  support: number;
  strength: 'strong' | 'balanced' | 'weak';
  /** Elements that tend to balance this chart, under a simplified strong/weak rule. */
  favorable: Element[];
  unfavorable: Element[];
}

/** Solar terms in lunar-javascript are computed in China Standard Time (UTC+8). */
const CST_OFFSET = 8 * 60;

const cycleIndexOf = (stem: number, branch: number) => (((6 * stem - 5 * branch) % 60) + 60) % 60;

/** Hidden stem weights by number of hidden stems: main, middle, residual. */
const HIDDEN_WEIGHTS: Record<number, number[]> = { 1: [1], 2: [0.7, 0.3], 3: [0.6, 0.3, 0.1] };
/** The month branch (月令) carries extra seasonal weight. */
const MONTH_BRANCH_FACTOR = 1.5;

function makePillar(ganZhi: string, dayMaster: number | null): Pillar {
  const stem = STEMS.indexOf(ganZhi[0] as (typeof STEMS)[number]);
  const branch = BRANCHES.indexOf(ganZhi[1] as (typeof BRANCHES)[number]);
  if (stem < 0 || branch < 0) throw new Error(`Unexpected GanZhi "${ganZhi}"`);
  const cycleIndex = cycleIndexOf(stem, branch);
  return {
    stem,
    branch,
    cycleIndex,
    stemElement: STEM_ELEMENT[stem],
    branchElement: BRANCH_ELEMENT[branch],
    hiddenStems: HIDDEN_STEMS[branch].map((s) => ({
      stem: s,
      element: STEM_ELEMENT[s],
      tenGod: dayMaster === null ? null : tenGod(dayMaster, s),
    })),
    stemTenGod: dayMaster === null ? null : tenGod(dayMaster, stem),
    naYin: NAYIN[Math.floor(cycleIndex / 2)],
    label: ganZhi,
  };
}

const solarFrom = (t: WallTime) => Solar.fromYmdHms(t.year, t.month, t.day, t.hour, t.minute, t.second ?? 0);

function solarToWall(s: any): WallTime {
  return { year: s.getYear(), month: s.getMonth(), day: s.getDay(), hour: s.getHour(), minute: s.getMinute(), second: s.getSecond() };
}

export function computeChart(input: BirthInput): BaziChart {
  const useTrueSolar = input.useTrueSolarTime ?? true;
  const sect = (input.dayStartsAt ?? '23:00') === '23:00' ? 1 : 2;
  const hourKnown = input.time !== null;
  // Unknown hour: use local noon so the day pillar is unambiguous.
  const clock = input.time ?? { hour: 12, minute: 0 };
  const birthUtc = zonedToUtc({ ...input.date, ...clock }, input.timeZone);

  // Year and month pillars depend on the instant relative to the solar terms,
  // so they are computed in the frame the solar-term tables use.
  const cstEight = solarFrom(utcToWall(birthUtc, CST_OFFSET)).getLunar().getEightChar();
  cstEight.setSect(sect);

  // Day and hour pillars follow the sun at the birthplace.
  const localOffset = useTrueSolar
    ? trueSolarOffsetMinutes(birthUtc, input.longitude)
    : tzOffsetMinutes(input.timeZone, birthUtc);
  const solarTime = hourKnown ? utcToWall(birthUtc, localOffset) : { ...input.date, hour: 12, minute: 0, second: 0 };
  const localEight = solarFrom(solarTime).getLunar().getEightChar();
  localEight.setSect(sect);

  const dayGanZhi: string = localEight.getDay();
  const dm = STEMS.indexOf(dayGanZhi[0] as (typeof STEMS)[number]);

  const year = makePillar(cstEight.getYear(), dm);
  const month = makePillar(cstEight.getMonth(), dm);
  const day = makePillar(dayGanZhi, dm);
  day.stemTenGod = null;
  const hour = hourKnown ? makePillar(localEight.getTime(), dm) : null;

  const yun = cstEight.getYun(input.gender === 'male' ? 1 : 0, 2);
  const birthYear = input.date.year;
  const luckPillars: LuckPillar[] = yun
    .getDaYun(9)
    .filter((d: any) => d.getGanZhi())
    .map((d: any) => ({
      pillar: makePillar(d.getGanZhi(), dm),
      startYear: d.getStartYear(),
      endYear: d.getEndYear(),
      startAge: d.getStartYear() - birthYear,
    }));

  const pillars = [year, month, day, hour].filter((p): p is Pillar => p !== null);
  return {
    year,
    month,
    day,
    hour,
    dayMaster: { stem: dm, element: STEM_ELEMENT[dm], yang: isYang(dm) },
    solarTime,
    birthUtc,
    elements: balance(pillars, month, dm),
    tenGods: tenGodShares(pillars, month),
    luck: { forward: yun.isForward(), start: solarToWall(yun.getStartSolar()), pillars: luckPillars },
  };
}

/** Weight of each hidden stem in a pillar, with the month branch counted more heavily. */
const hiddenWeights = (p: Pillar, month: Pillar) =>
  HIDDEN_WEIGHTS[p.hiddenStems.length].map((w) => w * (p === month ? MONTH_BRANCH_FACTOR : 1));

function tenGodShares(pillars: Pillar[], month: Pillar): Record<TenGod, number> {
  const raw = Object.fromEntries(TEN_GODS.map((g) => [g, 0])) as Record<TenGod, number>;
  for (const p of pillars) {
    if (p.stemTenGod) raw[p.stemTenGod] += 1;
    const w = hiddenWeights(p, month);
    p.hiddenStems.forEach((h, i) => (raw[h.tenGod!] += w[i]));
  }
  const total = TEN_GODS.reduce((sum, g) => sum + raw[g], 0);
  for (const g of TEN_GODS) raw[g] /= total;
  return raw;
}

const zero = (): Record<Element, number> => ({ wood: 0, fire: 0, earth: 0, metal: 0, water: 0 });

export function balance(pillars: Pillar[], month: Pillar, dm: number): ElementBalance {
  const counts = zero();
  const raw = zero();
  for (const p of pillars) {
    counts[p.stemElement] += 1;
    counts[p.branchElement] += 1;
    raw[p.stemElement] += 1;
    const w = hiddenWeights(p, month);
    p.hiddenStems.forEach((h, i) => (raw[h.element] += w[i]));
  }
  const total = ELEMENTS.reduce((sum, e) => sum + raw[e], 0);
  const weights = zero();
  for (const e of ELEMENTS) weights[e] = raw[e] / total;

  const me = STEM_ELEMENT[dm];
  const resource = ELEMENTS.find((e) => generates(e) === me)!;
  const output = generates(me);
  const wealth = controls(me);
  const officer = ELEMENTS.find((e) => controls(e) === me)!;
  const support = weights[me] + weights[resource];
  const strength = support > 0.55 ? 'strong' : support < 0.45 ? 'weak' : 'balanced';
  const favorable = strength === 'weak' ? [resource, me] : strength === 'strong' ? [output, wealth, officer] : [];
  const unfavorable = strength === 'weak' ? [officer, wealth] : strength === 'strong' ? [resource, me] : [];
  return { counts, weights, support, strength, favorable, unfavorable };
}

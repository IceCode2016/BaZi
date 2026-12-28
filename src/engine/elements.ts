import { Element, ELEMENTS, STEM_ELEMENT, isYang } from './constants';

/** The element that `e` generates (生). */
export const generates = (e: Element): Element => ELEMENTS[(ELEMENTS.indexOf(e) + 1) % 5];
/** The element that `e` controls (克). */
export const controls = (e: Element): Element => ELEMENTS[(ELEMENTS.indexOf(e) + 2) % 5];

export type TenGod =
  | 'friend' // 比肩
  | 'robWealth' // 劫财
  | 'eatingGod' // 食神
  | 'hurtingOfficer' // 伤官
  | 'indirectWealth' // 偏财
  | 'directWealth' // 正财
  | 'sevenKillings' // 七杀
  | 'directOfficer' // 正官
  | 'indirectResource' // 偏印
  | 'directResource'; // 正印

/** All Ten Gods, in the traditional order: peers, output, wealth, officer, resource. */
export const TEN_GODS: TenGod[] = [
  'friend', 'robWealth', 'eatingGod', 'hurtingOfficer', 'indirectWealth',
  'directWealth', 'sevenKillings', 'directOfficer', 'indirectResource', 'directResource',
];

/** Ten God 十神 of `stem` relative to the Day Master stem. */
export function tenGod(dayMaster: number, stem: number): TenGod {
  const me = STEM_ELEMENT[dayMaster];
  const other = STEM_ELEMENT[stem];
  const same = isYang(dayMaster) === isYang(stem);
  if (other === me) return same ? 'friend' : 'robWealth';
  if (other === generates(me)) return same ? 'eatingGod' : 'hurtingOfficer';
  if (other === controls(me)) return same ? 'indirectWealth' : 'directWealth';
  if (me === controls(other)) return same ? 'sevenKillings' : 'directOfficer';
  return same ? 'indirectResource' : 'directResource';
}

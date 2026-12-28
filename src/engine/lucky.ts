import type { ElementBalance } from './bazi';
import { Element, ELEMENTS } from './constants';

/**
 * The element behind the lucky color and direction: the scarcest of the
 * elements that help this chart, or the scarcest overall when it is balanced.
 */
export function luckyElement({ favorable, weights }: ElementBalance): Element {
  const candidates = favorable.length ? favorable : ELEMENTS;
  return candidates.reduce((best, e) => (weights[e] < weights[best] ? e : best));
}

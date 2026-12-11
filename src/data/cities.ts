import raw from './cities.json';

export interface City {
  name: string;
  province: string;
  country: string;
  latitude: number;
  longitude: number;
  timeZone: string;
}

type Row = [string, string, string, number, number, string, number];
const rows = raw as Row[];

const toCity = (r: Row): City => ({
  name: r[0],
  province: r[1],
  country: r[2],
  latitude: r[3],
  longitude: r[4],
  timeZone: r[5],
});

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[\s'’-]/g, '');

const index = rows.map((r) => fold(r[0]));

/** Cities whose name starts with the query (accents and spaces ignored), largest first. */
export function searchCities(query: string, limit = 20): City[] {
  const q = fold(query);
  if (!q) return [];
  const out: City[] = [];
  for (let i = 0; i < rows.length && out.length < limit; i++) {
    if (index[i].startsWith(q)) out.push(toCity(rows[i]));
  }
  return out;
}

export const cityLabel = (c: City) => [c.name, c.province, c.country].filter(Boolean).join(', ');

/**
 * Time helpers. Everything here works on plain wall-clock fields so it runs
 * the same on Hermes (iOS/Android) and Node.
 */
export interface WallTime {
  year: number;
  month: number; // 1-12
  day: number;
  hour: number; // 0-23
  minute: number;
  second?: number;
}

const MS_MIN = 60_000;

/** Offset of `timeZone` from UTC, in minutes, at the given UTC instant. Uses the IANA database via Intl, so DST and historical changes are included. */
export function tzOffsetMinutes(timeZone: string, utcMs: number): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts: Record<string, number> = {};
  for (const p of dtf.formatToParts(new Date(utcMs))) {
    if (p.type !== 'literal') parts[p.type] = Number(p.value);
  }
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour % 24, parts.minute, parts.second);
  return Math.round((asUtc - Math.floor(utcMs / 1000) * 1000) / MS_MIN);
}

const wallToMs = (t: WallTime) => Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute, t.second ?? 0);

/** Convert a civil (clock) time in an IANA zone to a UTC timestamp. */
export function zonedToUtc(t: WallTime, timeZone: string): number {
  const guess = wallToMs(t);
  let utc = guess - tzOffsetMinutes(timeZone, guess) * MS_MIN;
  // Second pass settles times near a DST change.
  utc = guess - tzOffsetMinutes(timeZone, utc) * MS_MIN;
  return utc;
}

/** Wall-clock fields of a UTC instant shifted by a fixed number of minutes. */
export function utcToWall(utcMs: number, offsetMinutes: number): WallTime {
  const d = new Date(utcMs + offsetMinutes * MS_MIN);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
  };
}

/** Equation of time in minutes (apparent minus mean solar time). Accurate to about half a minute. */
export function equationOfTimeMinutes(utcMs: number): number {
  const d = new Date(utcMs);
  const startOfYear = Date.UTC(d.getUTCFullYear(), 0, 1);
  const n = Math.floor((utcMs - startOfYear) / 86_400_000) + 1;
  const b = (2 * Math.PI * (n - 81)) / 364;
  return 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
}

/**
 * Offset, in minutes from UTC, of apparent (true) solar time at a longitude.
 * Mean solar time is 4 minutes per degree east of Greenwich; the equation of
 * time then corrects for Earth's orbit.
 */
export function trueSolarOffsetMinutes(utcMs: number, longitude: number): number {
  return longitude * 4 + equationOfTimeMinutes(utcMs);
}

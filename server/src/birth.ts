/** Birth info in the same shape as `Birth` in the app (src/account/api.ts). */
export interface Birth {
  city: { name: string; province: string; country: string; latitude: number; longitude: number; timeZone: string };
  input: {
    date: { year: number; month: number; day: number };
    time: { hour: number; minute: number } | null;
    timeZone: string;
    longitude: number;
    gender: 'male' | 'female';
    useTrueSolarTime: boolean;
    dayStartsAt: '23:00' | '00:00';
  };
}

const int = (minimum: number, maximum: number) => ({ type: 'integer', minimum, maximum });
const text = { type: 'string', maxLength: 100 };
const longitude = { type: 'number', minimum: -180, maximum: 180 };
const object = (properties: Record<string, object>) => ({
  type: 'object',
  required: Object.keys(properties),
  additionalProperties: false,
  properties,
});

export const birthSchema = object({
  city: object({
    name: text,
    province: text,
    country: text,
    latitude: { type: 'number', minimum: -90, maximum: 90 },
    longitude,
    timeZone: text,
  }),
  input: object({
    date: object({ year: int(1900, 2100), month: int(1, 12), day: int(1, 31) }),
    time: { ...object({ hour: int(0, 23), minute: int(0, 59) }), nullable: true },
    timeZone: text,
    longitude,
    gender: { enum: ['male', 'female'] },
    useTrueSolarTime: { type: 'boolean' },
    dayStartsAt: { enum: ['23:00', '00:00'] },
  }),
});

/** Checks the schema can't express: a real calendar date, and time zones that exist. */
export function birthProblem({ city, input }: Birth): string | null {
  const { year, month, day } = input.date;
  if (new Date(Date.UTC(year, month - 1, day)).getUTCDate() !== day) return 'date';
  try {
    for (const timeZone of [city.timeZone, input.timeZone]) new Intl.DateTimeFormat('en-US', { timeZone });
  } catch {
    return 'timeZone';
  }
  return null;
}

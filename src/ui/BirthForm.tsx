import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { ReactNode, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { City, cityLabel, searchCities } from '../data/cities';
import type { Birth } from '../account/api';
import { errorText } from '../account/errorText';
import type { BirthInput, Gender } from '../engine/bazi';
import { Button, Section, styles } from './components';
import { colors, spacing } from './theme';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Date and time pickers work in UTC so the wall-clock values the person picks
 * are kept exactly, whatever time zone the phone is in.
 */
function WallClockPicker({ mode, value, onChange }: { mode: 'date' | 'time'; value: Date; onChange: (d: Date) => void }) {
  const text =
    mode === 'date'
      ? `${value.getUTCFullYear()}-${pad(value.getUTCMonth() + 1)}-${pad(value.getUTCDate())}`
      : `${pad(value.getUTCHours())}:${pad(value.getUTCMinutes())}`;
  if (Platform.OS === 'ios') {
    return (
      <DateTimePicker
        mode={mode}
        display="compact"
        value={value}
        timeZoneName="UTC"
        minimumDate={new Date(Date.UTC(1900, 0, 1))}
        maximumDate={new Date(Date.UTC(2100, 11, 31))}
        onValueChange={(_, d) => onChange(d)}
        style={{ alignSelf: 'flex-start' }}
      />
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        DateTimePickerAndroid.open({
          mode,
          value,
          is24Hour: true,
          timeZoneName: 'UTC',
          minimumDate: new Date(Date.UTC(1900, 0, 1)),
          maximumDate: new Date(Date.UTC(2100, 11, 31)),
          onValueChange: (_, d) => onChange(d),
        })
      }
      style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(3), alignSelf: 'flex-start' }}
    >
      <Text style={styles.body}>{text}</Text>
    </Pressable>
  );
}

function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', borderWidth: 1, borderColor: colors.accent, borderRadius: 8, overflow: 'hidden' }}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={{ flex: 1, paddingVertical: spacing(2), alignItems: 'center', backgroundColor: selected ? colors.accent : 'transparent' }}
          >
            <Text style={{ color: selected ? colors.accentText : colors.accent, fontWeight: '600' }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const Field = ({ label, help, children }: { label: string; help?: string; children: React.ReactNode }) => (
  <View style={{ marginBottom: spacing(4) }}>
    <Text style={styles.label}>{label}</Text>
    {children}
    {help ? <Text style={[styles.small, { marginTop: spacing(1) }]}>{help}</Text> : null}
  </View>
);

/** Birth info entry, used for the account holder and for charts saved on the phone. */
export function BirthForm({
  title,
  intro,
  initial,
  submitLabel,
  onSubmit,
  children,
}: {
  title: string;
  intro?: string;
  initial?: Birth | null;
  submitLabel: string;
  /** Errors thrown here are shown above the button. */
  onSubmit: (birth: Birth) => Promise<void>;
  /** Extra fields shown first. */
  children?: ReactNode;
}) {
  const start = initial?.input;
  const { t } = useTranslation();
  const [gender, setGender] = useState<Gender>(start?.gender ?? 'female');
  const [date, setDate] = useState(
    start ? new Date(Date.UTC(start.date.year, start.date.month - 1, start.date.day)) : new Date(Date.UTC(1990, 0, 1)),
  );
  const [time, setTime] = useState(new Date(Date.UTC(1970, 0, 1, start?.time?.hour ?? 12, start?.time?.minute ?? 0)));
  const [timeKnown, setTimeKnown] = useState(start?.time !== null);
  const [query, setQuery] = useState('');
  const [city, setCity] = useState<City | null>(initial?.city ?? null);
  const [trueSolar, setTrueSolar] = useState(start?.useTrueSolarTime ?? true);
  const [dayStart, setDayStart] = useState<'23:00' | '00:00'>(start?.dayStartsAt ?? '23:00');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const results = useMemo(() => (city ? [] : searchCities(query, 8)), [query, city]);

  const submit = async () => {
    if (!city) {
      setError(t('form.missing'));
      return;
    }
    const input: BirthInput = {
      date: { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() },
      time: timeKnown ? { hour: time.getUTCHours(), minute: time.getUTCMinutes() } : null,
      timeZone: city.timeZone,
      longitude: city.longitude,
      gender,
      useTrueSolarTime: trueSolar,
      dayStartsAt: dayStart,
    };
    setError('');
    setBusy(true);
    try {
      await onSubmit({ city, input });
    } catch (e) {
      setError(errorText(t, e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Section title={title} intro={intro}>
        {children}
        <Field label={t('form.gender')} help={t('form.genderHelp')}>
          <Segmented
            value={gender}
            onChange={setGender}
            options={[
              { value: 'female', label: t('form.female') },
              { value: 'male', label: t('form.male') },
            ]}
          />
        </Field>
        <Field label={t('form.birthDate')}>
          <WallClockPicker mode="date" value={date} onChange={setDate} />
        </Field>
        <Field label={t('form.birthTime')}>
          {timeKnown ? <WallClockPicker mode="time" value={time} onChange={setTime} /> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing(2) }}>
            <Switch value={!timeKnown} onValueChange={(v) => setTimeKnown(!v)} />
            <Text style={[styles.body, { marginLeft: spacing(2), flex: 1 }]}>{t('form.unknownTime')}</Text>
          </View>
        </Field>
        <Field label={t('form.birthplace')}>
          {city ? (
            <Pressable onPress={() => setCity(null)} style={[styles.input, { justifyContent: 'center' }]}>
              <Text style={styles.body}>{cityLabel(city)}</Text>
              <Text style={styles.small}>
                {city.timeZone} · {city.longitude.toFixed(2)}°
              </Text>
            </Pressable>
          ) : (
            <>
              <TextInput
                value={query}
                onChangeText={(q) => {
                  setQuery(q);
                  setError('');
                }}
                placeholder={t('form.searchCity')}
                placeholderTextColor={colors.muted}
                autoCorrect={false}
                style={styles.input}
              />
              {results.map((c) => (
                <Pressable
                  key={`${c.name}|${c.province}|${c.country}`}
                  onPress={() => {
                    setCity(c);
                    setQuery('');
                  }}
                  style={{ paddingVertical: spacing(2), borderBottomWidth: 1, borderBottomColor: colors.border }}
                >
                  <Text style={styles.body}>{cityLabel(c)}</Text>
                </Pressable>
              ))}
              {query.length > 1 && results.length === 0 ? <Text style={styles.small}>{t('form.noCity')}</Text> : null}
            </>
          )}
        </Field>
      </Section>
      <Section title={t('app.settings')}>
        <Field label={t('form.trueSolar')} help={t('form.trueSolarHelp')}>
          <Switch value={trueSolar} onValueChange={setTrueSolar} />
        </Field>
        <Field label={t('form.dayStart')} help={t('form.dayStartHelp')}>
          <Segmented
            value={dayStart}
            onChange={setDayStart}
            options={[
              { value: '23:00', label: t('form.dayStart23') },
              { value: '00:00', label: t('form.dayStart00') },
            ]}
          />
        </Field>
      </Section>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button label={submitLabel} onPress={submit} disabled={busy} />
    </ScrollView>
  );
}

import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ANIMALS, STEMS } from '../../engine/constants';
import { computeChart } from '../../engine/bazi';
import { useProfile } from '../../storage/profiles';
import { ElementBars, ElementChips, PillarColumn, Section, styles } from '../../ui/components';
import { colors, elementColors, spacing } from '../../ui/theme';

const pad = (n: number) => String(n).padStart(2, '0');

export default function ChartScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const profile = useProfile(id);
  const chart = useMemo(() => (profile ? computeChart(profile.input) : null), [profile]);

  if (!profile || !chart) return <View style={styles.screen} />;

  const dm = chart.dayMaster;
  const s = chart.solarTime;
  const thisYear = new Date().getFullYear();
  const stemImages = t('stemImage', { returnObjects: true }) as string[];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: profile.name }} />

      <Section title={t('chart.whatIsThis')} intro={t('chart.pillarsIntro')}>
        <View style={{ flexDirection: 'row' }}>
          <PillarColumn title={t('chart.pillars.hour')} pillar={chart.hour} />
          <PillarColumn title={t('chart.pillars.day')} pillar={chart.day} isDay />
          <PillarColumn title={t('chart.pillars.month')} pillar={chart.month} />
          <PillarColumn title={t('chart.pillars.year')} pillar={chart.year} />
        </View>
        <Text style={[styles.small, { marginTop: spacing(3) }]}>
          {t('chart.timeUsed', { time: `${s.year}-${pad(s.month)}-${pad(s.day)} ${chart.hour ? `${pad(s.hour)}:${pad(s.minute)}` : ''}` })} ·{' '}
          {t(`animal.${ANIMALS[chart.year.branch]}`)}
        </Text>
        <View style={{ marginTop: spacing(2) }}>
          {(['year', 'month', 'day', 'hour'] as const).map((k) => (
            <Text key={k} style={styles.small}>
              {t(`chart.pillars.${k}`)}: {t(`chart.pillarMeaning.${k}`)}
            </Text>
          ))}
        </View>
      </Section>

      <Section title={t('chart.dayMaster')} intro={t('chart.dayMasterIntro')}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontSize: 56, color: elementColors[dm.element], marginRight: spacing(4) }}>{STEMS[dm.stem]}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.sectionTitle, { color: elementColors[dm.element] }]}>
              {t(dm.yang ? 'yang' : 'yin')} {t(`element.${dm.element}`)}
            </Text>
            <Text style={styles.body}>{stemImages[dm.stem]}</Text>
            <Text style={[styles.small, { marginTop: spacing(1) }]}>{t(`elementTrait.${dm.element}`)}</Text>
          </View>
        </View>
      </Section>

      <Section title={t('chart.elements')} intro={t('chart.elementsIntro')}>
        <ElementBars balance={chart.elements} />
        <Text style={[styles.body, { marginTop: spacing(3), fontWeight: '600' }]}>{t(`chart.strength.${chart.elements.strength}`)}</Text>
        <Text style={styles.body}>{t(`chart.strengthHelp.${chart.elements.strength}`)}</Text>
        <ElementChips label={t('chart.favorable')} elements={chart.elements.favorable} />
        <ElementChips label={t('chart.unfavorable')} elements={chart.elements.unfavorable} />
        <Text style={[styles.small, { marginTop: spacing(3) }]}>{t('chart.cycle')}</Text>
        <Text style={[styles.small, { marginTop: spacing(1) }]}>{t('chart.simplified')}</Text>
      </Section>

      <Section
        title={t('chart.luck')}
        intro={t('chart.luckIntro', { date: `${chart.luck.start.year}-${pad(chart.luck.start.month)}` })}
      >
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {chart.luck.pillars.map((l) => {
            const current = l.startYear <= thisYear && thisYear <= l.endYear;
            return (
              <View
                key={l.startYear}
                style={{
                  alignItems: 'center',
                  padding: spacing(2),
                  marginRight: spacing(2),
                  borderRadius: 8,
                  borderWidth: current ? 2 : 1,
                  borderColor: current ? colors.accent : colors.border,
                  minWidth: 64,
                }}
              >
                {current ? <Text style={{ color: colors.accent, fontSize: 11, fontWeight: '700' }}>{t('chart.now')}</Text> : null}
                <Text style={{ fontSize: 24, color: elementColors[l.pillar.stemElement] }}>{STEMS[l.pillar.stem]}</Text>
                <Text style={{ fontSize: 24, color: elementColors[l.pillar.branchElement] }}>{l.pillar.label[1]}</Text>
                <Text style={styles.small}>{t(`tenGod.${l.pillar.stemTenGod}`)}</Text>
                <Text style={styles.small}>{t('chart.age', { age: l.startAge })}</Text>
                <Text style={styles.small}>{l.startYear}</Text>
              </View>
            );
          })}
        </ScrollView>
      </Section>

      <Section title={t('chart.tenGods')}>
        {Array.from(
          new Set(
            [chart.year, chart.month, chart.hour]
              .filter((p) => p !== null)
              .map((p) => p!.stemTenGod!),
          ),
        ).map((g) => (
          <Text key={g} style={[styles.body, { marginBottom: spacing(1) }]}>
            <Text style={{ fontWeight: '600' }}>{t(`tenGod.${g}`)}</Text>: {t(`tenGodMeaning.${g}`)}
          </Text>
        ))}
      </Section>

      <Text style={[styles.small, { textAlign: 'center' }]}>{t('app.disclaimer')}</Text>
    </ScrollView>
  );
}

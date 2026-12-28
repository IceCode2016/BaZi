import { ReactNode, useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BirthInput, computeChart, ElementBalance } from '../engine/bazi';
import { ANIMALS, STEMS } from '../engine/constants';
import { luckyElement } from '../engine/lucky';
import { ElementBars, ElementChips, PillarColumn, Section, styles, TenGodBars } from './components';
import { colors, elementColors, luckySwatches, spacing } from './theme';

const pad = (n: number) => String(n).padStart(2, '0');

function LuckySection({ elements }: { elements: ElementBalance }) {
  const { t } = useTranslation();
  const lucky = luckyElement(elements);
  return (
    <Section title={t('lucky.title')}>
      <View style={{ flexDirection: 'row', marginBottom: spacing(3) }}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>{t('lucky.color')}</Text>
          <View style={{ flexDirection: 'row', marginBottom: spacing(1) }}>
            {luckySwatches[lucky].map((c) => (
              <View
                key={c}
                style={{ width: 32, height: 32, borderRadius: 16, marginRight: spacing(1), backgroundColor: c, borderWidth: 1, borderColor: colors.border }}
              />
            ))}
          </View>
          <Text style={styles.body}>{t(`lucky.colors.${lucky}`)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>{t('lucky.direction')}</Text>
          <Text style={styles.body}>{t(`lucky.directions.${lucky}`)}</Text>
        </View>
      </View>
      <Text style={styles.body}>
        {t('lucky.element', { element: t(`element.${lucky}`) })}
        {t('sentenceEnd')}
        {t(elements.favorable.length ? 'lucky.whyHelpful' : 'lucky.whyScarce')}
      </Text>
      <Text style={[styles.small, { marginTop: spacing(2) }]}>{t('lucky.note')}</Text>
    </Section>
  );
}

/** The full reading for one person's birth info. */
export function ChartView({ input, footer }: { input: BirthInput; footer?: ReactNode }) {
  const { t } = useTranslation();
  const chart = useMemo(() => computeChart(input), [input]);
  const dm = chart.dayMaster;
  const s = chart.solarTime;
  const thisYear = new Date().getFullYear();
  const stemImages = t('stemImage', { returnObjects: true }) as string[];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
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

      <LuckySection elements={chart.elements} />

      <Section title={t('chart.tenGods')} intro={t('chart.tenGodsIntro')}>
        <TenGodBars shares={chart.tenGods} dayMaster={dm.element} />
      </Section>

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

      {footer}
      <Text style={[styles.small, { textAlign: 'center' }]}>{t('app.disclaimer')}</Text>
    </ScrollView>
  );
}

import { ReactNode, useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BirthInput, computeChart, ElementBalance } from '../engine/bazi';
import { luckyElement } from '../engine/lucky';
import { ElementBars, ElementChips, Section, styles, TenGodBars } from './components';
import { colors, luckySwatches, spacing } from './theme';

function LuckySection({ elements }: { elements: ElementBalance }) {
  const { t } = useTranslation();
  const lucky = luckyElement(elements);
  return (
    <Section title={t('lucky.title')}>
      <ElementChips label={t('lucky.element')} elements={[lucky]} />
      <View style={{ flexDirection: 'row', marginTop: spacing(3) }}>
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
    </Section>
  );
}

/** The full reading for one person's birth info. */
export function ChartView({ input, footer }: { input: BirthInput; footer?: ReactNode }) {
  const { t } = useTranslation();
  const chart = useMemo(() => computeChart(input), [input]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Section title={t('chart.elements')}>
        <ElementBars balance={chart.elements} />
        <Text style={[styles.body, { marginTop: spacing(3), fontWeight: '600' }]}>{t(`chart.strength.${chart.elements.strength}`)}</Text>
        <ElementChips label={t('chart.favorable')} elements={chart.elements.favorable} />
        <ElementChips label={t('chart.unfavorable')} elements={chart.elements.unfavorable} />
      </Section>

      <LuckySection elements={chart.elements} />

      <Section title={t('chart.tenGods')}>
        <TenGodBars shares={chart.tenGods} dayMaster={chart.dayMaster.element} />
      </Section>

      {footer}
      <Text style={[styles.small, { textAlign: 'center' }]}>{t('app.disclaimer')}</Text>
    </ScrollView>
  );
}

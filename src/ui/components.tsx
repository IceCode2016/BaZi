import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BRANCHES, BRANCH_PINYIN, ELEMENTS, Element, STEMS, STEM_PINYIN } from '../engine/constants';
import type { ElementBalance, Pillar } from '../engine/bazi';
import { colors, elementColors, spacing } from './theme';

export function Section({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {intro ? <Text style={styles.intro}>{intro}</Text> : null}
      {children}
    </View>
  );
}

export function Button({ label, onPress, kind = 'primary', disabled }: { label: string; onPress: () => void; kind?: 'primary' | 'secondary'; disabled?: boolean }) {
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary ? styles.buttonPrimary : styles.buttonSecondary,
        (pressed || disabled) && { opacity: 0.6 },
      ]}
    >
      <Text style={[styles.buttonText, { color: primary ? colors.accentText : colors.accent }]}>{label}</Text>
    </Pressable>
  );
}

const usePinyin = () => {
  const { i18n } = useTranslation();
  return !i18n.language.startsWith('zh');
};

function Glyph({ char, pinyin, element }: { char: string; pinyin?: string; element: Element }) {
  const { t } = useTranslation();
  return (
    <View style={styles.glyph}>
      <Text style={[styles.glyphChar, { color: elementColors[element] }]}>{char}</Text>
      {pinyin ? <Text style={styles.small}>{pinyin}</Text> : null}
      <Text style={[styles.small, { color: elementColors[element] }]}>{t(`element.${element}`)}</Text>
    </View>
  );
}

/** One column of the chart: stem on top, branch below, with Ten Gods and hidden stems. */
export function PillarColumn({ title, pillar, isDay }: { title: string; pillar: Pillar | null; isDay?: boolean }) {
  const { t } = useTranslation();
  const pinyin = usePinyin();
  if (!pillar) {
    return (
      <View style={styles.column}>
        <Text style={styles.columnTitle}>{title}</Text>
        <Text style={[styles.small, { marginTop: spacing(8), textAlign: 'center' }]}>{t('chart.unknownHour')}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.column, isDay && styles.dayColumn]}>
      <Text style={styles.columnTitle}>{title}</Text>
      <Text style={styles.tenGod}>{isDay ? t('chart.dayMaster') : t(`tenGod.${pillar.stemTenGod}`)}</Text>
      <Glyph char={STEMS[pillar.stem]} pinyin={pinyin ? STEM_PINYIN[pillar.stem] : undefined} element={pillar.stemElement} />
      <Glyph char={BRANCHES[pillar.branch]} pinyin={pinyin ? BRANCH_PINYIN[pillar.branch] : undefined} element={pillar.branchElement} />
      <View style={styles.hidden}>
        {pillar.hiddenStems.map((h) => (
          <Text key={h.stem} style={[styles.small, { color: elementColors[h.element] }]}>
            {STEMS[h.stem]} {h.tenGod ? t(`tenGod.${h.tenGod}`) : ''}
          </Text>
        ))}
      </View>
      <Text style={[styles.small, { marginTop: spacing(1), textAlign: 'center' }]}>{t(`naYin.${pillar.naYin}`)}</Text>
    </View>
  );
}

export function ElementBars({ balance }: { balance: ElementBalance }) {
  const { t } = useTranslation();
  return (
    <View>
      {ELEMENTS.map((e) => {
        const pct = Math.round(balance.weights[e] * 100);
        return (
          <View key={e} style={styles.barRow} accessibilityLabel={`${t(`element.${e}`)} ${pct}%`}>
            <Text style={[styles.barLabel, { color: elementColors[e] }]}>{t(`element.${e}`)}</Text>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${Math.max(pct, 1)}%`, backgroundColor: elementColors[e] }]} />
            </View>
            <Text style={styles.barValue}>{pct}%</Text>
          </View>
        );
      })}
    </View>
  );
}

export function ElementChips({ label, elements }: { label: string; elements: Element[] }) {
  const { t } = useTranslation();
  if (!elements.length) return null;
  return (
    <View style={styles.chipRow}>
      <Text style={styles.body}>{label}: </Text>
      {elements.map((e) => (
        <View key={e} style={[styles.chip, { borderColor: elementColors[e] }]}>
          <Text style={{ color: elementColors[e], fontWeight: '600' }}>{t(`element.${e}`)}</Text>
        </View>
      ))}
    </View>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing(4), paddingBottom: spacing(12) },
  section: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing(4),
    marginBottom: spacing(4),
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.ink, marginBottom: spacing(2) },
  intro: { fontSize: 14, lineHeight: 20, color: colors.muted, marginBottom: spacing(3) },
  body: { fontSize: 15, lineHeight: 22, color: colors.ink },
  small: { fontSize: 12, color: colors.muted },
  label: { fontSize: 14, fontWeight: '600', color: colors.ink, marginBottom: spacing(1) },
  button: { borderRadius: 10, paddingVertical: spacing(3), paddingHorizontal: spacing(4), alignItems: 'center' },
  buttonPrimary: { backgroundColor: colors.accent },
  buttonSecondary: { borderWidth: 1, borderColor: colors.accent },
  buttonText: { fontSize: 16, fontWeight: '600' },
  column: { flex: 1, alignItems: 'center', paddingVertical: spacing(2), borderRadius: 8 },
  dayColumn: { backgroundColor: '#F6EEE4' },
  columnTitle: { fontSize: 13, fontWeight: '700', color: colors.ink },
  tenGod: { fontSize: 11, color: colors.muted, marginVertical: spacing(1), textAlign: 'center' },
  glyph: { alignItems: 'center', marginVertical: spacing(1) },
  glyphChar: { fontSize: 34, fontWeight: '600' },
  hidden: { marginTop: spacing(1), alignItems: 'center' },
  barRow: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing(1) },
  barLabel: { width: 56, fontWeight: '600' },
  barTrack: { flex: 1, height: 12, backgroundColor: '#EEE8DF', borderRadius: 6, overflow: 'hidden' },
  barFill: { height: 12, borderRadius: 6 },
  barValue: { width: 44, textAlign: 'right', color: colors.muted },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: spacing(2) },
  chip: { borderWidth: 1, borderRadius: 12, paddingHorizontal: spacing(2), paddingVertical: 2, marginRight: spacing(1) },
});

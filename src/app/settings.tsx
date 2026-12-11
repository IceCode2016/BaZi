import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, LANGUAGE_NAMES, LanguageSetting, loadLanguageSetting, setLanguageSetting } from '../i18n';
import { styles, Section } from '../ui/components';
import { colors, spacing } from '../ui/theme';

export default function Settings() {
  const { t } = useTranslation();
  const [setting, setSetting] = useState<LanguageSetting>('system');
  useEffect(() => {
    loadLanguageSetting().then(setSetting);
  }, []);
  const options: { value: LanguageSetting; label: string }[] = [
    { value: 'system', label: t('settings.system') },
    ...LANGUAGES.map((l) => ({ value: l, label: LANGUAGE_NAMES[l] })),
  ];
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Section title={t('settings.language')}>
        {options.map((o) => (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: setting === o.value }}
            onPress={() => {
              setSetting(o.value);
              setLanguageSetting(o.value);
            }}
            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing(3) }}
          >
            <View
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                borderWidth: 2,
                borderColor: colors.accent,
                marginRight: spacing(3),
                backgroundColor: setting === o.value ? colors.accent : 'transparent',
              }}
            />
            <Text style={styles.body}>{o.label}</Text>
          </Pressable>
        ))}
      </Section>
    </ScrollView>
  );
}

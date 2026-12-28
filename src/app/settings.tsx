import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { errorText } from '../account/errorText';
import { deleteAccount, logout, useUser } from '../account/session';
import { LANGUAGES, LANGUAGE_NAMES, LanguageSetting, loadLanguageSetting, setLanguageSetting } from '../i18n';
import { Button, Section, styles } from '../ui/components';
import { colors, spacing } from '../ui/theme';

function AccountSection() {
  const { t } = useTranslation();
  const user = useUser();
  const [deleting, setDeleting] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const confirmDelete = async () => {
    setError('');
    setBusy(true);
    try {
      await deleteAccount(password);
    } catch (e) {
      setError(errorText(t, e));
      setBusy(false);
    }
  };

  return (
    <Section title={t('account.signedInAs', { username: user?.username })}>
      <View style={{ gap: spacing(3) }}>
        <Button label={t('account.logout')} onPress={logout} />
        {deleting ? (
          <>
            <Text style={styles.body}>{t('account.deleteHelp')}</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              accessibilityLabel={t('account.password')}
              placeholder={t('account.password')}
              placeholderTextColor={colors.muted}
              secureTextEntry
              autoCapitalize="none"
              style={styles.input}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Button kind="secondary" label={t('app.cancel')} onPress={() => setDeleting(false)} />
          </>
        ) : null}
        <Button
          kind="secondary"
          label={t('account.delete')}
          disabled={busy || (deleting && !password)}
          onPress={deleting ? confirmDelete : () => setDeleting(true)}
        />
      </View>
    </Section>
  );
}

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
      <AccountSection />
    </ScrollView>
  );
}

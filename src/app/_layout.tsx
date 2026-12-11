import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { loadLanguageSetting } from '../i18n';
import { colors } from '../ui/theme';

export default function RootLayout() {
  const { t } = useTranslation();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    loadLanguageSetting().finally(() => setReady(true));
  }, []);
  if (!ready) return null;
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.accent,
          headerTitleStyle: { color: colors.ink },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: t('app.title') }} />
        <Stack.Screen name="new" options={{ title: t('app.newChart') }} />
        <Stack.Screen name="chart/[id]" options={{ title: '' }} />
        <Stack.Screen name="settings" options={{ title: t('settings.title') }} />
      </Stack>
    </>
  );
}

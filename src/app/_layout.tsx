import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { restoreSession, useUser } from '../account/session';
import { loadLanguageSetting } from '../i18n';
import { colors } from '../ui/theme';

export default function RootLayout() {
  const { t } = useTranslation();
  const signedIn = useUser() !== null;
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // A failed restore shows the welcome screen, where the person can log in again.
    Promise.allSettled([loadLanguageSetting(), restoreSession()]).then(() => setReady(true));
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
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="index" options={{ title: t('account.myReading') }} />
          <Stack.Screen name="birth" options={{ title: t('account.birthTitle') }} />
          <Stack.Screen name="settings" options={{ title: t('settings.title') }} />
        </Stack.Protected>
        {/* Removed screens. Delete this block once charts.tsx, new.tsx and chart/ are deleted. */}
        <Stack.Protected guard={false}>
          <Stack.Screen name="charts" />
          <Stack.Screen name="new" />
          <Stack.Screen name="chart/[id]" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="welcome" options={{ title: t('app.title') }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}

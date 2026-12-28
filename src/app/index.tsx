import { Link, Redirect, router, Stack } from 'expo-router';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUser } from '../account/session';
import { ChartView } from '../ui/ChartView';
import { Button } from '../ui/components';
import { colors, spacing } from '../ui/theme';

/** The signed-in person's own reading. */
export default function MyReading() {
  const { t } = useTranslation();
  const user = useUser();
  if (!user) return null;
  if (!user.birth) return <Redirect href="/birth" />;
  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Link href="/settings" style={{ color: colors.accent, fontSize: 16 }}>
              {t('app.settings')}
            </Link>
          ),
        }}
      />
      <ChartView
        input={user.birth.input}
        footer={
          <View style={{ gap: spacing(3), marginBottom: spacing(4) }}>
            <Button kind="secondary" label={t('account.editBirth')} onPress={() => router.push('/birth')} />
            <Button kind="secondary" label={t('account.otherCharts')} onPress={() => router.push('/charts')} />
          </View>
        }
      />
    </>
  );
}

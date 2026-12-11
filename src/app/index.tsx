import { Link, Stack, router } from 'expo-router';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { STEMS } from '../engine/constants';
import { computeChart } from '../engine/bazi';
import { deleteProfile, Profile, useProfiles } from '../storage/profiles';
import { Button, styles } from '../ui/components';
import { colors, elementColors, spacing } from '../ui/theme';

function ProfileRow({ profile }: { profile: Profile }) {
  const { t } = useTranslation();
  const chart = computeChart(profile.input);
  const { date, time } = profile.input;
  const pad = (n: number) => String(n).padStart(2, '0');
  const when = `${date.year}-${pad(date.month)}-${pad(date.day)}${time ? ` ${pad(time.hour)}:${pad(time.minute)}` : ''}`;
  const confirmDelete = () =>
    Alert.alert(t('app.deleteConfirm'), profile.name, [
      { text: t('app.cancel'), style: 'cancel' },
      { text: t('app.delete'), style: 'destructive', onPress: () => deleteProfile(profile.id) },
    ]);
  return (
    <Pressable
      onPress={() => router.push(`/chart/${profile.id}`)}
      onLongPress={confirmDelete}
      style={[styles.section, { flexDirection: 'row', alignItems: 'center' }]}
    >
      <Text style={{ fontSize: 32, color: elementColors[chart.dayMaster.element], marginRight: spacing(4) }}>
        {STEMS[chart.dayMaster.stem]}
      </Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{profile.name}</Text>
        <Text style={styles.small}>
          {when} · {profile.city.name}
        </Text>
      </View>
      <Text style={{ color: colors.muted, fontSize: 18 }}>{[chart.year, chart.month, chart.day, chart.hour].map((p) => p?.label ?? '--').join(' ')}</Text>
    </Pressable>
  );
}

export default function Home() {
  const { t } = useTranslation();
  const profiles = useProfiles();
  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Link href="/settings" style={{ color: colors.accent, fontSize: 16 }}>
              {t('app.settings')}
            </Link>
          ),
        }}
      />
      <FlatList
        contentContainerStyle={styles.content}
        data={profiles ?? []}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={
          <View style={{ marginBottom: spacing(4) }}>
            <Button label={t('app.newChart')} onPress={() => router.push('/new')} />
          </View>
        }
        ListEmptyComponent={profiles ? <Text style={[styles.intro, { textAlign: 'center' }]}>{t('app.empty')}</Text> : undefined}
        renderItem={({ item }) => <ProfileRow profile={item} />}
        ListFooterComponent={<Text style={[styles.small, { marginTop: spacing(6), textAlign: 'center' }]}>{t('app.disclaimer')}</Text>}
      />
    </View>
  );
}

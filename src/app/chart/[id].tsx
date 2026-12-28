import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { useProfile } from '../../storage/profiles';
import { ChartView } from '../../ui/ChartView';
import { styles } from '../../ui/components';

export default function ChartScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = useProfile(id);
  if (!profile) return <View style={styles.screen} />;
  return (
    <>
      <Stack.Screen options={{ title: profile.name }} />
      <ChartView input={profile.input} />
    </>
  );
}

import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';
import { addProfile } from '../storage/profiles';
import { BirthForm, Field } from '../ui/BirthForm';
import { styles } from '../ui/components';
import { colors } from '../ui/theme';

/** A chart for someone else, saved only on this phone. */
export default function NewChart() {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  return (
    <BirthForm
      title={t('app.newChart')}
      submitLabel={t('form.calculate')}
      onSubmit={async (birth) => {
        const profile = await addProfile({ name: name.trim() || t('app.newChart'), ...birth });
        router.replace(`/chart/${profile.id}`);
      }}
    >
      <Field label={t('form.name')}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={t('form.namePlaceholder')}
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
      </Field>
    </BirthForm>
  );
}

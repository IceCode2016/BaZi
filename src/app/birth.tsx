import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { saveBirth, useUser } from '../account/session';
import { BirthForm } from '../ui/BirthForm';

export default function MyBirth() {
  const { t } = useTranslation();
  const user = useUser();
  return (
    <BirthForm
      title={t('account.birthTitle')}
      intro={t('account.birthIntro')}
      initial={user?.birth}
      submitLabel={t('account.save')}
      onSubmit={async (birth) => {
        await saveBirth(birth);
        router.dismissTo('/');
      }}
    />
  );
}

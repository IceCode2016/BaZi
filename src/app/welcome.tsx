import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { login, register } from '../account/session';
import { AccountForm } from '../ui/AccountForm';
import { Button } from '../ui/components';

/** The only screen available while signed out: register, or switch to logging in. */
export default function Welcome() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<'register' | 'login'>('register');
  return mode === 'register' ? (
    <AccountForm key="register" mode="register" title={t('account.welcome')} intro={t('account.welcomeIntro')} onSubmit={register}>
      <Button kind="secondary" label={t('account.haveAccount')} onPress={() => setMode('login')} />
    </AccountForm>
  ) : (
    <AccountForm key="login" mode="login" title={t('account.login')} onSubmit={login}>
      <Button kind="secondary" label={t('account.needAccount')} onPress={() => setMode('register')} />
    </AccountForm>
  );
}

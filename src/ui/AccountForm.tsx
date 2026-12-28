import { ReactNode, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';
import { errorText } from '../account/errorText';
import { Field } from './BirthForm';
import { Button, Section, styles } from './components';

/** Username and password entry, shared by the register and log-in screens. */
export function AccountForm({
  mode,
  title,
  intro,
  onSubmit,
  children,
}: {
  mode: 'register' | 'login';
  title: string;
  intro?: string;
  onSubmit: (username: string, password: string) => Promise<void>;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const registering = mode === 'register';

  const submit = async () => {
    const name = username.trim();
    // The same limits as the server, checked here to name the field at fault.
    if (!/^[\p{L}\p{N}._-]{3,30}$/u.test(name)) return setError(t('error.username'));
    if (password.length < 8 || password.length > 128) return setError(t('error.password'));
    setError('');
    setBusy(true);
    try {
      await onSubmit(name, password);
    } catch (e) {
      setError(errorText(t, e));
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Section title={title} intro={intro}>
          <Field label={t('account.username')} help={registering ? t('account.usernameHelp') : undefined}>
            <TextInput
              value={username}
              onChangeText={setUsername}
              accessibilityLabel={t('account.username')}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete={registering ? 'username-new' : 'username'}
              textContentType="username"
              style={styles.input}
            />
          </Field>
          <Field label={t('account.password')} help={registering ? t('account.passwordHelp') : undefined}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              onSubmitEditing={submit}
              accessibilityLabel={t('account.password')}
              secureTextEntry
              autoCapitalize="none"
              autoComplete={registering ? 'new-password' : 'current-password'}
              textContentType={registering ? 'newPassword' : 'password'}
              style={styles.input}
            />
          </Field>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button label={t(registering ? 'account.register' : 'account.login')} onPress={submit} disabled={busy} />
        </Section>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

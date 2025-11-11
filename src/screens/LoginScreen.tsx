import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../AuthContext';
import { Card, FormInput, PrimaryButton, TextLink, theme } from '../ui';

export default function LoginScreen({ onSwitchToRegister }: { onSwitchToRegister: () => void }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin() {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Invalid password', 'Password must be at least 6 characters.');
      return;
    }
    try {
      setSubmitting(true);
      await login(email, password);
    } catch (e: any) {
      Alert.alert('Login failed', e.message || 'Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Card>
        <Text style={styles.title}>Login</Text>
        <FormInput
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <FormInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        <PrimaryButton title={submitting ? 'Logging in...' : 'Login'} onPress={handleLogin} disabled={submitting} />
        <View style={styles.spacer} />
        <TextLink title="Create an account" onPress={onSwitchToRegister} />
      </Card>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center', backgroundColor: theme.bg },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 12, textAlign: 'center', color: theme.text },
  spacer: { height: 12 },
});
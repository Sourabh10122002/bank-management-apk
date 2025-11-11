import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../AuthContext';
import { Card, FormInput, PrimaryButton, TextLink, theme } from '../ui';

export default function RegisterScreen({ onSwitchToLogin }: { onSwitchToLogin: () => void }) {
  const { register } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleRegister() {
    if (username.trim().length < 2) {
      Alert.alert('Invalid username', 'Username must be at least 2 characters.');
      return;
    }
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
      await register(username.trim(), email, password);
    } catch (e: any) {
      Alert.alert('Registration failed', e.message || 'Please try a different email.');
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
        <Text style={styles.title}>Create Account</Text>
        <FormInput placeholder="Username" value={username} onChangeText={setUsername} />
        <FormInput
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <FormInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
        <PrimaryButton title={submitting ? 'Creating...' : 'Register'} onPress={handleRegister} disabled={submitting} />
        <View style={styles.spacer} />
        <TextLink title="Already have an account? Login" onPress={onSwitchToLogin} />
      </Card>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center', backgroundColor: theme.bg },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 12, textAlign: 'center', color: theme.text },
  spacer: { height: 12 },
});
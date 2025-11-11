import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export const theme = {
  bg: '#f6f7f9',
  card: '#ffffff',
  text: '#1f2937',
  muted: '#6b7280',
  border: '#e5e7eb',
  accent: '#2563eb',
  secondary: '#374151',
  danger: '#dc2626',
};

export function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
};

export function PrimaryButton({ title, onPress, disabled }: PrimaryButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={[styles.primaryBtn, disabled && styles.primaryBtnDisabled]}
    >
      <Text style={styles.primaryBtnText}>{title}</Text>
    </TouchableOpacity>
  );
}

type SecondaryButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
};

export function SecondaryButton({ title, onPress, disabled }: SecondaryButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={[styles.secondaryBtn, disabled && styles.secondaryBtnDisabled]}
    >
      <Text style={styles.secondaryBtnText}>{title}</Text>
    </TouchableOpacity>
  );
}

type DangerButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
};

export function DangerButton({ title, onPress, disabled }: DangerButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={[styles.dangerBtn, disabled && styles.dangerBtnDisabled]}
    >
      <Text style={styles.dangerBtnText}>{title}</Text>
    </TouchableOpacity>
  );
}

type TextLinkProps = { title: string; onPress: () => void };
export function TextLink({ title, onPress }: TextLinkProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.textLinkWrap}>
      <Text style={styles.textLink}>{title}</Text>
    </TouchableOpacity>
  );
}

type FormInputProps = {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: any;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
};

export function FormInput({ placeholder, value, onChangeText, secureTextEntry, keyboardType, autoCapitalize }: FormInputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.inputWrap}>
      <TextInput
        style={[styles.input, focused && styles.inputFocused]}
        placeholder={placeholder}
        placeholderTextColor={theme.muted}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },

  inputWrap: { marginBottom: 12 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    color: theme.text,
  },
  inputFocused: {
    borderColor: theme.accent,
  },

  primaryBtn: {
    height: 44,
    backgroundColor: theme.accent,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  primaryBtnDisabled: {
    opacity: 0.6,
  },
  primaryBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },

  secondaryBtn: {
    height: 44,
    backgroundColor: theme.card,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 16,
  },
  secondaryBtnDisabled: { opacity: 0.6 },
  secondaryBtnText: {
    color: theme.text,
    fontWeight: '600',
    fontSize: 16,
  },

  dangerBtn: {
    height: 44,
    backgroundColor: theme.danger,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  dangerBtnDisabled: {
    opacity: 0.6,
  },
  dangerBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },

  textLinkWrap: { alignItems: 'center' },
  textLink: { color: theme.accent, fontWeight: '600' },
});
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Button, FlatList, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../AuthContext';
import { createAccount, deleteAccount, listAccounts, mapAccount, updateAccount } from '../api';
import type { BankAccount } from '../types';
import { Card, FormInput, PrimaryButton, SecondaryButton, DangerButton, TextLink, theme } from '../ui';

type Mode = 'list' | 'create' | 'edit';

export default function AccountsScreen({ onOpenPaymentOptions }: { onOpenPaymentOptions?: () => void }) {
  const { token, user, logout } = useAuth();
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<Mode>('list');
  const [current, setCurrent] = useState<BankAccount | null>(null);

  const header = useMemo(() => (
    <View style={styles.header}>
      <Text style={styles.title}>Welcome, {user?.username}</Text>
      <View style={styles.headerActions}>
        <PrimaryButton
          title="Add"
          onPress={() => {
            if (onOpenPaymentOptions) {
              onOpenPaymentOptions();
            } else {
              setMode('create');
              setCurrent(null);
            }
          }}
        />
        <View style={{ width: 8 }} />
        <SecondaryButton title="Logout" onPress={() => logout()} />
      </View>
    </View>
  ), [user, logout, onOpenPaymentOptions]);

  useEffect(() => {
    (async () => {
      if (!token) return;
      try {
        setLoading(true);
        const { accounts } = await listAccounts(token);
        setAccounts(accounts.map(mapAccount));
      } catch (e: any) {
        Alert.alert('Error', e.message || 'Failed to load accounts');
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  async function handleDelete(id: string) {
    if (!token) return;
    try {
      await deleteAccount(token, id);
      setAccounts((prev) => prev.filter((a) => a.id !== id));
    } catch (e: any) {
      Alert.alert('Delete failed', e.message || 'Please try again.');
    }
  }

  if (mode !== 'list') {
    return <AccountForm
      initial={mode === 'edit' && current ? current : undefined}
      onSubmit={async (data) => {
        if (!token) return;
        try {
          if (mode === 'create') {
            const { account } = await createAccount(token, data);
            setAccounts((prev) => [mapAccount(account), ...prev]);
          } else if (mode === 'edit' && current) {
            const { account } = await updateAccount(token, current.id, data);
            setAccounts((prev) => prev.map((a) => (a.id === current.id ? mapAccount(account) : a)));
          }
          setMode('list');
          setCurrent(null);
        } catch (e: any) {
          Alert.alert('Save failed', e.message || 'Please check inputs.');
        }
      }}
      onCancel={() => { setMode('list'); setCurrent(null); }}
    />;
  }

  return (
    <View style={styles.container}>
      {header}
      {loading ? <Text style={styles.muted}>Loading...</Text> : (
        <FlatList
          data={accounts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Card>
              <Text style={styles.cardTitle}>{item.bankName} • {item.accountNumber}</Text>
              <Text style={styles.cardMeta}>IFSC: {item.ifscCode}</Text>
              <Text style={styles.cardMeta}>Branch: {item.branchName}</Text>
              <Text style={styles.cardMeta}>Holder: {item.accountHolderName}</Text>
              <View style={styles.cardActions}>
                <PrimaryButton title="Edit" onPress={() => { setMode('edit'); setCurrent(item); }} />
                <View style={{ width: 8 }} />
                <DangerButton title="Delete" onPress={() => handleDelete(item.id)} />
              </View>
            </Card>
          )}
          ListEmptyComponent={<Text style={styles.muted}>No accounts yet. Tap Add.</Text>}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </View>
  );
}

function AccountForm({ initial, onSubmit, onCancel }: {
  initial?: BankAccount;
  onSubmit: (data: Omit<BankAccount, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onCancel: () => void;
}) {
  const [ifscCode, setIfscCode] = useState(initial?.ifscCode ?? '');
  const [branchName, setBranchName] = useState(initial?.branchName ?? '');
  const [bankName, setBankName] = useState(initial?.bankName ?? '');
  const [accountNumber, setAccountNumber] = useState(initial?.accountNumber ?? '');
  const [accountHolderName, setAccountHolderName] = useState(initial?.accountHolderName ?? '');
  const [saving, setSaving] = useState(false);

  function validate() {
    const ifscOk = /^[A-Z]{4}0[A-Z0-9]{6}$/i.test(ifscCode);
    if (!ifscOk) return 'Invalid IFSC (e.g., HDFC0001234)';
    if (branchName.trim().length < 2) return 'Branch name required';
    if (bankName.trim().length < 2) return 'Bank name required';
    const len = accountNumber.trim().length;
    if (len < 9 || len > 18) return 'Account number length 9-18';
    if (accountHolderName.trim().length < 2) return 'Account holder name required';
    return null;
  }

  async function handleSubmit() {
    const err = validate();
    if (err) { Alert.alert('Invalid input', err); return; }
    try {
      setSaving(true);
      await onSubmit({ ifscCode: ifscCode.toUpperCase(), branchName, bankName, accountNumber, accountHolderName });
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <Card>
        <Text style={styles.formTitle}>{initial ? 'Edit Bank Account' : 'Add Bank Account'}</Text>
        <FormInput placeholder="IFSC Code" value={ifscCode} onChangeText={setIfscCode} autoCapitalize="characters" />
        <FormInput placeholder="Branch Name" value={branchName} onChangeText={setBranchName} />
        <FormInput placeholder="Bank Name" value={bankName} onChangeText={setBankName} />
        <FormInput placeholder="Account Number" value={accountNumber} onChangeText={setAccountNumber} keyboardType="number-pad" />
        <FormInput placeholder="Account Holder Name" value={accountHolderName} onChangeText={setAccountHolderName} />
        <View style={styles.formActions}>
          <PrimaryButton title={saving ? 'Saving...' : 'Save'} onPress={handleSubmit} disabled={saving} />
          <View style={{ width: 8 }} />
          <TextLink title="Cancel" onPress={onCancel} />
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: theme.bg },
  header: { paddingVertical: 8 },
  headerActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12, color: theme.text },
  cardTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4, color: theme.text },
  cardMeta: { color: theme.text },
  cardActions: { flexDirection: 'row', marginTop: 12, alignItems: 'center' },
  formTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8, color: theme.text, textAlign: 'center' },
  formActions: { flexDirection: 'row', marginTop: 8, alignItems: 'center' },
  muted: { color: theme.muted },
});
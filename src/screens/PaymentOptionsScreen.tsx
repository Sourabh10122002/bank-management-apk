import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../AuthContext';
import { Card, FormInput, PrimaryButton, TextLink, theme } from '../ui';
import { createAccount } from '../api';

function PaymentChip({ title, icon, onPress, style }: { title: string; icon: string; onPress?: () => void; style?: any }) {
  return (
    <TouchableOpacity style={[styles.chip, style]} activeOpacity={0.9} onPress={onPress}>
      <Text style={styles.chipIcon}>{icon}</Text>
      <Text style={styles.chipText}>{title}</Text>
    </TouchableOpacity>
  );
}

export default function PaymentOptionsScreen({ onBack }: { onBack?: () => void }) {
  const { user, token } = useAuth();
  const [sheetOpen, setSheetOpen] = useState(false);

  const header = useMemo(
    () => (
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Add Payment Options</Text>
      </View>
    ),
    []
  );

  return (
    <View style={styles.container}>
      {header}

      <View style={styles.chipRow}>
        {[
          { title: 'Bank', icon: '🏛️', onPress: () => setSheetOpen(true) },
          { title: 'USDT', icon: '🟢', onPress: () => Alert.alert('Coming soon') },
          { title: 'UPI', icon: '⚡', onPress: () => Alert.alert('Coming soon') },
          { title: 'GPay', icon: '🅖', onPress: () => Alert.alert('Coming soon') },
          { title: 'PhonePe', icon: '🟣', onPress: () => Alert.alert('Coming soon') },
          { title: 'Paytm', icon: '💠', onPress: () => Alert.alert('Coming soon') },
        ].map((c, i) => (
          <PaymentChip key={c.title} title={c.title} icon={c.icon} onPress={c.onPress} style={styles.chipItem} />
        ))}
      </View>

      <Card>
        <Text style={styles.disclaimerTitle}>💡 Disclaimer</Text>
        <Text style={styles.disclaimerItem}>1. Use only a bank account that matches your profile name.</Text>
        <Text style={styles.disclaimerItem}>2. Do not link the same bank account to multiple accounts.</Text>
        <Text style={styles.disclaimerItem}>3. Fraudulent activity may result in account blocking.</Text>
        {onBack ? (
          <View style={{ marginTop: 8, alignItems: 'flex-start' }}>
            <TextLink title="Back to Accounts" onPress={onBack} />
          </View>
        ) : null}
      </Card>

      <AddBankSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onAdded={() => {
          setSheetOpen(false);
          Alert.alert('Success', 'Bank account added.');
          if (onBack) onBack();
        }}
      />
    </View>
  );
}

function AddBankSheet({ visible, onClose, onAdded }: { visible: boolean; onClose: () => void; onAdded: () => void }) {
  const { token } = useAuth();
  const [bankName, setBankName] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [confirmAccountNumber, setConfirmAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [branchName, setBranchName] = useState('');
  const [saving, setSaving] = useState(false);

  function validate() {
    if (bankName.trim().length < 2) return 'Enter bank name';
    if (accountHolderName.trim().length < 2) return 'Enter holder name';
    const len = accountNumber.trim().length;
    if (len < 9 || len > 18) return 'Account number length 9-18';
    if (accountNumber.trim() !== confirmAccountNumber.trim()) return 'Account numbers do not match';
    const ifscOk = /^[A-Z]{4}0[A-Z0-9]{6}$/i.test(ifscCode);
    if (!ifscOk) return 'Invalid IFSC (e.g., HDFC0001234)';
    if (branchName.trim().length < 2) return 'Enter branch name';
    return null;
  }

  async function handleAdd() {
    const err = validate();
    if (err) { Alert.alert('Invalid input', err); return; }
    if (!token) { Alert.alert('Not logged in'); return; }
    try {
      setSaving(true);
      await createAccount(token, {
        bankName,
        accountHolderName,
        accountNumber,
        ifscCode: ifscCode.toUpperCase(),
        branchName,
      });
      onAdded();
      setBankName('');
      setAccountHolderName('');
      setAccountNumber('');
      setConfirmAccountNumber('');
      setIfscCode('');
      setBranchName('');
    } catch (e: any) {
      Alert.alert('Add failed', e.message || 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.sheetBackdrop} activeOpacity={1} onPress={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheetWrap}
        >
          <TouchableOpacity activeOpacity={1} style={styles.sheet}>
            <View style={styles.sheetDrag} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Add Bank</Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.sheetClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <FormInput placeholder="Enter Bank Name" value={bankName} onChangeText={setBankName} />
            <FormInput placeholder="Enter Holder Name" value={accountHolderName} onChangeText={setAccountHolderName} />
            <FormInput placeholder="Enter Account Number" value={accountNumber} onChangeText={setAccountNumber} keyboardType="number-pad" />
            <FormInput placeholder="Enter IFSC Code" value={ifscCode} onChangeText={setIfscCode} autoCapitalize="characters" />
            <FormInput placeholder="Enter Branch Name" value={branchName} onChangeText={setBranchName} />
            <FormInput placeholder="Confirm Account Number" value={confirmAccountNumber} onChangeText={setConfirmAccountNumber} keyboardType="number-pad" />

            <PrimaryButton title={saving ? 'Adding...' : 'Add Bank'} onPress={handleAdd} disabled={saving} />
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg, padding: 16 },
  header: { alignItems: 'center', marginBottom: 16 },
  pageTitle: { fontSize: 22, fontWeight: '700', color: theme.text },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 16 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.border,
    minWidth: 120,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  chipItem: { width: '31.5%', marginBottom: 12 },
  chipIcon: { fontSize: 18, marginRight: 10 },
  chipText: { fontSize: 16, fontWeight: '600', color: theme.text },

  disclaimerTitle: { fontSize: 16, fontWeight: '700', color: '#7c2d12', marginBottom: 8 },
  disclaimerItem: { color: theme.text, marginBottom: 6 },

  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.25)', justifyContent: 'flex-end' },
  sheetWrap: { width: '100%' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 16,
    borderColor: theme.border,
    borderTopWidth: 1,
  },
  sheetDrag: { alignSelf: 'center', width: 44, height: 4, backgroundColor: theme.border, borderRadius: 2, marginBottom: 8 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: theme.text },
  sheetClose: { fontSize: 18, color: theme.muted },
});
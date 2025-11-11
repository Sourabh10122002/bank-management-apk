/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useEffect, useState } from 'react';
import { BackHandler, StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import * as Auth from './src/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import PaymentOptionsScreen from './src/screens/PaymentOptionsScreen';
import AccountsScreen from './src/screens/AccountsScreen';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <Auth.AuthProvider>
        <AppContent />
      </Auth.AuthProvider>
    </SafeAreaProvider>
  );
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();
  const { user, loading } = Auth.useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [route, setRoute] = useState<'accounts' | 'payment-options'>('accounts');

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      // When on Payment Options, go back to Accounts instead of closing app
      if (user && route === 'payment-options') {
        setRoute('accounts');
        return true; // consume back press
      }
      return false; // default behavior
    });
    return () => sub.remove();
  }, [route, user]);

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <StatusBar />
        </View>
      ) : user ? (
        route === 'accounts' ? (
          <AccountsScreen onOpenPaymentOptions={() => setRoute('payment-options')} />
        ) : (
          <PaymentOptionsScreen onBack={() => setRoute('accounts')} />
        )
      ) : mode === 'login' ? (
        <LoginScreen onSwitchToRegister={() => setMode('register')} />
      ) : (
        <RegisterScreen onSwitchToLogin={() => setMode('login')} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;

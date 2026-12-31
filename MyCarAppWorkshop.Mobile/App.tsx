import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App(): React.JSX.Element {
  return (
    <AuthProvider useRealAuth={true} userType="Workshop">
      <RootNavigator />
      <StatusBar style="dark" />
    </AuthProvider>
  );
} 
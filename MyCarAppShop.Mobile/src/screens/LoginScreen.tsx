import React, { useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from '@react-navigation/native';
import { AuthStackParamList } from '../types/navigation';
import { useAuth } from '../context/AuthContext';
import { colors, commonStyles } from '../constants/theme';
import { errorMessage } from '../config/api';

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigationProp<AuthStackParamList>>();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (): Promise<void> => {
    if (!email.trim() || !password) {
      Alert.alert('Missing information', 'Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      await login(email.trim(), password);
    } catch (error) {
      Alert.alert('Sign-in failed', errorMessage(error, 'Check your details and try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={styles.content} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.brand}>
          <View style={styles.icon}><MaterialCommunityIcons name="storefront-outline" size={27} color={colors.ink} /></View>
          <Text style={styles.title}>MyCarApp Shop</Text>
          <Text style={styles.subtitle}>Find part requests and send offers to workshops.</Text>
        </View>
        <View style={commonStyles.card}>
          <Text style={commonStyles.label}>Email address</Text>
          <TextInput style={commonStyles.input} placeholder="you@example.com" value={email} onChangeText={setEmail}
            keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
          <Text style={[commonStyles.label, { marginTop: 17 }]}>Password</Text>
          <TextInput style={commonStyles.input} placeholder="Your password" value={password} onChangeText={setPassword}
            secureTextEntry autoCapitalize="none" autoCorrect={false} onSubmitEditing={() => void submit()} />
          <TouchableOpacity style={[commonStyles.primaryButton, styles.submit]} onPress={() => void submit()} disabled={busy}>
            <Text style={commonStyles.primaryButtonText}>{busy ? 'Signing in...' : 'Sign in'}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>New to MyCarApp? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.link}>Create account</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.canvas },
  content: { flex: 1, justifyContent: 'center', maxWidth: 480, padding: 22, alignSelf: 'center', width: '100%' },
  brand: { marginBottom: 26 },
  icon: { width: 54, height: 54, borderRadius: 18, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { color: colors.ink, fontSize: 29, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 6 },
  submit: { marginTop: 23 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { color: colors.muted, fontSize: 14 },
  link: { color: colors.teal, fontSize: 14, fontWeight: '700' },
});

export default LoginScreen;

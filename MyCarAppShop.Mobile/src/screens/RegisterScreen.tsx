import React, { useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from '@react-navigation/native';
import { AuthStackParamList } from '../types/navigation';
import { useAuth } from '../context/AuthContext';
import { colors, commonStyles } from '../constants/theme';
import { errorMessage } from '../config/api';

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigationProp<AuthStackParamList>>();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (): Promise<void> => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert('Missing information', 'Complete all fields.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Passwords do not match', 'Enter the same password in both fields.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Invalid password', 'Use at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      await register(name.trim(), email.trim(), password);
    } catch (error) {
      Alert.alert('Registration failed', errorMessage(error, 'Check your details and try again.'));
    } finally {
      setBusy(false);
    }
  };

  const field = (label: string, value: string, setValue: (value: string) => void, props = {}) => (
    <View style={styles.field}>
      <Text style={commonStyles.label}>{label}</Text>
      <TextInput style={commonStyles.input} value={value} onChangeText={setValue} autoCorrect={false} {...props} />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <View style={styles.icon}><MaterialCommunityIcons name="storefront-outline" size={27} color={colors.ink} /></View>
            <Text style={styles.title}>Create your shop account</Text>
            <Text style={styles.subtitle}>Set up your business and start offering parts.</Text>
          </View>
          <View style={commonStyles.card}>
            {field('Business name', name, setName, { placeholder: 'e.g. Auto Parts Center', autoCapitalize: 'words' })}
            {field('Email address', email, setEmail, { placeholder: 'you@example.com', keyboardType: 'email-address', autoCapitalize: 'none' })}
            {field('Password', password, setPassword, { placeholder: 'At least 8 characters', secureTextEntry: true })}
            {field('Confirm password', confirmPassword, setConfirmPassword, { placeholder: 'Repeat password', secureTextEntry: true })}
            <TouchableOpacity style={[commonStyles.primaryButton, styles.submit]} onPress={() => void submit()} disabled={busy}>
              <Text style={commonStyles.primaryButtonText}>{busy ? 'Creating account...' : 'Create account'}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}><Text style={styles.link}>Sign in</Text></TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.canvas },
  keyboard: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', maxWidth: 480, padding: 22, alignSelf: 'center', width: '100%' },
  brand: { marginBottom: 22 },
  icon: { width: 54, height: 54, borderRadius: 18, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { color: colors.ink, fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 6 },
  field: { marginBottom: 15 },
  submit: { marginTop: 4 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 22 },
  footerText: { color: colors.muted, fontSize: 14 },
  link: { color: colors.teal, fontSize: 14, fontWeight: '700' },
});

export default RegisterScreen;

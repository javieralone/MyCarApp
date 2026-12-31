import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import { AuthStackParamList } from '../types/navigation';

type LoginNavigationProp = StackNavigationProp<AuthStackParamList, 'Login'>;

const LoginScreen = (): React.JSX.Element => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const { login, isLoading } = useAuth();
  const navigation = useNavigation<LoginNavigationProp>();

  const handleLogin = async (): Promise<void> => {
    if (!email || !password) {
      Alert.alert('Missing information', 'Enter your email and password.');
      return;
    }

    try {
      const success = await login(email, password);
      if (!success) {
        Alert.alert('Sign-in failed', 'Check your details and try again.');
      }
    } catch (error) {
      Alert.alert('Sign-in failed', 'Check your details and try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.brandBadge}>
              <MaterialCommunityIcons name="wrench-clock" size={25} color="#172B3A" />
            </View>
            <Text style={styles.title}>MyCarApp Workshop</Text>
            <Text style={styles.subtitle}>Sign in to manage your workshop</Text>
          </View>
          
          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Email address</Text>
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCorrect={false}
              />
            </View>
            
            <TouchableOpacity 
              style={[styles.loginButton, isLoading && styles.loginButtonDisabled]} 
              onPress={handleLogin}
              disabled={isLoading}
            >
              <Text style={styles.loginButtonText}>
                {isLoading ? 'Signing in...' : 'Sign in'}
              </Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.footer}>
            <Text style={styles.footerText}>New to MyCarApp? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.signUpText}>Create account</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6F5',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 22,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'flex-start',
    marginBottom: 28,
  },
  brandBadge: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: '#CBE96A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 29,
    fontWeight: '800',
    color: '#172B3A',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#748391',
    textAlign: 'left',
  },
  form: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5ECE9',
    borderRadius: 20,
    padding: 18,
    marginBottom: 25,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#172B3A',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F8FAF9',
    borderWidth: 1,
    borderColor: '#E5ECE9',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#172B3A',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotPasswordText: {
    color: '#176B67',
    fontSize: 14,
    fontWeight: '500',
  },
  loginButton: {
    backgroundColor: '#176B67',
    padding: 15,
    borderRadius: 13,
    alignItems: 'center',
    shadowColor: '#176B67',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  loginButtonDisabled: {
    backgroundColor: '#A8B6B1',
    shadowOpacity: 0,
    elevation: 0,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    color: '#748391',
    fontSize: 14,
  },
  signUpText: {
    color: '#176B67',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default LoginScreen; 
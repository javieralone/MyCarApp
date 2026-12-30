import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainStackNavigationProp } from '../types/navigation';
import HeaderBar from '../components/HeaderBar';
import FormField from '../components/FormField';
import ActionButton from '../components/ActionButton';

interface TransferScreenProps {
  navigation: MainStackNavigationProp;
}

const TransferScreen: React.FC<TransferScreenProps> = ({ navigation }) => {
  const [formData, setFormData] = useState({
    userId: '',
    confirmLicensePlate: '',
  });

  const [errors, setErrors] = useState<string[]>([]);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const updateFormData = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear field-specific error when user starts typing
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: string[] = [];

    if (!formData.userId.trim()) {
      newErrors.push('User ID is required');
    }

    if (!formData.confirmLicensePlate.trim()) {
      newErrors.push('License plate confirmation is required');
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleTransfer = () => {
    if (!validateForm()) {
      return;
    }

    Alert.alert(
      'Confirm Transfer',
      `Are you sure you want to transfer this vehicle to user ${formData.userId}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Transfer',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Success!',
              'Vehicle has been transferred successfully.',
              [
                {
                  text: 'OK',
                  onPress: () => navigation.goBack(),
                },
              ]
            );
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <HeaderBar
        title="Transfer Vehicle"
        onBackPress={handleBackPress}
        showBackButton={true}
      />
      
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Text style={styles.title}>Transfer Vehicle</Text>
            <Text style={styles.subtitle}>
              Enter the user ID and confirm the license plate to transfer this vehicle.
            </Text>

            <View style={styles.form}>
              <FormField
                label="User ID"
                value={formData.userId}
                onChangeText={(value) => updateFormData('userId', value)}
                placeholder="Enter user ID"
                error={errors.includes('User ID is required') ? 'User ID is required' : undefined}
              />

              <FormField
                label="Confirm License Plate"
                value={formData.confirmLicensePlate}
                onChangeText={(value) => updateFormData('confirmLicensePlate', value)}
                placeholder="Enter license plate to confirm"
                error={errors.includes('License plate confirmation is required') ? 'License plate confirmation is required' : undefined}
              />

              {errors.length > 0 && (
                <View style={styles.errorContainer}>
                  {errors.map((error, index) => (
                    <Text key={index} style={styles.errorText}>
                      • {error}
                    </Text>
                  ))}
                </View>
              )}

              <ActionButton
                title="Transfer"
                onPress={handleTransfer}
                variant="primary"
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 32,
    lineHeight: 24,
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  errorContainer: {
    marginTop: 16,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    color: '#dc2626',
    marginBottom: 4,
  },

});

export default TransferScreen; 
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainStackNavigationProp } from '../types/navigation';
import { RouteProp } from '@react-navigation/native';
import HeaderBar from '../components/HeaderBar';
import FormField from '../components/FormField';
import ActionButton from '../components/ActionButton';
import LoadingSpinner from '../components/LoadingSpinner';
import ReminderService, { ReminderFormData } from '../services/ReminderService';

interface RemindersScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<{ Reminders: { car: any } }, 'Reminders'>;
}

const RemindersScreen: React.FC<RemindersScreenProps> = ({ navigation, route }) => {
  const { car } = route.params;
  
  const [formData, setFormData] = useState<ReminderFormData>({
    oilServiceInterval: '',
    vehicleInspectionInterval: '',
    updateMileageInterval: '',
  });

  const [errors, setErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load existing reminders when component mounts
  useEffect(() => {
    const loadReminders = async () => {
      try {
        const existingReminders = await ReminderService.getRemindersByCarGuid(car.guid);
        if (existingReminders) {
          setFormData({
            oilServiceInterval: existingReminders.oilServiceInterval.toString(),
            vehicleInspectionInterval: existingReminders.vehicleInspectionInterval.toString(),
            updateMileageInterval: existingReminders.updateMileageInterval.toString(),
          });
        }
      } catch (error) {
        console.error('Error loading reminders:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadReminders();
  }, [car.guid]);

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

    if (!formData.oilServiceInterval.trim()) {
      newErrors.push('Oil service interval is required');
    } else if (isNaN(Number(formData.oilServiceInterval))) {
      newErrors.push('Oil service interval must be a number');
    }

    if (!formData.vehicleInspectionInterval.trim()) {
      newErrors.push('Vehicle inspection interval is required');
    } else if (isNaN(Number(formData.vehicleInspectionInterval))) {
      newErrors.push('Vehicle inspection interval must be a number');
    }

    if (!formData.updateMileageInterval.trim()) {
      newErrors.push('Update mileage interval is required');
    } else if (isNaN(Number(formData.updateMileageInterval))) {
      newErrors.push('Update mileage interval must be a number');
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSaveReminders = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      
      await ReminderService.saveReminders(car.guid, formData);
      
      Alert.alert(
        'Success!',
        'Reminders have been saved successfully.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Error saving reminders:', error);
      Alert.alert('Error', 'Failed to save reminders. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <HeaderBar
          title="Set Reminders"
          onBackPress={handleBackPress}
          showBackButton={true}
        />
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <HeaderBar
        title="Set Reminders"
        onBackPress={handleBackPress}
        showBackButton={true}
      />
      
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Text style={styles.title}>Set Reminders</Text>
            <Text style={styles.subtitle}>
              Configure maintenance and inspection intervals for your vehicle.
            </Text>

            <View style={styles.form}>
              <FormField
                label="Oil Service Interval (miles)"
                value={formData.oilServiceInterval}
                onChangeText={(value) => updateFormData('oilServiceInterval', value)}
                placeholder="Enter miles (e.g., 5000)"
                keyboardType="numeric"
                error={errors.includes('Oil service interval is required') ? 'Oil service interval is required' : errors.includes('Oil service interval must be a number') ? 'Oil service interval must be a number' : undefined}
              />

              <FormField
                label="Vehicle Inspection Interval (miles)"
                value={formData.vehicleInspectionInterval}
                onChangeText={(value) => updateFormData('vehicleInspectionInterval', value)}
                placeholder="Enter miles (e.g., 10000)"
                keyboardType="numeric"
                error={errors.includes('Vehicle inspection interval is required') ? 'Vehicle inspection interval is required' : errors.includes('Vehicle inspection interval must be a number') ? 'Vehicle inspection interval must be a number' : undefined}
              />

              <FormField
                label="Update Mileage Interval (months)"
                value={formData.updateMileageInterval}
                onChangeText={(value) => updateFormData('updateMileageInterval', value)}
                placeholder="Enter months (e.g., 3)"
                keyboardType="numeric"
                error={errors.includes('Update mileage interval is required') ? 'Update mileage interval is required' : errors.includes('Update mileage interval must be a number') ? 'Update mileage interval must be a number' : undefined}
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
                title="Save Reminders"
                onPress={handleSaveReminders}
                variant="primary"
                isLoading={isLoading}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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

export default RemindersScreen; 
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
import SelectorField from '../components/SelectorField';
import LoadingSpinner from '../components/LoadingSpinner';
import AdditionalInfoService, { AdditionalInfoFormData } from '../services/AdditionalInfoService';

interface AdditionalInfoScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<{ AdditionalInfo: { car: any } }, 'AdditionalInfo'>;
}

const AdditionalInfoScreen: React.FC<AdditionalInfoScreenProps> = ({ navigation, route }) => {
  const { car } = route.params;
  
  const [formData, setFormData] = useState<AdditionalInfoFormData>({
    chasisNumber: '',
    engineNumber: '',
    oilType: '',
    oilSAE: '',
    airPressure: '',
    fuelType: '',
    transmissionType: '',
  });

  const [errors, setErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load existing additional info when component mounts
  useEffect(() => {
    const loadAdditionalInfo = async () => {
      try {
        const existingInfo = await AdditionalInfoService.getAdditionalInfoByCarGuid(car.guid);
        if (existingInfo) {
          setFormData({
            chasisNumber: existingInfo.chasisNumber || '',
            engineNumber: existingInfo.engineNumber || '',
            oilType: existingInfo.oilType || '',
            oilSAE: existingInfo.oilSAE || '',
            airPressure: existingInfo.airPressure || '',
            fuelType: existingInfo.fuelType || '',
            transmissionType: existingInfo.transmissionType || '',
          });
        }
      } catch (error) {
        Alert.alert('Error', error instanceof Error ? error.message : 'Failed to load vehicle details');
      } finally {
        setIsLoading(false);
      }
    };

    loadAdditionalInfo();
  }, [car.guid]);

  const oilTypes = [
    { id: 'Synthetic', name: 'Synthetic' },
    { id: 'SemiSynthetic', name: 'Semi-Synthetic' },
    { id: 'Mineral', name: 'Mineral' },
  ];

  const oilSAEGrades = [
    { id: '0w-20', name: '0W-20' },
    { id: '0w-30', name: '0W-30' },
    { id: '5w-20', name: '5W-20' },
    { id: '5w-30', name: '5W-30' },
    { id: '5w-40', name: '5W-40' },
    { id: '10w-30', name: '10W-30' },
    { id: '10w-40', name: '10W-40' },
    { id: '15w-40', name: '15W-40' },
    { id: '20w-50', name: '20W-50' },
  ];

  const fuelTypes = [
    { id: 'gasoline', name: 'Gasoline' },
    { id: 'diesel', name: 'Diesel' },
    { id: 'hybrid', name: 'Hybrid' },
    { id: 'electric', name: 'Electric' },
    { id: 'lpg', name: 'LPG' },
  ];

  const transmissionTypes = [
    { id: 'automatic', name: 'Automatic' },
    { id: 'manual', name: 'Manual' },
  ];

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

    // Only validate numeric fields if they have a value
    if (formData.airPressure.trim() && isNaN(Number(formData.airPressure))) {
      newErrors.push('Air pressure must be a number');
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSaveAdditionalInfo = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      
      await AdditionalInfoService.saveAdditionalInfo(car.guid, formData);
      
      Alert.alert(
        'Success!',
        'Additional information has been saved successfully.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Error saving additional info:', error);
      Alert.alert('Error', 'Failed to save additional info. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <HeaderBar
          title="Additional Information"
          onBackPress={handleBackPress}
          showBackButton={true}
        />

        <FormField
          label="A/C Refrigerant Code"
          value={formData.acRefrigerantCode ?? ''}
          onChangeText={(value) => updateFormData('acRefrigerantCode', value)}
          placeholder="Enter refrigerant code"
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
        title="Additional Information"
        onBackPress={handleBackPress}
        showBackButton={true}
      />
      
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Text style={styles.title}>Additional Information</Text>
            <Text style={styles.subtitle}>
              Provide detailed technical specifications for your vehicle.
            </Text>

            <View style={styles.form}>
                             <FormField
                 label="Chassis Number"
                 value={formData.chasisNumber}
                 onChangeText={(value) => updateFormData('chasisNumber', value)}
                 placeholder="Enter chassis number"
               />

               <FormField
                 label="Engine Number"
                 value={formData.engineNumber}
                 onChangeText={(value) => updateFormData('engineNumber', value)}
                 placeholder="Enter engine number"
               />

                               <SelectorField
                  label="Oil Type"
                  value={formData.oilType}
                  onValueChange={(value) => updateFormData('oilType', value)}
                  options={oilTypes}
                  placeholder="Select oil type"
                  maxHeight={200}
                />

               <SelectorField
                 label="Oil SAE Grade"
                 value={formData.oilSAE}
                 onValueChange={(value) => updateFormData('oilSAE', value)}
                 options={oilSAEGrades}
                 placeholder="Select oil SAE grade"
               />

               <FormField
                 label="Air Pressure (PSI)"
                 value={formData.airPressure}
                 onChangeText={(value) => updateFormData('airPressure', value)}
                 placeholder="Enter air pressure (e.g., 32)"
                 keyboardType="numeric"
                 error={errors.includes('Air pressure must be a number') ? 'Air pressure must be a number' : undefined}
               />

                               <SelectorField
                  label="Fuel Type"
                  value={formData.fuelType}
                  onValueChange={(value) => updateFormData('fuelType', value)}
                  options={fuelTypes}
                  placeholder="Select fuel type"
                  maxHeight={220}
                />

               <SelectorField
                 label="Transmission Type"
                 value={formData.transmissionType}
                 onValueChange={(value) => updateFormData('transmissionType', value)}
                 options={transmissionTypes}
                 placeholder="Select transmission type"
                 maxHeight={120}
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
                title="Save Additional Info"
                onPress={handleSaveAdditionalInfo}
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

export default AdditionalInfoScreen; 
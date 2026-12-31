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
import { MainStackNavigationProp, MainStackRouteProp } from '../types/navigation';
import { RouteProp } from '@react-navigation/native';
import HeaderBar from '../components/HeaderBar';
import FormField from '../components/FormField';
import ActionButton from '../components/ActionButton';
import SelectorField from '../components/SelectorField';
import LoadingSpinner from '../components/LoadingSpinner';
import { getBrands, getModelsByBrand, CarBrand, CarModel } from '../constants/carData';
import CarService from '../services/CarService';

interface EditInfoScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<{ EditInfo: { car: any } }, 'EditInfo'>;
}

const EditInfoScreen: React.FC<EditInfoScreenProps> = ({ navigation, route }) => {
  const { car } = route.params;
  
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    alias: '',
    licensePlate: '',
    year: '',
    mileage: '',
    vehicleType: '',
  });

  const [errors, setErrors] = useState<string[]>([]);
  const [availableModels, setAvailableModels] = useState<CarModel[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const brands = getBrands();
  const vehicleTypes = [
    { id: 'car', name: 'Car' },
    { id: 'motorcycle', name: 'Motorcycle' },
  ];

  // Load car data when component mounts
  useEffect(() => {
    if (car) {
      setFormData({
        brand: car.brand || '',
        model: car.model || '',
        alias: car.alias || '',
        licensePlate: car.licensePlate || '',
        year: car.year ? car.year.toString() : '',
        mileage: car.mileage ? car.mileage.toString() : '',
        vehicleType: 'car', // Default to car since we don't have this field in Car type
      });
      
      // Set available models for the brand
      if (car.brand) {
        const models = getModelsByBrand(car.brand);
        setAvailableModels(models);
      }
    }
    setIsLoading(false);
  }, [car]);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const updateFormData = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // If brand changes, reset model and update available models
    if (field === 'brand') {
      setFormData(prev => ({ 
        ...prev, 
        brand: value,
        model: '' // Reset model when brand changes
      }));
      const models = getModelsByBrand(value);
      setAvailableModels(models);
    }
    
    // Clear field-specific error when user starts typing
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: string[] = [];

    if (!formData.brand.trim()) {
      newErrors.push('Brand is required');
    }

    if (!formData.model.trim()) {
      newErrors.push('Model is required');
    }

    if (!formData.licensePlate.trim()) {
      newErrors.push('License plate is required');
    }

    // Only validate year if it has a value
    if (formData.year.trim() && isNaN(Number(formData.year))) {
      newErrors.push('Year must be a number');
    }

    // Only validate mileage if it has a value
    if (formData.mileage.trim() && isNaN(Number(formData.mileage))) {
      newErrors.push('Mileage must be a number');
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSaveChanges = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      
      const updatedCarData = {
        brand: formData.brand,
        model: formData.model,
        alias: formData.alias || undefined,
        licensePlate: formData.licensePlate,
        year: formData.year.trim() ? parseInt(formData.year) : 0,
        mileage: formData.mileage.trim() ? parseInt(formData.mileage) : 0,
        // Note: vehicleType is not part of the Car interface, so we don't save it
      };

      const updatedCar = await CarService.updateCar(car.guid, updatedCarData);
      
      if (updatedCar) {
        Alert.alert(
          'Success!',
          'Vehicle information has been updated successfully.',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        Alert.alert('Error', 'Failed to update vehicle information. Please try again.');
      }
    } catch (error) {
      console.error('Error updating car:', error);
      Alert.alert('Error', 'Failed to update vehicle information. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <HeaderBar
          title="Edit Information"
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
        title="Edit Information"
        onBackPress={handleBackPress}
        showBackButton={true}
      />
      
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Text style={styles.title}>Edit Vehicle Information</Text>
            <Text style={styles.subtitle}>
              Update your vehicle details and specifications.
            </Text>

            <View style={styles.form}>
              <SelectorField
                label="Brand"
                value={formData.brand}
                onValueChange={(value) => updateFormData('brand', value)}
                options={brands.map(brand => ({ id: brand.id, name: brand.name }))}
                placeholder="Select a brand"
                error={errors.includes('Brand is required') ? 'Brand is required' : undefined}
                searchable={true}
              />

              <SelectorField
                label="Model"
                value={formData.model}
                onValueChange={(value) => updateFormData('model', value)}
                options={availableModels.map(model => ({ id: model.id, name: model.name }))}
                placeholder={formData.brand ? "Select a model" : "Select a brand first"}
                error={errors.includes('Model is required') ? 'Model is required' : undefined}
                searchable={true}
                disabled={!formData.brand}
              />

              <FormField
                label="Alias (Optional)"
                value={formData.alias}
                onChangeText={(value) => updateFormData('alias', value)}
                placeholder="Enter vehicle alias"
              />

              <FormField
                label="License Plate"
                value={formData.licensePlate}
                onChangeText={(value) => updateFormData('licensePlate', value)}
                placeholder="Enter license plate"
                error={errors.includes('License plate is required') ? 'License plate is required' : undefined}
              />

              <FormField
                label="Year (Optional)"
                value={formData.year}
                onChangeText={(value) => updateFormData('year', value)}
                placeholder="Enter year (e.g., 2020)"
                keyboardType="numeric"
                error={errors.includes('Year must be a number') ? 'Year must be a number' : undefined}
              />

              <FormField
                label="Mileage (Optional)"
                value={formData.mileage}
                onChangeText={(value) => updateFormData('mileage', value)}
                placeholder="Enter mileage"
                keyboardType="numeric"
                error={errors.includes('Mileage must be a number') ? 'Mileage must be a number' : undefined}
              />

                             <SelectorField
                 label="Vehicle Type (Optional)"
                 value={formData.vehicleType}
                 onValueChange={(value) => updateFormData('vehicleType', value)}
                 options={vehicleTypes.map(type => ({ id: type.id, name: type.name }))}
                 placeholder="Select vehicle type"
                 searchable={false}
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
                title="Save Changes"
                onPress={handleSaveChanges}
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

export default EditInfoScreen; 
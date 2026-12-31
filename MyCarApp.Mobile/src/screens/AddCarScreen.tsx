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
import { AddCarFormData } from '../types';
import HeaderBar from '../components/HeaderBar';
import FormField from '../components/FormField';
import ActionButton from '../components/ActionButton';
import PhotoSelector from '../components/PhotoSelector';
import SelectorField from '../components/SelectorField';
import CarService from '../services/CarService';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { getBrands, getModelsByBrand, CarBrand, CarModel } from '../constants/carData';

interface AddCarScreenProps {
  navigation: MainStackNavigationProp;
}

const AddCarScreen: React.FC<AddCarScreenProps> = ({ navigation }) => {
  const [formData, setFormData] = useState<AddCarFormData>({
    brand: '',
    model: '',
    alias: '',
    licensePlate: '',
    year: '',
    mileage: '',
    vehicleType: 'Car',
    photo: undefined,
  });

  const [errors, setErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [availableModels, setAvailableModels] = useState<CarModel[]>([]);

  const brands = getBrands();
  const vehicleTypes = [
    { id: 'Car', name: 'Car' },
    { id: 'Motorcycle', name: 'Motorcycle' },
  ];

  const updateFormData = (field: keyof AddCarFormData, value: string) => {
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

  const updatePhoto = (photo?: string) => {
    setFormData(prev => ({ ...prev, photo }));
  };

  const validateForm = (): boolean => {
    const validation = CarService.validateCarData(formData);
    const formErrors = [...validation.errors];
    if (formData.year?.trim() && (!Number.isInteger(Number(formData.year)) || Number(formData.year) < 1886)) {
      formErrors.push('Year must be a valid whole number');
    }
    if (formData.mileage?.trim() && (!Number.isInteger(Number(formData.mileage)) || Number(formData.mileage) < 0)) {
      formErrors.push('Mileage must be a non-negative whole number');
    }
    setErrors(formErrors);
    return formErrors.length === 0;
  };

  const handleAddCar = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const newCar = await CarService.addCar(formData);
      let successMessage = `Car "${newCar.brand} ${newCar.model}" has been added successfully.`;
      if (formData.photo && !formData.photo.startsWith('http')) {
        try {
          await CarService.uploadPhoto(newCar.guid, formData.photo);
        } catch (photoError) {
          successMessage += ` The car was saved, but its photo could not be uploaded: ${
            photoError instanceof Error ? photoError.message : 'Please try again from car details.'
          }`;
        }
      }
      
      Alert.alert(
        'Success!',
        successMessage,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err && typeof err.message === 'string'
            ? err.message
            : 'Failed to add car. Please try again.';
      setError(message);
      console.error('Error adding car:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackPress = () => {
    // Check if form has data before navigating back
    const hasData = Object.values(formData).some(value => 
      value !== undefined && value !== null && value.toString().trim() !== ''
    );
    
    if (hasData) {
      Alert.alert(
        'Discard Changes?',
        'You have unsaved changes. Are you sure you want to go back?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <HeaderBar
        title="Add New Car"
        onBackPress={handleBackPress}
      />

      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {error && (
            <ErrorMessage 
              message={error} 
              onDismiss={() => setError(null)}
            />
          )}

          <View style={styles.formContainer}>
            <Text style={styles.formTitle}>Car Information</Text>
            <Text style={styles.formSubtitle}>
              Fill in the details of your vehicle
            </Text>

            <PhotoSelector
              photo={formData.photo}
              onPhotoChange={updatePhoto}
              brand={formData.brand}
            />

            <SelectorField
              label="Brand"
              value={formData.brand}
              onValueChange={(value) => updateFormData('brand', value)}
              options={brands.map(brand => ({ id: brand.id, name: brand.name }))}
              placeholder="Select a brand"
              error={errors.find(e => e.includes('Brand'))}
              searchable={true}
            />

            <SelectorField
              label="Model"
              value={formData.model}
              onValueChange={(value) => updateFormData('model', value)}
              options={availableModels.map(model => ({ id: model.id, name: model.name }))}
              placeholder={formData.brand ? "Select a model" : "Select a brand first"}
              error={errors.find(e => e.includes('Model'))}
              searchable={true}
              disabled={!formData.brand}
            />

            <FormField
              label="Alias"
              value={formData.alias}
              onChangeText={(text) => updateFormData('alias', text)}
              placeholder="e.g., My Daily Driver, Work Car"
              isOptional={true}
              autoCapitalize="words"
            />

            <FormField
              label="License Plate"
              value={formData.licensePlate}
              onChangeText={(text) => updateFormData('licensePlate', text.toUpperCase())}
              placeholder="e.g., ABC-1234"
              error={errors.find(e => e.includes('License plate'))}
              autoCapitalize="none"
            />

            <FormField
              label="Year"
              value={formData.year ?? ''}
              onChangeText={(text) => updateFormData('year', text)}
              placeholder="e.g., 2020"
              keyboardType="numeric"
              error={errors.find(e => e.startsWith('Year'))}
              isOptional={true}
            />

            <FormField
              label="Mileage (km)"
              value={formData.mileage ?? ''}
              onChangeText={(text) => updateFormData('mileage', text)}
              placeholder="e.g., 50000"
              keyboardType="numeric"
              error={errors.find(e => e.startsWith('Mileage'))}
              isOptional={true}
            />

            <SelectorField
              label="Vehicle Type"
              value={formData.vehicleType ?? 'Car'}
              onValueChange={(value) => updateFormData('vehicleType', value)}
              options={vehicleTypes}
              placeholder="Select vehicle type"
            />

            <View style={styles.buttonContainer}>
              <ActionButton
                title="Add Car"
                onPress={handleAddCar}
                isLoading={isLoading}
                disabled={isLoading}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {isLoading && <LoadingSpinner />}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  formContainer: {
    padding: 20,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
    lineHeight: 22,
  },
  buttonContainer: {
    marginTop: 20,
  },
});

export default AddCarScreen; 
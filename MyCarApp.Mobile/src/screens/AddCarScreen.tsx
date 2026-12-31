import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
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
import { useAuth } from '../context/AuthContext';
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
import VehiclePhotoStorageService from '../services/VehiclePhotoStorageService';
import {
  getVehicleBrands,
  getVehicleModels,
  OTHER_BRAND_ID,
  OTHER_MODEL_ID,
  VehicleCategory,
} from '../constants/vehicleOptions';

interface AddCarScreenProps {
  navigation: MainStackNavigationProp;
}

const AddCarScreen: React.FC<AddCarScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const darkMode = user?.darkMode ?? false;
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

  const vehicleType: VehicleCategory =
    formData.vehicleType === 'Motorcycle' ? 'Motorcycle' : 'Car';
  const brands = [
    ...getVehicleBrands(vehicleType).map(name => ({ id: name, name })),
    { id: OTHER_BRAND_ID, name: t('addCar.otherBrands') },
  ];
  const availableModels = formData.brand === OTHER_BRAND_ID
    ? [{ id: OTHER_MODEL_ID, name: t('addCar.otherModels') }]
    : getVehicleModels(vehicleType, formData.brand).map(name => ({ id: name, name }));
  const vehicleTypes = [
    { id: 'Car', name: t('addCar.car') },
    { id: 'Motorcycle', name: t('addCar.motorcycle') },
  ];

  const updateFormData = (field: keyof AddCarFormData, value: string) => {
    setFormData(prev => {
      if (field === 'vehicleType') {
        return { ...prev, vehicleType: value, brand: '', model: '' };
      }
      if (field === 'brand') {
        return { ...prev, brand: value, model: '' };
      }
      return { ...prev, [field]: value };
    });
    setErrors([]);
  };

  const updatePhoto = (photo?: string) => {
    setFormData(prev => ({ ...prev, photo }));
  };

  const validateForm = (): boolean => {
    const validation = CarService.validateCarData(formData);
    const formErrors = validation.errors.map(validationError => {
      switch (validationError) {
        case 'Brand is required':
          return t('addCar.brandRequired');
        case 'Model is required':
          return t('addCar.modelRequired');
        case 'License plate is required':
          return t('addCar.licensePlateRequired');
        default:
          return validationError;
      }
    });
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
      const newCar = await CarService.addCar({
        ...formData,
        brand: brands.find(brand => brand.id === formData.brand)?.name ?? formData.brand,
        model: availableModels.find(model => model.id === formData.model)?.name ?? formData.model,
        vehicleType,
      });
      let successMessage = t('addCar.addSuccessMessage', {
        vehicleName: `${newCar.brand} ${newCar.model}`,
      });
      if (formData.photo) {
        try {
          if (!user?.id) {
            throw new Error(t('addCar.photoSaveRetry'));
          }
          await VehiclePhotoStorageService.savePhoto(user.id, newCar.guid, formData.photo);
        } catch (photoError) {
          const saveError = photoError instanceof Error
            ? photoError.message
            : t('addCar.photoSaveRetry');
          successMessage += ` ${t('addCar.photoSaveWarning', { error: saveError })}`;
        }
      }
      
      Alert.alert(
        t('addCar.addSuccessTitle'),
        successMessage,
        [
          {
            text: t('common.ok'),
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
            : t('addCar.addError');
      setError(message);
      console.error('Error adding car:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackPress = () => {
    const hasData = Boolean(
      formData.brand ||
      formData.model ||
      formData.alias?.trim() ||
      formData.licensePlate.trim() ||
      formData.photo ||
      formData.vehicleType !== 'Car'
    );
    
    if (hasData) {
      Alert.alert(
        t('addCar.discardTitle'),
        t('addCar.discardMessage'),
        [
          {
            text: t('common.cancel'),
            style: 'cancel',
          },
          {
            text: t('addCar.discard'),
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
    <SafeAreaView style={[styles.container, darkMode && styles.darkContainer]}>
      <HeaderBar
        title={t('addCar.title')}
        backLabel={t('common.back')}
        onBackPress={handleBackPress}
        darkMode={darkMode}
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
              darkMode={darkMode}
              dismissLabel={t('common.dismiss')}
            />
          )}

          <View style={styles.formContainer}>
            <Text style={[styles.formTitle, darkMode && styles.darkPrimaryText]}>
              {t('addCar.formTitle')}
            </Text>
            <Text style={[styles.formSubtitle, darkMode && styles.darkSecondaryText]}>
              {t('addCar.formSubtitle')}
            </Text>

            <PhotoSelector
              photo={formData.photo}
              onPhotoChange={updatePhoto}
              vehicleType={vehicleType}
              darkMode={darkMode}
            />

            <SelectorField
              label={t('addCar.vehicleType')}
              value={vehicleType}
              onValueChange={value => updateFormData('vehicleType', value)}
              options={vehicleTypes}
              placeholder={t('addCar.selectVehicleType')}
              darkMode={darkMode}
            />

            <SelectorField
              label={t('addCar.brand')}
              value={formData.brand}
              onValueChange={value => updateFormData('brand', value)}
              options={brands}
              placeholder={t('addCar.selectBrand')}
              error={errors.find(e => e === t('addCar.brandRequired'))}
              searchable={true}
              searchPlaceholder={t('addCar.search')}
              noResultsLabel={t('addCar.noSearchResults')}
              darkMode={darkMode}
            />

            <SelectorField
              label={t('addCar.model')}
              value={formData.model}
              onValueChange={value => updateFormData('model', value)}
              options={availableModels}
              placeholder={formData.brand ? t('addCar.selectModel') : t('addCar.selectBrandFirst')}
              error={errors.find(e => e === t('addCar.modelRequired'))}
              searchable={true}
              disabled={!formData.brand}
              searchPlaceholder={t('addCar.search')}
              noResultsLabel={t('addCar.noSearchResults')}
              darkMode={darkMode}
            />

            <FormField
              label={t('addCar.alias')}
              value={formData.alias}
              onChangeText={text => updateFormData('alias', text)}
              placeholder={t('addCar.aliasPlaceholder')}
              isOptional={true}
              autoCapitalize="words"
              optionalLabel={t('addCar.optional')}
              darkMode={darkMode}
            />

            <FormField
              label={t('addCar.licensePlate')}
              value={formData.licensePlate}
              onChangeText={text => updateFormData('licensePlate', text.toUpperCase())}
              placeholder={t('addCar.licensePlatePlaceholder')}
              error={errors.find(e => e === t('addCar.licensePlateRequired'))}
              autoCapitalize="none"
              darkMode={darkMode}
            />

            <View style={styles.buttonContainer}>
              <ActionButton
                title={t('addCar.addVehicle')}
                onPress={handleAddCar}
                isLoading={isLoading}
                disabled={isLoading}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {isLoading && <LoadingSpinner color={darkMode ? '#f3f4f6' : undefined} />}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  darkContainer: {
    backgroundColor: '#111827',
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
  darkPrimaryText: {
    color: '#f3f4f6',
  },
  formSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
    lineHeight: 22,
  },
  darkSecondaryText: {
    color: '#cbd5e1',
  },
  buttonContainer: {
    marginTop: 20,
  },
});

export default AddCarScreen; 
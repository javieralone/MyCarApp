import React, { useState } from 'react';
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
import { RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { MainStackNavigationProp, MainStackParamList } from '../types/navigation';
import { Car } from '../types';
import HeaderBar from '../components/HeaderBar';
import FormField from '../components/FormField';
import ActionButton from '../components/ActionButton';
import SelectorField from '../components/SelectorField';
import { getVehicleBrands, getVehicleModels, VehicleCategory } from '../constants/vehicleOptions';
import CarService from '../services/CarService';

interface EditInfoScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<MainStackParamList, 'EditInfo'>;
}

type ValidationError =
  | 'brandRequired'
  | 'modelRequired'
  | 'licensePlateRequired'
  | 'yearMustBeNumber'
  | 'mileageMustBeNumber';

interface EditInfoFormData {
  brand: string;
  model: string;
  alias: string;
  licensePlate: string;
  year: string;
  mileage: string;
  vehicleType: VehicleCategory;
}

const getVehicleCategory = (vehicleType?: string): VehicleCategory =>
  vehicleType?.toLowerCase() === 'motorcycle' ? 'Motorcycle' : 'Car';

const createInitialFormData = (car: Car): EditInfoFormData => ({
  brand: car.brand ?? '',
  model: car.model ?? '',
  alias: car.alias ?? '',
  licensePlate: car.licensePlate ?? '',
  year: car.year > 0 ? String(car.year) : '',
  mileage: car.mileage > 0 ? String(car.mileage) : '',
  vehicleType: getVehicleCategory(car.vehicleType),
});

const EditInfoScreen: React.FC<EditInfoScreenProps> = ({ navigation, route }) => {
  const { car } = route.params;
  const { user } = useAuth();
  const { t } = useTranslation();
  const darkMode = user?.darkMode ?? false;
  const [formData, setFormData] = useState(() => createInitialFormData(car));
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const vehicleTypes = [
    { id: 'Car', name: t('addCar.car') },
    { id: 'Motorcycle', name: t('addCar.motorcycle') },
  ];
  const brandOptions = getVehicleBrands(formData.vehicleType).map(brand => ({
    id: brand,
    name: brand,
  }));
  if (formData.brand && !brandOptions.some(option => option.id === formData.brand)) {
    brandOptions.unshift({ id: formData.brand, name: formData.brand });
  }

  const modelOptions = getVehicleModels(formData.vehicleType, formData.brand).map(model => ({
    id: model,
    name: model,
  }));
  if (formData.model && !modelOptions.some(option => option.id === formData.model)) {
    modelOptions.unshift({ id: formData.model, name: formData.model });
  }

  const updateFormData = (field: keyof EditInfoFormData, value: string) => {
    setFormData(previous => {
      if (field === 'vehicleType') {
        return {
          ...previous,
          vehicleType: value === 'Motorcycle' ? 'Motorcycle' : 'Car',
          brand: '',
          model: '',
        };
      }
      if (field === 'brand') {
        return { ...previous, brand: value, model: '' };
      }
      return { ...previous, [field]: value };
    });
    setErrors([]);
  };

  const validateForm = (): boolean => {
    const validationErrors: ValidationError[] = [];
    if (!formData.brand.trim()) validationErrors.push('brandRequired');
    if (!formData.model.trim()) validationErrors.push('modelRequired');
    if (!formData.licensePlate.trim()) validationErrors.push('licensePlateRequired');
    if (formData.year.trim() && Number.isNaN(Number(formData.year))) {
      validationErrors.push('yearMustBeNumber');
    }
    if (formData.mileage.trim() && Number.isNaN(Number(formData.mileage))) {
      validationErrors.push('mileageMustBeNumber');
    }

    setErrors(validationErrors);
    return validationErrors.length === 0;
  };

  const handleSaveChanges = async () => {
    if (!validateForm()) return;

    try {
      setIsSaving(true);
      await CarService.updateCar(car.guid, {
        brand: formData.brand,
        model: formData.model,
        alias: formData.alias || undefined,
        licensePlate: formData.licensePlate,
        year: formData.year.trim() ? Number(formData.year) : 0,
        mileage: formData.mileage.trim() ? Number(formData.mileage) : 0,
        vehicleType: formData.vehicleType,
      });

      Alert.alert(t('common.success'), t('editInfo.saved'), [
        { text: t('common.ok'), onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error('Error updating vehicle information:', error);
      Alert.alert(
        t('common.error'),
        error instanceof Error ? error.message : t('editInfo.saveError'),
      );
    } finally {
      setIsSaving(false);
    }
  };

  const errorMessage = (error: ValidationError): string => t(`editInfo.validation.${error}`);

  return (
    <SafeAreaView style={[styles.container, darkMode && styles.darkContainer]}>
      <HeaderBar
        title={t('editInfo.title')}
        backLabel={t('common.back')}
        onBackPress={() => navigation.goBack()}
        showBackButton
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
          <View style={styles.content}>
            <Text style={[styles.title, darkMode && styles.darkPrimaryText]}>
              {t('editInfo.formTitle')}
            </Text>
            <Text style={[styles.subtitle, darkMode && styles.darkSecondaryText]}>
              {t('editInfo.formSubtitle')}
            </Text>

            <View style={[styles.form, darkMode && styles.darkForm]}>
              <SelectorField
                label={t('addCar.vehicleType')}
                value={formData.vehicleType}
                onValueChange={value => updateFormData('vehicleType', value)}
                options={vehicleTypes}
                placeholder={t('addCar.selectVehicleType')}
                darkMode={darkMode}
              />

              <SelectorField
                label={t('addCar.brand')}
                value={formData.brand}
                onValueChange={value => updateFormData('brand', value)}
                options={brandOptions}
                placeholder={t('addCar.selectBrand')}
                error={errors.includes('brandRequired') ? errorMessage('brandRequired') : undefined}
                searchable
                searchPlaceholder={t('addCar.search')}
                noResultsLabel={t('addCar.noSearchResults')}
                darkMode={darkMode}
              />

              <SelectorField
                label={t('addCar.model')}
                value={formData.model}
                onValueChange={value => updateFormData('model', value)}
                options={modelOptions}
                placeholder={formData.brand ? t('addCar.selectModel') : t('addCar.selectBrandFirst')}
                error={errors.includes('modelRequired') ? errorMessage('modelRequired') : undefined}
                searchable
                disabled={!formData.brand}
                searchPlaceholder={t('addCar.search')}
                noResultsLabel={t('addCar.noSearchResults')}
                darkMode={darkMode}
              />

              <FormField
                label={t('editInfo.alias')}
                value={formData.alias}
                onChangeText={value => updateFormData('alias', value)}
                placeholder={t('editInfo.aliasPlaceholder')}
                isOptional
                optionalLabel={t('addCar.optional')}
                darkMode={darkMode}
              />

              <FormField
                label={t('addCar.licensePlate')}
                value={formData.licensePlate}
                onChangeText={value => updateFormData('licensePlate', value)}
                placeholder={t('editInfo.licensePlatePlaceholder')}
                error={errors.includes('licensePlateRequired')
                  ? errorMessage('licensePlateRequired')
                  : undefined}
                autoCapitalize="characters"
                darkMode={darkMode}
              />

              <FormField
                label={t('editInfo.year')}
                value={formData.year}
                onChangeText={value => updateFormData('year', value)}
                placeholder={t('editInfo.yearPlaceholder')}
                isOptional
                optionalLabel={t('addCar.optional')}
                keyboardType="numeric"
                error={errors.includes('yearMustBeNumber') ? errorMessage('yearMustBeNumber') : undefined}
                darkMode={darkMode}
              />

              <FormField
                label={t('editInfo.mileage')}
                value={formData.mileage}
                onChangeText={value => updateFormData('mileage', value)}
                placeholder={t('editInfo.mileagePlaceholder')}
                isOptional
                optionalLabel={t('addCar.optional')}
                keyboardType="numeric"
                error={errors.includes('mileageMustBeNumber')
                  ? errorMessage('mileageMustBeNumber')
                  : undefined}
                darkMode={darkMode}
              />

              {errors.length > 0 && (
                <View style={styles.errorContainer}>
                  {errors.map(error => (
                    <Text key={error} style={styles.errorText}>
                      • {errorMessage(error)}
                    </Text>
                  ))}
                </View>
              )}

              <ActionButton
                title={t('editInfo.saveChanges')}
                onPress={handleSaveChanges}
                isLoading={isSaving}
                disabled={isSaving}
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
    paddingBottom: 32,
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
  darkPrimaryText: {
    color: '#f3f4f6',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 32,
    lineHeight: 24,
  },
  darkSecondaryText: {
    color: '#cbd5e1',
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
  darkForm: {
    backgroundColor: '#1f2937',
  },
  errorContainer: {
    marginTop: 4,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    color: '#dc2626',
    marginBottom: 4,
  },
});

export default EditInfoScreen;

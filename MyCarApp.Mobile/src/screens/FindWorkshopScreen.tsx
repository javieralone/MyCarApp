import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainStackNavigationProp } from '../types/navigation';
import { FindWorkshopFormData, Car, WorkshopServiceType } from '../types';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import HeaderBar from '../components/HeaderBar';
import ActionButton from '../components/ActionButton';
import SelectorField from '../components/SelectorField';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import CarService from '../services/CarService';
import WorkshopService, { WorkshopSearchValidationError } from '../services/WorkshopService';
import { getVehicleBrands, getVehicleModels, VehicleCategory } from '../constants/vehicleOptions';
import * as Location from 'expo-location';

interface FindWorkshopScreenProps {
  navigation: MainStackNavigationProp;
}

const FindWorkshopScreen: React.FC<FindWorkshopScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const darkMode = user?.darkMode ?? false;
  const [formData, setFormData] = useState<FindWorkshopFormData>({
    selectedCarId: undefined,
    vehicleType: 'Car',
    brand: '',
    model: '',
    serviceType: '',
  });

  const [cars, setCars] = useState<Car[]>([]);
  const [errors, setErrors] = useState<WorkshopSearchValidationError[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingCars, setIsLoadingCars] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [serviceTypes, setServiceTypes] = useState<WorkshopServiceType[]>([]);

  const vehicleCategory: VehicleCategory =
    formData.vehicleType === 'Motorcycle' ? 'Motorcycle' : 'Car';
  const brands = getVehicleBrands(vehicleCategory).map(brand => ({ id: brand, name: brand }));

  useEffect(() => {
    loadCars();
    loadServiceTypes();
  }, []);

  const loadCars = async () => {
    try {
      setIsLoadingCars(true);
      const carsData = await CarService.getAllCars();
      setCars(carsData.filter(car => !car.hasActiveAppointment));
    } catch (error) {
      console.error('Error loading cars:', error);
      setError(t('findWorkshop.loadCarsError'));
    } finally {
      setIsLoadingCars(false);
    }
  };

  const loadServiceTypes = async () => {
    try {
      setServiceTypes(await WorkshopService.getServiceTypes());
    } catch (error) {
      setError(error instanceof Error ? error.message : t('findWorkshop.loadServiceTypesError'));
    }
  };

  const updateFormData = (field: keyof FindWorkshopFormData, value: string) => {
    if (field === 'vehicleType') {
      const vehicleType = value === 'Truck' || value === 'Motorcycle' ? value : 'Car';
      setFormData(previous => ({
        ...previous,
        selectedCarId: undefined,
        vehicleType,
        brand: '',
        model: '',
      }));
      setAvailableModels([]);
    } else if (field === 'brand') {
      setFormData(previous => ({ ...previous, brand: value, model: '' }));
      setAvailableModels(getVehicleModels(vehicleCategory, value));
    } else {
      setFormData(previous => ({ ...previous, [field]: value }));
    }
    if (errors.length > 0) setErrors([]);
  };

  const handleCarSelection = (carId: string) => {
    const selectedCar = cars.find(car => car.guid === carId);
    if (selectedCar) {
      setFormData(prev => ({
        ...prev,
        selectedCarId: carId,
        vehicleType: selectedCar.vehicleType === 'Motorcycle'
          ? 'Motorcycle'
          : selectedCar.vehicleType === 'Truck' ? 'Truck' : 'Car',
        brand: selectedCar.brand,
        model: selectedCar.model,
      }));
      const selectedCategory: VehicleCategory =
        selectedCar.vehicleType === 'Motorcycle' ? 'Motorcycle' : 'Car';
      setAvailableModels(getVehicleModels(selectedCategory, selectedCar.brand));
    }
  };

  const handleClearCarSelection = () => {
    setFormData(prev => ({
      ...prev,
      selectedCarId: undefined,
      brand: '',
      model: '',
    }));
    setAvailableModels([]);
  };

  const validateForm = (): boolean => {
    const validation = WorkshopService.validateSearchForm(formData);
    setErrors(validation.errors);
    return validation.isValid;
  };

  const handleSearch = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        throw new Error(t('findWorkshop.locationPermissionError'));
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      navigation.navigate('WorkshopResults', {
        formData,
        location: {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('findWorkshop.searchError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  const renderHeader = () => (
    <View style={styles.headerSection}>
      <Text style={[styles.headerTitle, darkMode && styles.darkPrimaryText]}>
        {t('findWorkshop.headerTitle')}
      </Text>
      <Text style={[styles.headerSubtitle, darkMode && styles.darkSecondaryText]}>
        {t('findWorkshop.headerSubtitle')}
      </Text>
    </View>
  );

  const renderCarSelection = () => (
    <View style={[styles.card, darkMode && styles.darkCard]}>
      <View style={styles.cardHeader}>
        <View style={[styles.cardIcon, darkMode && styles.darkCardIcon]}>
          <Text style={styles.iconText}>🚗</Text>
        </View>
        <View style={styles.cardTitleContainer}>
          <Text style={[styles.cardTitle, darkMode && styles.darkPrimaryText]}>
            {t('findWorkshop.vehicleInformation')}
          </Text>
          <Text style={[styles.cardSubtitle, darkMode && styles.darkSecondaryText]}>
            {t('findWorkshop.vehicleInformationSubtitle')}
          </Text>
        </View>
      </View>

      {cars.length > 0 ? (
        <View style={styles.fieldContainer}>
          <SelectorField
            label={t('findWorkshop.savedCars')}
            value={formData.selectedCarId || ''}
            onValueChange={handleCarSelection}
            options={cars.map(car => ({ 
              id: car.guid, 
              name: `${car.brand} ${car.model}${car.alias ? ` (${car.alias})` : ''}` 
            }))}
            placeholder={t('findWorkshop.selectSavedCar')}
            darkMode={darkMode}
            searchPlaceholder={t('addCar.search')}
            noResultsLabel={t('addCar.noSearchResults')}
          />
        </View>
      ) : null}

      <View style={styles.fieldContainer}>
        <SelectorField
          label={t('findWorkshop.vehicleType')}
          value={formData.vehicleType}
          onValueChange={value => updateFormData('vehicleType', value)}
          options={[
            { id: 'Car', name: t('findWorkshop.car') },
            { id: 'Truck', name: t('findWorkshop.truck') },
            { id: 'Motorcycle', name: t('findWorkshop.motorcycle') },
          ]}
          placeholder={t('findWorkshop.selectVehicleType')}
          disabled={!!formData.selectedCarId}
          darkMode={darkMode}
        />
      </View>

      {formData.selectedCarId ? (
        <View style={styles.clearButtonContainer}>
          <TouchableOpacity
            style={[styles.clearButton, darkMode && styles.darkClearButton]}
            onPress={handleClearCarSelection}
          >
            <Text style={[styles.clearButtonText, darkMode && styles.darkSecondaryText]}>
              {t('findWorkshop.clearSelection')}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );

  const renderBrandAndModel = () => (
    <View style={[styles.card, darkMode && styles.darkCard]}>
      <View style={styles.cardHeader}>
        <View style={[styles.cardIcon, darkMode && styles.darkCardIcon]}>
          <Text style={styles.iconText}>🔧</Text>
        </View>
        <View style={styles.cardTitleContainer}>
          <Text style={[styles.cardTitle, darkMode && styles.darkPrimaryText]}>
            {t('findWorkshop.vehicleDetails')}
          </Text>
          <Text style={[styles.cardSubtitle, darkMode && styles.darkSecondaryText]}>
            {t('findWorkshop.vehicleDetailsSubtitle')}
          </Text>
        </View>
      </View>

      <View style={styles.fieldContainer}>
        <SelectorField
          label={t('addCar.brand')}
          value={formData.brand}
          onValueChange={(value) => updateFormData('brand', value)}
          options={brands.map(brand => ({ id: brand.id, name: brand.name }))}
          placeholder={t('addCar.selectBrand')}
          error={errors.includes('brandRequired') ? t('findWorkshop.brandRequired') : undefined}
          searchable={true}
          disabled={!!formData.selectedCarId}
          searchPlaceholder={t('addCar.search')}
          noResultsLabel={t('addCar.noSearchResults')}
          darkMode={darkMode}
        />
      </View>

      <View style={styles.fieldContainer}>
        <SelectorField
          label={t('addCar.model')}
          value={formData.model}
          onValueChange={(value) => updateFormData('model', value)}
          options={availableModels.map(model => ({ id: model, name: model }))}
          placeholder={formData.brand ? t('addCar.selectModel') : t('addCar.selectBrandFirst')}
          error={errors.includes('modelRequired') ? t('findWorkshop.modelRequired') : undefined}
          searchable={true}
          disabled={!formData.brand || !!formData.selectedCarId}
          searchPlaceholder={t('addCar.search')}
          noResultsLabel={t('addCar.noSearchResults')}
          darkMode={darkMode}
        />
      </View>
    </View>
  );

  const renderServiceSelection = () => (
    <View style={[styles.card, darkMode && styles.darkCard]}>
      <View style={styles.cardHeader}>
        <View style={[styles.cardIcon, darkMode && styles.darkCardIcon]}>
          <Text style={styles.iconText}>⚙️</Text>
        </View>
        <View style={styles.cardTitleContainer}>
          <Text style={[styles.cardTitle, darkMode && styles.darkPrimaryText]}>
            {t('findWorkshop.serviceTypeTitle')}
          </Text>
          <Text style={[styles.cardSubtitle, darkMode && styles.darkSecondaryText]}>
            {t('findWorkshop.serviceTypeSubtitle')}
          </Text>
        </View>
      </View>

      <View style={styles.fieldContainer}>
        <SelectorField
          label={t('findWorkshop.serviceType')}
          value={formData.serviceType}
          onValueChange={(value) => updateFormData('serviceType', value)}
          options={serviceTypes.map(service => ({
            id: service.id,
            name: t(`findWorkshop.serviceTypes.${service.id}`, { defaultValue: service.name }),
          }))}
          placeholder={t('findWorkshop.selectServiceType')}
          error={errors.includes('serviceTypeRequired')
            ? t('findWorkshop.serviceTypeRequired')
            : undefined}
          searchable={true}
          searchPlaceholder={t('addCar.search')}
          noResultsLabel={t('addCar.noSearchResults')}
          darkMode={darkMode}
        />
      </View>
    </View>
  );

  const renderSearchButton = () => (
    <View style={styles.searchButtonContainer}>
      <ActionButton
        title={t('findWorkshop.searchWorkshops')}
        onPress={handleSearch}
        isLoading={isLoading}
        disabled={isLoading}
      />
      <Text style={[styles.searchButtonSubtext, darkMode && styles.darkSecondaryText]}>
        {t('findWorkshop.searchButtonSubtext')}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, darkMode && styles.darkContainer]}>
      <HeaderBar
        title={t('findWorkshop.title')}
        backLabel={t('common.back')}
        onBackPress={handleBackPress}
        darkMode={darkMode}
      />

      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          style={[styles.scrollView, darkMode && styles.darkContainer]}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {error ? (
            <ErrorMessage 
              message={error} 
              onDismiss={() => setError(null)}
              darkMode={darkMode}
              dismissLabel={t('common.dismiss')}
            />
          ) : null}

          <View style={styles.content}>
            {isLoadingCars ? (
              <View style={styles.loadingContainer}>
                <LoadingSpinner color={darkMode ? '#f3f4f6' : undefined} />
                <Text style={[styles.loadingText, darkMode && styles.darkSecondaryText]}>
                  {t('findWorkshop.loadingCars')}
                </Text>
              </View>
            ) : (
              <>
                {renderHeader()}
                {renderCarSelection()}
                {renderBrandAndModel()}
                {renderServiceSelection()}
                {renderSearchButton()}
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {isLoading ? <LoadingSpinner color={darkMode ? '#f3f4f6' : undefined} /> : null}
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
    paddingBottom: 20,
  },
  content: {
    padding: 16,
  },
  headerSection: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 6,
  },
  darkPrimaryText: {
    color: '#f3f4f6',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  darkSecondaryText: {
    color: '#cbd5e1',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  darkCard: {
    backgroundColor: '#1f2937',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  darkCardIcon: {
    backgroundColor: '#374151',
  },
  iconText: {
    fontSize: 18,
  },
  cardTitleContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  fieldContainer: {
    marginBottom: 12,
  },
  clearButtonContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  clearButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  darkClearButton: {
    backgroundColor: '#374151',
    borderColor: '#4b5563',
  },
  clearButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  searchButtonContainer: {
    alignItems: 'center',
    marginTop: 16,
  },
  searchButtonSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 6,
    textAlign: 'center',
  },
  loadingContainer: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
});

export default FindWorkshopScreen; 
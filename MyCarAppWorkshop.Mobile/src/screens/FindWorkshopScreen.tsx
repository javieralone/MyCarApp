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
import { FindWorkshopFormData, Car, WorkshopSearchResult } from '../types';
import HeaderBar from '../components/HeaderBar';
import FormField from '../components/FormField';
import ActionButton from '../components/ActionButton';
import SelectorField from '../components/SelectorField';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import CarService from '../services/CarService';
import WorkshopService from '../services/WorkshopService';
import { getBrands, getModelsByBrand, CarBrand, CarModel } from '../constants/carData';
import * as Location from 'expo-location';
import { WorkshopServiceType } from '../types';

interface FindWorkshopScreenProps {
  navigation: MainStackNavigationProp;
}

const FindWorkshopScreen: React.FC<FindWorkshopScreenProps> = ({ navigation }) => {
  const [formData, setFormData] = useState<FindWorkshopFormData>({
    selectedCarId: undefined,
    brand: '',
    model: '',
    serviceType: '',
  });

  const [cars, setCars] = useState<Car[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingCars, setIsLoadingCars] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [availableModels, setAvailableModels] = useState<CarModel[]>([]);
  const [serviceTypes, setServiceTypes] = useState<WorkshopServiceType[]>([]);

  const brands = getBrands();

  useEffect(() => {
    loadCars();
    loadServiceTypes();
  }, []);

  const loadCars = async () => {
    try {
      setIsLoadingCars(true);
      const carsData = await CarService.getAllCars();
      setCars(carsData);
    } catch (error) {
      console.error('Error loading cars:', error);
      setError('Failed to load cars');
    } finally {
      setIsLoadingCars(false);
    }
  };

  const loadServiceTypes = async () => {
    try {
      setServiceTypes(await WorkshopService.getServiceTypes());
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to load service types');
    }
  };

  const updateFormData = (field: keyof FindWorkshopFormData, value: string) => {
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

  const handleCarSelection = (carId: string) => {
    const selectedCar = cars.find(car => car.guid === carId);
    if (selectedCar) {
      setFormData(prev => ({
        ...prev,
        selectedCarId: carId,
        brand: selectedCar.brand,
        model: selectedCar.model,
      }));
      setAvailableModels(getModelsByBrand(selectedCar.brand));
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
        throw new Error('Location permission is required to search workshops within 5 km.');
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
      setError(err instanceof Error ? err.message : 'Failed to search workshops. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  const renderHeader = () => (
    <View style={styles.headerSection}>
      <Text style={styles.headerTitle}>Find the Perfect Workshop</Text>
      <Text style={styles.headerSubtitle}>
        Tell us about your vehicle and service needs to find the best workshops nearby
      </Text>
    </View>
  );

  const renderCarSelection = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <Text style={styles.iconText}>🚗</Text>
        </View>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.cardTitle}>Vehicle Information</Text>
          <Text style={styles.cardSubtitle}>
            Choose from your saved cars or enter details manually
          </Text>
        </View>
      </View>

      {cars.length > 0 ? (
        <View style={styles.fieldContainer}>
          <SelectorField
            label="Saved Cars"
            value={formData.selectedCarId || ''}
            onValueChange={handleCarSelection}
            options={cars.map(car => ({ 
              id: car.guid, 
              name: `${car.brand} ${car.model}${car.alias ? ` (${car.alias})` : ''}` 
            }))}
            placeholder="Select a saved car"
          />
        </View>
      ) : null}

      {formData.selectedCarId ? (
        <View style={styles.clearButtonContainer}>
          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClearCarSelection}
          >
            <Text style={styles.clearButtonText}>Clear Selection</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );

  const renderBrandAndModel = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <Text style={styles.iconText}>🔧</Text>
        </View>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.cardTitle}>Car Details</Text>
          <Text style={styles.cardSubtitle}>
            Enter your car's brand and model
          </Text>
        </View>
      </View>

      <View style={styles.fieldContainer}>
        <SelectorField
          label="Brand"
          value={formData.brand}
          onValueChange={(value) => updateFormData('brand', value)}
          options={brands.map(brand => ({ id: brand.id, name: brand.name }))}
          placeholder="Select a brand"
          error={errors.find(e => e.includes('Brand'))}
          searchable={true}
          disabled={!!formData.selectedCarId}
        />
      </View>

      <View style={styles.fieldContainer}>
        <SelectorField
          label="Model"
          value={formData.model}
          onValueChange={(value) => updateFormData('model', value)}
          options={availableModels.map(model => ({ id: model.id, name: model.name }))}
          placeholder={formData.brand ? "Select a model" : "Select a brand first"}
          error={errors.find(e => e.includes('Model'))}
          searchable={true}
          disabled={!formData.brand || !!formData.selectedCarId}
        />
      </View>
    </View>
  );

  const renderServiceSelection = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <Text style={styles.iconText}>⚙️</Text>
        </View>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.cardTitle}>Service Type</Text>
          <Text style={styles.cardSubtitle}>
            What service do you need for your vehicle?
          </Text>
        </View>
      </View>

      <View style={styles.fieldContainer}>
        <SelectorField
          label="Service Type"
          value={formData.serviceType}
          onValueChange={(value) => updateFormData('serviceType', value)}
          options={serviceTypes.map(service => ({ 
            id: service.id, 
            name: service.name,
            description: service.description 
          }))}
          placeholder="Select a service type"
          error={errors.find(e => e.includes('Service type'))}
          searchable={true}
        />
      </View>
    </View>
  );

  const renderSearchButton = () => (
    <View style={styles.searchButtonContainer}>
      <ActionButton
        title="Search Workshops"
        onPress={handleSearch}
        isLoading={isLoading}
        disabled={isLoading}
      />
      <Text style={styles.searchButtonSubtext}>
        We'll find the best workshops for your needs
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <HeaderBar
        title="Find Workshop"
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
          {error ? (
            <ErrorMessage 
              message={error} 
              onDismiss={() => setError(null)}
            />
          ) : null}

          <View style={styles.content}>
            {isLoadingCars ? (
              <View style={styles.loadingContainer}>
                <LoadingSpinner />
                <Text style={styles.loadingText}>Loading your cars...</Text>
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

      {isLoading ? <LoadingSpinner /> : null}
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
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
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
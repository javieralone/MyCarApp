import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { RouteProp } from '@react-navigation/native';
import { MainStackNavigationProp, MainStackParamList } from '../../types/navigation';
import { WorkshopFeature, WorkshopProfile } from '../../types/workshop';
import WorkshopIntakeService from '../../services/WorkshopIntakeService';
import { WORKSHOP_FEATURES } from '../../constants/workshopFeatures';
import { getErrorMessage } from '../../utils/errorMessage';
import { screenStyles, workshopColors } from '../../constants/workshopTheme';
import { useAuth } from '../../context/AuthContext';

interface WorkshopProfileScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<MainStackParamList, 'WorkshopProfile'>;
}

const WorkshopProfileScreen: React.FC<WorkshopProfileScreenProps> = ({ navigation, route }) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<WorkshopProfile | null>(null);
  const [name, setName] = useState(user?.name ?? '');
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [features, setFeatures] = useState<WorkshopFeature[]>([]);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isOnboarding = route.params?.onboarding === true;

  useEffect(() => {
    const loadProfile = async (): Promise<void> => {
      try {
        const savedProfile = await WorkshopIntakeService.getProfile();
        if (savedProfile) {
          setProfile(savedProfile);
          setName(savedProfile.name);
          setAddress(savedProfile.address);
          setPhoneNumber(savedProfile.phoneNumber);
          setFeatures(savedProfile.features ?? []);
          if (savedProfile.latitude !== 0 || savedProfile.longitude !== 0) {
            setLatitude(savedProfile.latitude);
            setLongitude(savedProfile.longitude);
          }
        } else {
          setName(user?.name ?? '');
        }
      } catch (loadError) {
        setError(getErrorMessage(loadError, 'Could not load workshop details.'));
      } finally {
        setIsLoading(false);
      }
    };
    void loadProfile();
  }, [user?.name]);

  const captureLocation = async (): Promise<void> => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert(
          'Location permission required',
          'Allow location access while at the workshop to save its address on the map.',
        );
        return;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLatitude(position.coords.latitude);
      setLongitude(position.coords.longitude);
    } catch (locationError) {
      Alert.alert('Could not get location', getErrorMessage(locationError, 'Please try again.'));
    }
  };

  const toggleFeature = (feature: WorkshopFeature): void => {
    setFeatures(current =>
      current.includes(feature)
        ? current.filter(selected => selected !== feature)
        : [...current, feature],
    );
  };

  const saveProfile = async (): Promise<void> => {
    if (!name.trim() || !address.trim() || !phoneNumber.trim()) {
      setError('Enter the workshop name, address, and phone number.');
      return;
    }
    if (!user?.email) {
      setError('Could not load your registration email. Sign in again and retry.');
      return;
    }
    if (latitude === null || longitude === null) {
      setError('Set the workshop location to continue.');
      return;
    }
    setError(null);
    setIsSaving(true);
    try {
      await WorkshopIntakeService.saveProfile({
        name: name.trim(),
        address: address.trim(),
        phoneNumber: phoneNumber.trim(),
        latitude,
        longitude,
        features,
      });
      if (isOnboarding) {
        navigation.replace('Dashboard');
      } else {
        navigation.goBack();
      }
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Could not save the details. Please try again.'));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[screenStyles.container, styles.loading]}>
        <ActivityIndicator size="large" color={workshopColors.teal} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={screenStyles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={screenStyles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {!isOnboarding ? (
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <MaterialCommunityIcons name="arrow-left" size={20} color={workshopColors.ink} />
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
          ) : null}

          <View style={styles.heading}>
            <View style={styles.headingIcon}>
              <MaterialCommunityIcons name="storefront-outline" size={26} color={workshopColors.teal} />
            </View>
            <Text style={screenStyles.pageTitle}>
              {profile ? 'Workshop details' : 'Set up your workshop'}
            </Text>
            <Text style={screenStyles.pageSubtitle}>
              {profile
                ? 'Keep your business information up to date.'
                : 'Complete your profile to start checking in vehicles and recording repairs.'}
            </Text>
          </View>

          <View style={styles.form}>
            <Field label="Workshop name" value={name} onChangeText={setName} placeholder="e.g. Northside Auto Repair" />
            <Field label="Address" value={address} onChangeText={setAddress} placeholder="Street, number, city" />
            <Field
              label="Contact phone"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder="+1 555 123 4567"
              keyboardType="phone-pad"
            />
            <Field
              label="Registration email"
              value={user?.email ?? ''}
              placeholder="Email used to create your account"
              keyboardType="email-address"
              autoCapitalize="none"
              editable={false}
            />
          </View>

          <View style={styles.locationCard}>
            <View style={styles.locationIcon}>
              <MaterialCommunityIcons
                name={latitude === null ? 'map-marker-plus-outline' : 'map-marker-check-outline'}
                size={22}
                color={latitude === null ? workshopColors.teal : workshopColors.green}
              />
            </View>
            <View style={styles.locationCopy}>
              <Text style={styles.locationTitle}>
                {latitude === null ? 'Workshop location' : 'Location saved'}
              </Text>
              <Text style={styles.locationSubtitle}>
                {latitude === null
                  ? 'Use GPS while at your workshop.'
                  : `${latitude.toFixed(5)}, ${longitude?.toFixed(5)}`}
              </Text>
            </View>
            <TouchableOpacity style={styles.locationButton} onPress={() => void captureLocation()}>
              <Text style={styles.locationButtonText}>{latitude === null ? 'Get location' : 'Update'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.servicesCard}>
            <View style={styles.servicesHeading}>
              <Text style={styles.servicesTitle}>Services offered</Text>
              <Text style={styles.servicesSubtitle}>Choose the services available at your workshop.</Text>
            </View>
            {WORKSHOP_FEATURES.map((feature, index) => (
              <View
                key={feature.value}
                style={[styles.serviceRow, index === WORKSHOP_FEATURES.length - 1 && styles.lastServiceRow]}
              >
                <Text style={styles.serviceLabel}>{feature.label}</Text>
                <Switch
                  accessibilityLabel={feature.label}
                  accessibilityRole="switch"
                  accessibilityState={{ checked: features.includes(feature.value) }}
                  value={features.includes(feature.value)}
                  onValueChange={() => toggleFeature(feature.value)}
                  trackColor={{ false: '#DCE4E1', true: workshopColors.teal }}
                  thumbColor="#FFFFFF"
                />
              </View>
            ))}
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.saveButton, isSaving && styles.disabledButton]}
            onPress={() => void saveProfile()}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>{profile ? 'Save changes' : 'Create workshop profile'}</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

interface FieldProps {
  label: string;
  value: string;
  onChangeText?: (value: string) => void;
  placeholder: string;
  editable?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}

const Field: React.FC<FieldProps> = ({
  label, value, onChangeText, placeholder, keyboardType = 'default', autoCapitalize = 'sentences', editable = true,
}) => (
  <View style={styles.field}>
    <Text style={screenStyles.label}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      editable={editable}
      placeholder={placeholder}
      placeholderTextColor="#9AA5AD"
      style={[screenStyles.input, !editable && styles.readonlyInput]}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      autoCorrect={false}
    />
  </View>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  loading: { alignItems: 'center', justifyContent: 'center' },
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, marginBottom: 20 },
  backText: { color: workshopColors.ink, fontSize: 14, fontWeight: '700' },
  heading: { marginTop: 14, marginBottom: 24 },
  headingIcon: {
    width: 54, height: 54, borderRadius: 18, backgroundColor: '#E5F0ED',
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  form: { backgroundColor: workshopColors.surface, borderRadius: 20, borderWidth: 1, borderColor: workshopColors.border, padding: 17 },
  field: { marginBottom: 16 },
  readonlyInput: { backgroundColor: '#F0F3F2', color: workshopColors.muted },
  locationCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: workshopColors.surface,
    borderColor: workshopColors.border, borderWidth: 1, borderRadius: 16, padding: 14, marginTop: 14,
  },
  locationIcon: { width: 39, height: 39, borderRadius: 13, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  locationCopy: { flex: 1, marginLeft: 11 },
  locationTitle: { color: workshopColors.ink, fontSize: 13, fontWeight: '700' },
  locationSubtitle: { color: workshopColors.muted, fontSize: 11, marginTop: 3 },
  locationButton: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: 10, backgroundColor: '#E8F1EE' },
  locationButtonText: { color: workshopColors.teal, fontSize: 11, fontWeight: '800' },
  servicesCard: {
    backgroundColor: workshopColors.surface, borderColor: workshopColors.border, borderWidth: 1,
    borderRadius: 16, paddingHorizontal: 16, paddingTop: 16, marginTop: 14,
  },
  servicesHeading: { marginBottom: 8 },
  servicesTitle: { color: workshopColors.ink, fontSize: 15, fontWeight: '800' },
  servicesSubtitle: { color: workshopColors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  serviceRow: {
    minHeight: 54, borderBottomColor: workshopColors.border, borderBottomWidth: 1,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  lastServiceRow: { borderBottomWidth: 0 },
  serviceLabel: { color: workshopColors.ink, fontSize: 14, fontWeight: '600' },
  errorText: { color: workshopColors.red, fontSize: 13, marginTop: 14 },
  saveButton: {
    backgroundColor: workshopColors.teal, borderRadius: 14, minHeight: 54, alignItems: 'center',
    justifyContent: 'center', marginTop: 22, marginBottom: 20,
  },
  disabledButton: { opacity: 0.6 },
  saveButtonText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});

export default WorkshopProfileScreen;

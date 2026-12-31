import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { MainStackNavigationProp } from '../../types/navigation';
import WorkshopIntakeService from '../../services/WorkshopIntakeService';
import { getErrorMessage } from '../../utils/errorMessage';
import { screenStyles, workshopColors } from '../../constants/workshopTheme';

interface PlateScanScreenProps {
  navigation: MainStackNavigationProp;
}

const PlateScanScreen: React.FC<PlateScanScreenProps> = ({ navigation }) => {
  const [licensePlate, setLicensePlate] = useState('');
  const [platePhoto, setPlatePhoto] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const photographPlate = async (): Promise<void> => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert('Permission required', 'Allow camera access to photograph the license plate.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        setPlatePhoto(result.assets[0].uri);
      }
    } catch (cameraError) {
      setError(getErrorMessage(cameraError, 'Could not open the camera.'));
    }
  };

  const searchVehicle = async (): Promise<void> => {
    const normalizedPlate = licensePlate.trim().toUpperCase();
    if (!normalizedPlate) {
      setError('Enter a license plate to search for a vehicle.');
      return;
    }
    setError(null);
    setIsSearching(true);
    try {
      const vehicle = await WorkshopIntakeService.intakeVehicle(normalizedPlate);
      navigation.replace('VehicleDetail', { vehicle });
    } catch (searchError) {
      if (typeof searchError === 'object' && searchError !== null && 'code' in searchError
        && searchError.code === '404') {
        setError('No vehicle was found for that plate. The vehicle must be registered in MyCarApp before it can be linked.');
      } else {
        setError(getErrorMessage(searchError, 'Could not search for the vehicle. Check your connection and try again.'));
      }
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <SafeAreaView style={screenStyles.container}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={screenStyles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={20} color={workshopColors.ink} />
            <Text style={styles.backText}>Back to workshop</Text>
          </TouchableOpacity>

          <View style={styles.heading}>
            <Text style={screenStyles.pageTitle}>Check in a vehicle</Text>
            <Text style={screenStyles.pageSubtitle}>
              Photograph the plate, then confirm or enter its text manually.
            </Text>
          </View>

          <View style={styles.cameraCard}>
            {platePhoto ? (
              <Image source={{ uri: platePhoto }} style={styles.platePhoto} />
            ) : (
              <View style={styles.cameraPlaceholder}>
                <View style={styles.cameraIcon}>
                  <MaterialCommunityIcons name="camera-outline" size={30} color={workshopColors.teal} />
                </View>
                <Text style={styles.cameraTitle}>Photograph the license plate</Text>
                <Text style={styles.cameraHint}>Keep the plate centered in the frame</Text>
              </View>
            )}
            <TouchableOpacity style={styles.cameraButton} onPress={() => void photographPlate()}>
              <MaterialCommunityIcons name="camera" size={18} color={workshopColors.tealDark} />
              <Text style={styles.cameraButtonText}>{platePhoto ? 'Retake photo' : 'Open camera'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Or enter it manually</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.plateEntry}>
            <Text style={screenStyles.label}>License plate</Text>
            <TextInput
              value={licensePlate}
              onChangeText={value => {
                setLicensePlate(value.toUpperCase());
                setError(null);
              }}
              placeholder="e.g. ABC 123 or AB 123 CD"
              placeholderTextColor="#9AA5AD"
              style={styles.plateInput}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={12}
              returnKeyType="search"
              onSubmitEditing={() => void searchVehicle()}
            />
            <Text style={styles.helperText}>Searches registered MyCarApp vehicles.</Text>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <MaterialCommunityIcons name="alert-circle-outline" size={19} color={workshopColors.red} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.searchButton, isSearching && styles.disabledButton]}
            onPress={() => void searchVehicle()}
            disabled={isSearching}
          >
            {isSearching ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <MaterialCommunityIcons name="magnify" size={20} color="#fff" />
                <Text style={styles.searchButtonText}>Search and check in</Text>
              </>
            )}
          </TouchableOpacity>
          <View style={styles.privacyHint}>
            <MaterialCommunityIcons name="shield-check-outline" size={17} color={workshopColors.muted} />
            <Text style={styles.privacyText}>This links the vehicle to your workshop without changing its owner's account.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, marginBottom: 24 },
  backText: { color: workshopColors.ink, fontSize: 14, fontWeight: '700' },
  heading: { marginBottom: 22 },
  cameraCard: {
    backgroundColor: workshopColors.surface, borderRadius: 20, borderWidth: 1, borderColor: workshopColors.border,
    padding: 14,
  },
  cameraPlaceholder: {
    height: 178, borderRadius: 15, backgroundColor: '#EAF1EF', alignItems: 'center', justifyContent: 'center',
  },
  cameraIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  cameraTitle: { color: workshopColors.ink, fontSize: 15, fontWeight: '800', marginTop: 11 },
  cameraHint: { color: workshopColors.muted, fontSize: 12, marginTop: 4 },
  platePhoto: { height: 178, borderRadius: 15, resizeMode: 'cover' },
  cameraButton: {
    marginTop: 12, minHeight: 44, borderRadius: 12, backgroundColor: '#E8F1EE',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  cameraButtonText: { color: workshopColors.tealDark, fontSize: 13, fontWeight: '800' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 20 },
  dividerLine: { height: 1, backgroundColor: workshopColors.border, flex: 1 },
  dividerText: { color: workshopColors.muted, fontSize: 11 },
  plateEntry: { backgroundColor: workshopColors.surface, borderRadius: 18, borderWidth: 1, borderColor: workshopColors.border, padding: 16 },
  plateInput: {
    ...screenStyles.input, fontSize: 21, fontWeight: '800', letterSpacing: 2,
    textAlign: 'center', backgroundColor: '#F8FAF9',
  },
  helperText: { color: workshopColors.muted, fontSize: 11, marginTop: 9 },
  errorBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: workshopColors.redSoft,
    borderRadius: 12, padding: 12, marginTop: 14,
  },
  errorText: { color: workshopColors.red, fontSize: 12, lineHeight: 18, flex: 1 },
  searchButton: {
    minHeight: 54, borderRadius: 15, backgroundColor: workshopColors.teal, marginTop: 18,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9,
  },
  disabledButton: { opacity: 0.6 },
  searchButtonText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  privacyHint: { flexDirection: 'row', gap: 7, marginTop: 15, alignItems: 'flex-start' },
  privacyText: { color: workshopColors.muted, fontSize: 11, lineHeight: 16, flex: 1 },
});

export default PlateScanScreen;

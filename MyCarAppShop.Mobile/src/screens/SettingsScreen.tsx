import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { PartRequestCategory, ShopProfile } from '../types';
import PartsShopService from '../services/partsShopService';
import { errorMessage } from '../config/api';
import { colors, commonStyles } from '../constants/theme';

const brands = [
  'Audi', 'Chevrolet', 'Fiat', 'Ford', 'Honda', 'Hyundai', 'Mercedes-Benz', 'Nissan',
  'Peugeot', 'Renault', 'Toyota', 'Volkswagen',
];

const categories: { value: PartRequestCategory; label: string }[] = [
  { value: 'Bodywork', label: 'Bodywork' },
  { value: 'Engine', label: 'Engine' },
  { value: 'FrontEnd', label: 'Front end' },
  { value: 'Brakes', label: 'Brakes' },
  { value: 'Transmission', label: 'Transmission' },
  { value: 'Clutch', label: 'Clutch' },
  { value: 'Electrical', label: 'Electrical' },
  { value: 'FuelSystem', label: 'Fuel system' },
  { value: 'Ignition', label: 'Ignition' },
  { value: 'TimingSystem', label: 'Timing system' },
];

const SettingsScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<PartRequestCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const profile: ShopProfile | null = await PartsShopService.getProfile();
      if (profile) {
        setName(profile.name);
        setAddress(profile.address);
        setPhoneNumber(profile.phoneNumber);
        setSelectedBrands(profile.supportedBrands);
        setSelectedCategories(profile.supportedCategories);
      } else {
        setName(user?.name ?? '');
      }
    } catch (loadError) {
      setError(errorMessage(loadError, 'Could not load shop settings.'));
    } finally {
      setLoading(false);
    }
  }, [user?.name]);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  const toggleBrand = (brand: string): void => {
    setSelectedBrands(current => current.includes(brand)
      ? current.filter(item => item !== brand)
      : [...current, brand]);
  };

  const toggleCategory = (category: PartRequestCategory): void => {
    setSelectedCategories(current => current.includes(category)
      ? current.filter(item => item !== category)
      : [...current, category]);
  };

  const save = async (): Promise<void> => {
    if (!name.trim() || !address.trim() || !phoneNumber.trim()) {
      Alert.alert('Missing information', 'Enter your business name, address, and phone number.');
      return;
    }
    if (selectedBrands.length === 0 || selectedCategories.length === 0) {
      Alert.alert('Choose what you sell', 'Select at least one vehicle brand and one part category.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await PartsShopService.saveProfile({
        name: name.trim(),
        address: address.trim(),
        phoneNumber: phoneNumber.trim(),
        supportedBrands: selectedBrands,
        supportedCategories: selectedCategories,
      });
      Alert.alert('Settings saved', 'Your publication feed is now tailored to your shop.');
    } catch (saveError) {
      setError(errorMessage(saveError, 'Could not save shop settings.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={commonStyles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={commonStyles.title}>Shop settings</Text>
        <Text style={commonStyles.subtitle}>Choose the vehicles and parts you stock.</Text>
        {loading ? <ActivityIndicator color={colors.teal} size="large" style={styles.loader} /> : (
          <>
            <View style={[commonStyles.card, styles.profileCard]}>
              <Text style={styles.sectionTitle}>Business details</Text>
              <Field label="Business name" value={name} onChangeText={setName} />
              <Field label="Address" value={address} onChangeText={setAddress} />
              <Field label="Phone number" value={phoneNumber} onChangeText={setPhoneNumber} keyboardType="phone-pad" />
              <Text style={styles.email}>{user?.email}</Text>
            </View>
            <View style={[commonStyles.card, styles.selectionCard]}>
              <Text style={styles.sectionTitle}>Vehicle brands</Text>
              <Text style={styles.hint}>Requests for the selected brands appear in Publications.</Text>
              <View style={styles.chips}>
                {brands.map(brand => (
                  <Chip key={brand} label={brand} selected={selectedBrands.includes(brand)} onPress={() => toggleBrand(brand)} />
                ))}
              </View>
            </View>
            <View style={[commonStyles.card, styles.selectionCard]}>
              <Text style={styles.sectionTitle}>Parts you sell</Text>
              <Text style={styles.hint}>Select every category you can supply.</Text>
              <View style={styles.chips}>
                {categories.map(category => (
                  <Chip key={category.value} label={category.label} selected={selectedCategories.includes(category.value)}
                    onPress={() => toggleCategory(category.value)} />
                ))}
              </View>
            </View>
            {error ? <Text style={commonStyles.errorText}>{error}</Text> : null}
            <TouchableOpacity style={commonStyles.primaryButton} onPress={() => void save()} disabled={saving}>
              <Text style={commonStyles.primaryButtonText}>{saving ? 'Saving...' : 'Save settings'}</Text>
            </TouchableOpacity>
          </>
        )}
        <TouchableOpacity style={styles.logout} onPress={() => {
          Alert.alert('Sign out?', 'You can sign back in any time.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Sign out', style: 'destructive', onPress: () => void logout() },
          ]);
        }}>
          <MaterialCommunityIcons name="logout" size={18} color={colors.red} />
          <Text style={styles.logoutText}>Sign out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const Field: React.FC<{
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?: 'default' | 'phone-pad';
}> = ({ label, value, onChangeText, keyboardType = 'default' }) => (
  <View style={styles.field}>
    <Text style={commonStyles.label}>{label}</Text>
    <TextInput style={commonStyles.input} value={value} onChangeText={onChangeText} keyboardType={keyboardType} />
  </View>
);

const Chip: React.FC<{ label: string; selected: boolean; onPress: () => void }> = ({ label, selected, onPress }) => (
  <TouchableOpacity style={[styles.chip, selected && styles.selectedChip]} onPress={onPress}>
    {selected ? <MaterialCommunityIcons name="check" size={14} color={colors.teal} /> : null}
    <Text style={[styles.chipText, selected && styles.selectedChipText]}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 32 },
  loader: { padding: 30 },
  profileCard: { marginTop: 18 },
  selectionCard: { marginTop: 12 },
  sectionTitle: { color: colors.ink, fontSize: 16, fontWeight: '800', marginBottom: 7 },
  hint: { color: colors.muted, fontSize: 12, lineHeight: 18, marginBottom: 13 },
  field: { marginTop: 12 },
  email: { color: colors.muted, fontSize: 12, marginTop: 13 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F8FAF9', borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 9 },
  selectedChip: { backgroundColor: '#E8F1EE', borderColor: colors.teal },
  chipText: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  selectedChipText: { color: colors.tealDark },
  logout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 22, padding: 12 },
  logoutText: { color: colors.red, fontSize: 14, fontWeight: '700' },
});

export default SettingsScreen;

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  OfferedServiceType,
  WorkshopServiceOption,
} from '../../types/workshop';
import WorkshopIntakeService from '../../services/WorkshopIntakeService';
import { getErrorMessage } from '../../utils/errorMessage';
import { screenStyles, workshopColors } from '../../constants/workshopTheme';

const ServicesScreen: React.FC = () => {
  const [options, setOptions] = useState<WorkshopServiceOption[]>([]);
  const [selected, setSelected] = useState<OfferedServiceType[]>([]);
  const [savedSelected, setSavedSelected] = useState<OfferedServiceType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const hasChanges = selected.length !== savedSelected.length
    || selected.some(service => !savedSelected.includes(service));

  const loadServices = useCallback(async (): Promise<void> => {
    setError(null);
    try {
      const [serviceOptions, savedServices] = await Promise.all([
        WorkshopIntakeService.getServiceTypes(),
        WorkshopIntakeService.getMyServices(),
      ]);
      const activeServices = savedServices ?? [];
      setOptions(serviceOptions);
      setSelected(activeServices);
      setSavedSelected(activeServices);
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Could not load the service list. Check your connection and try again.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadServices();
  }, [loadServices]);

  const toggleService = (service: OfferedServiceType): void => {
    setSelected(current =>
      current.includes(service)
        ? current.filter(value => value !== service)
        : [...current, service],
    );
    setSuccess(null);
  };

  const saveServices = async (): Promise<void> => {
    setError(null);
    setSuccess(null);
    setIsSaving(true);
    try {
      const savedServices = await WorkshopIntakeService.saveMyServices(selected);
      setSelected(savedServices);
      setSavedSelected(savedServices);
      setSuccess('Services saved and available to customers.');
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Could not save services. Please try again.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={screenStyles.container}>
      <ScrollView contentContainerStyle={screenStyles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>YOUR CAPABILITIES</Text>
          <Text style={screenStyles.pageTitle}>Services</Text>
          <Text style={screenStyles.pageSubtitle}>
            Choose the work customers can book at your workshop.
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <MaterialCommunityIcons name="wrench-cog-outline" size={22} color={workshopColors.teal} />
          </View>
          <View style={styles.summaryCopy}>
            <Text style={styles.summaryValue}>{selected.length} active</Text>
            <Text style={styles.summaryLabel}>Services shown to customers</Text>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={workshopColors.teal} />
          </View>
        ) : (
          <View style={styles.servicesCard}>
            {options.map((option, index) => (
              <View
                key={option.key}
                style={[styles.serviceRow, index === options.length - 1 && styles.lastServiceRow]}
              >
                <View style={styles.serviceIcon}>
                  <MaterialCommunityIcons name="tools" size={16} color={workshopColors.teal} />
                </View>
                <Text style={styles.serviceLabel}>{option.label}</Text>
                <Switch
                  accessibilityLabel={option.label}
                  accessibilityRole="switch"
                  accessibilityState={{ checked: selected.includes(option.key) }}
                  value={selected.includes(option.key)}
                  onValueChange={() => toggleService(option.key)}
                  trackColor={{ false: '#DCE4E1', true: workshopColors.teal }}
                  thumbColor="#FFFFFF"
                />
              </View>
            ))}
          </View>
        )}

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {success ? <Text style={styles.successText}>{success}</Text> : null}
        <TouchableOpacity
          style={[styles.saveButton, (!hasChanges || isSaving || isLoading) && styles.disabledButton]}
          onPress={() => void saveServices()}
          disabled={!hasChanges || isSaving || isLoading}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>Save services</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  heading: { marginTop: 12, marginBottom: 19 },
  eyebrow: { color: workshopColors.teal, fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginBottom: 8 },
  summaryCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E8F1EE', borderRadius: 16, padding: 15, marginBottom: 14 },
  summaryIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: workshopColors.surface, alignItems: 'center', justifyContent: 'center' },
  summaryCopy: { marginLeft: 12 },
  summaryValue: { color: workshopColors.ink, fontSize: 15, fontWeight: '800' },
  summaryLabel: { color: workshopColors.muted, fontSize: 11, marginTop: 3 },
  loading: { padding: 36 },
  servicesCard: { backgroundColor: workshopColors.surface, borderColor: workshopColors.border, borderWidth: 1, borderRadius: 18, paddingHorizontal: 15 },
  serviceRow: { minHeight: 58, borderBottomColor: workshopColors.border, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center' },
  lastServiceRow: { borderBottomWidth: 0 },
  serviceIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  serviceLabel: { color: workshopColors.ink, fontSize: 13, fontWeight: '600', flex: 1 },
  errorText: { color: workshopColors.red, fontSize: 12, marginTop: 13 },
  successText: { color: workshopColors.green, fontSize: 12, fontWeight: '700', marginTop: 13 },
  saveButton: { minHeight: 52, backgroundColor: workshopColors.teal, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 18, marginBottom: 20 },
  disabledButton: { opacity: 0.55 },
  saveButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});

export default ServicesScreen;

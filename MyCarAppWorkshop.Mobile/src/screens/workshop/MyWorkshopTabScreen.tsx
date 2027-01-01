import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { WorkshopTabNavigationProp } from '../../types/navigation';
import { WorkshopProfile } from '../../types/workshop';
import WorkshopIntakeService from '../../services/WorkshopIntakeService';
import { WORKSHOP_FEATURES } from '../../constants/workshopFeatures';
import { getErrorMessage } from '../../utils/errorMessage';
import { screenStyles, workshopColors } from '../../constants/workshopTheme';

interface MyWorkshopTabScreenProps {
  navigation: WorkshopTabNavigationProp;
}

const MyWorkshopTabScreen: React.FC<MyWorkshopTabScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<WorkshopProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async (refresh = false): Promise<void> => {
    if (refresh) setIsRefreshing(true);
    else setIsLoading(true);
    setError(null);
    try {
      setProfile(await WorkshopIntakeService.getProfile());
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Could not load workshop details.'));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void loadProfile();
  }, [loadProfile]));

  return (
    <SafeAreaView style={screenStyles.container}>
      <ScrollView
        contentContainerStyle={screenStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={() => void loadProfile(true)} tintColor={workshopColors.teal} />
        }
      >
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>BUSINESS PROFILE</Text>
          <Text style={screenStyles.pageTitle}>My Workshop</Text>
          <Text style={screenStyles.pageSubtitle}>Your public workshop information and contact details.</Text>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={workshopColors.teal} />
          </View>
        ) : profile ? (
          <>
            <View style={styles.profileCard}>
              <View style={styles.profileMark}>
                <MaterialCommunityIcons name="storefront-outline" size={28} color={workshopColors.teal} />
              </View>
              <Text style={styles.workshopName}>{profile.name}</Text>
              <Text style={styles.profileAddress}>{profile.address}</Text>
              <View style={styles.divider} />
              <DetailRow icon="phone-outline" label="Contact phone" value={profile.phoneNumber} />
              <DetailRow icon="email-outline" label="Registration email" value={user?.email ?? profile.email} />
              <DetailRow
                icon="map-marker-outline"
                label="Map location"
                value={`${profile.latitude.toFixed(5)}, ${profile.longitude.toFixed(5)}`}
              />
            </View>

            <View style={styles.featuresCard}>
              <Text style={styles.cardTitle}>Workshop features</Text>
              <Text style={styles.cardSubtitle}>Conveniences offered at your location</Text>
              {profile.features.length === 0 ? (
                <Text style={styles.emptyFeatures}>No features selected yet.</Text>
              ) : (
                <View style={styles.featureList}>
                  {profile.features.map(feature => (
                    <View key={feature} style={styles.featureChip}>
                      <MaterialCommunityIcons name="check" size={14} color={workshopColors.green} />
                      <Text style={styles.featureText}>
                        {WORKSHOP_FEATURES.find(item => item.value === feature)?.label ?? feature}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </>
        ) : (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="store-plus-outline" size={32} color={workshopColors.teal} />
            <Text style={styles.emptyTitle}>Set up your workshop</Text>
            <Text style={styles.emptyText}>Add your business details to start receiving vehicles and appointments.</Text>
          </View>
        )}

        {!isLoading ? (
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate('WorkshopProfile', { onboarding: !profile })}
          >
            <MaterialCommunityIcons name="store-edit-outline" size={18} color="#FFFFFF" />
            <Text style={styles.editButtonText}>{profile ? 'Edit workshop details' : 'Set up workshop'}</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const DetailRow: React.FC<{
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  value: string;
}> = ({ icon, label, value }) => (
  <View style={styles.detailRow}>
    <View style={styles.detailIcon}>
      <MaterialCommunityIcons name={icon} size={17} color={workshopColors.teal} />
    </View>
    <View style={styles.detailCopy}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  heading: { marginTop: 12, marginBottom: 19 },
  eyebrow: { color: workshopColors.teal, fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginBottom: 8 },
  loading: { padding: 36 },
  profileCard: { alignItems: 'center', backgroundColor: workshopColors.surface, borderColor: workshopColors.border, borderWidth: 1, borderRadius: 20, padding: 19 },
  profileMark: { width: 58, height: 58, borderRadius: 19, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  workshopName: { color: workshopColors.ink, fontSize: 20, fontWeight: '800', textAlign: 'center', marginTop: 13 },
  profileAddress: { color: workshopColors.muted, fontSize: 13, textAlign: 'center', lineHeight: 19, marginTop: 5 },
  divider: { alignSelf: 'stretch', height: 1, backgroundColor: workshopColors.border, marginVertical: 17 },
  detailRow: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  detailIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  detailCopy: { flex: 1, marginLeft: 11 },
  detailLabel: { color: workshopColors.muted, fontSize: 10, fontWeight: '700' },
  detailValue: { color: workshopColors.ink, fontSize: 13, fontWeight: '600', marginTop: 3 },
  featuresCard: { backgroundColor: workshopColors.surface, borderColor: workshopColors.border, borderWidth: 1, borderRadius: 18, padding: 17, marginTop: 14 },
  cardTitle: { color: workshopColors.ink, fontSize: 15, fontWeight: '800' },
  cardSubtitle: { color: workshopColors.muted, fontSize: 11, marginTop: 4 },
  featureList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  featureChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: workshopColors.greenSoft, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 7 },
  featureText: { color: workshopColors.green, fontSize: 11, fontWeight: '700' },
  emptyFeatures: { color: workshopColors.muted, fontSize: 12, marginTop: 13 },
  emptyState: { alignItems: 'center', backgroundColor: workshopColors.surface, borderColor: workshopColors.border, borderWidth: 1, borderRadius: 18, padding: 25 },
  emptyTitle: { color: workshopColors.ink, fontSize: 16, fontWeight: '800', marginTop: 13 },
  emptyText: { color: workshopColors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 6 },
  editButton: { minHeight: 52, backgroundColor: workshopColors.teal, borderRadius: 14, flexDirection: 'row', gap: 9, alignItems: 'center', justifyContent: 'center', marginTop: 17, marginBottom: 20 },
  editButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  errorText: { color: workshopColors.red, fontSize: 12, marginBottom: 12 },
});

export default MyWorkshopTabScreen;

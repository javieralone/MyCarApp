import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { WorkshopTabNavigationProp } from '../types/navigation';
import {
  WorkshopAppointment,
  WorkshopProfile,
  WorkshopVehicle,
  WorkshopVehicleStatus,
} from '../types/workshop';
import WorkshopIntakeService from '../services/WorkshopIntakeService';
import { formatCurrency, screenStyles, workshopColors } from '../constants/workshopTheme';
import { getErrorMessage } from '../utils/errorMessage';

interface DashboardScreenProps {
  navigation: WorkshopTabNavigationProp;
}

const vehicleStatusLabels: Record<WorkshopVehicleStatus, string> = {
  CheckedIn: 'CHECKED IN',
  InRepair: 'IN REPAIR',
  ReadyForPickup: 'READY FOR PICKUP',
  PickedUp: 'DELIVERED',
};

const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState<WorkshopProfile | null>(null);
  const [vehicles, setVehicles] = useState<WorkshopVehicle[]>([]);
  const [appointments, setAppointments] = useState<WorkshopAppointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async (refresh = false): Promise<void> => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const savedProfile = await WorkshopIntakeService.getProfile();
      if (!savedProfile) {
        navigation.replace('WorkshopProfile', { onboarding: true });
        return;
      }
      setProfile(savedProfile);
      const [workshopVehicles, workshopAppointments] = await Promise.all([
        WorkshopIntakeService.getVehicles(),
        WorkshopIntakeService.getAppointments(),
      ]);
      setVehicles(workshopVehicles);
      setAppointments(workshopAppointments);
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Could not load workshop details. Check your connection and try again.'));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [navigation]);

  useEffect(() => {
    void loadDashboard();
    const unsubscribe = navigation.addListener('focus', () => {
      void loadDashboard(true);
    });
    return unsubscribe;
  }, [loadDashboard, navigation]);

  const confirmLogout = (): void => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => void logout() },
    ]);
  };

  if (isLoading && !profile) {
    return (
      <SafeAreaView style={[screenStyles.container, styles.loading]}>
        <ActivityIndicator size="large" color={workshopColors.teal} />
      </SafeAreaView>
    );
  }

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const appointmentsToday = appointments.filter(appointment => appointment.appointmentDate === today).length;
  const upcomingAppointments = appointments.filter(appointment =>
    `${appointment.appointmentDate} ${appointment.timeSlot}` > `${today} ${currentTime}`,
  ).length;

  return (
    <SafeAreaView style={screenStyles.container}>
      <ScrollView
        contentContainerStyle={screenStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void loadDashboard(true)}
            tintColor={workshopColors.teal}
          />
        }
      >
        <View style={styles.topRow}>
          <View style={styles.brandMark}>
            <MaterialCommunityIcons name="wrench-clock" size={21} color={workshopColors.ink} />
          </View>
          <View style={styles.topActions}>
            <TouchableOpacity
              accessibilityLabel="Sign out"
              style={styles.iconButton}
              onPress={confirmLogout}
            >
              <MaterialCommunityIcons name="logout" size={20} color={workshopColors.ink} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.welcome}>
          <Text style={styles.eyebrow}>WORKSHOP OVERVIEW</Text>
          <Text style={screenStyles.pageTitle}>{profile?.name ?? user?.name ?? 'Workshop'}</Text>
          <Text style={screenStyles.pageSubtitle}>
            Manage today's vehicle intake and repair work.
          </Text>
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <MaterialCommunityIcons name="alert-circle-outline" size={20} color={workshopColors.red} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.intakeCard}
          onPress={() => navigation.navigate('PlateScan')}
        >
          <View style={styles.intakeIcon}>
            <MaterialCommunityIcons name="barcode-scan" size={24} color={workshopColors.ink} />
          </View>
          <View style={styles.intakeCopy}>
            <Text style={styles.intakeTitle}>Check in a vehicle</Text>
            <Text style={styles.intakeDescription}>Photograph or enter the license plate</Text>
          </View>
          <MaterialCommunityIcons name="arrow-right" size={22} color={workshopColors.ink} />
        </TouchableOpacity>

        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: workshopColors.greenSoft }]}>
              <MaterialCommunityIcons name="car-multiple" size={19} color={workshopColors.green} />
            </View>
            <Text style={styles.metricValue}>{vehicles.length}</Text>
            <Text style={styles.metricLabel}>In workshop</Text>
          </View>
          <View style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: '#F0F3E4' }]}>
              <MaterialCommunityIcons name="calendar-check-outline" size={19} color="#788A35" />
            </View>
            <Text style={styles.metricValue}>{appointmentsToday}</Text>
            <Text style={styles.metricLabel}>Appointments today</Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`${upcomingAppointments} upcoming appointments`}
            activeOpacity={0.75}
            style={styles.metricCard}
            onPress={() => navigation.navigate('Appointments')}
          >
            <View style={[styles.metricIcon, { backgroundColor: '#E8F1EE' }]}>
              <MaterialCommunityIcons name="calendar-clock-outline" size={19} color={workshopColors.teal} />
            </View>
            <Text style={styles.metricValue}>{upcomingAppointments}</Text>
            <Text style={styles.metricLabel}>Upcoming appointments</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Vehicles in the workshop</Text>
            <Text style={styles.sectionSubtitle}>Track ongoing work and service costs</Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{vehicles.length}</Text>
          </View>
        </View>

        {vehicles.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <MaterialCommunityIcons name="garage-variant" size={32} color={workshopColors.teal} />
            </View>
            <Text style={styles.emptyTitle}>No vehicles yet</Text>
            <Text style={styles.emptyText}>
              Check in your first vehicle to start tracking repairs and costs.
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => navigation.navigate('PlateScan')}
            >
              <Text style={styles.emptyButtonText}>Check in a vehicle</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.vehicleList}>
            {vehicles.map(vehicle => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                onPress={() => navigation.navigate('VehicleDetail', { vehicle })}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

interface VehicleCardProps {
  vehicle: WorkshopVehicle;
  onPress: () => void;
}

const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, onPress }) => (
  <TouchableOpacity activeOpacity={0.88} style={styles.vehicleCard} onPress={onPress}>
    {vehicle.photo ? (
      <Image source={{ uri: vehicle.photo }} style={styles.vehiclePhoto} />
    ) : (
      <View style={styles.vehiclePhotoPlaceholder}>
        <MaterialCommunityIcons name="car-side" size={29} color={workshopColors.teal} />
      </View>
    )}
    <View style={styles.vehicleInfo}>
      <View style={styles.vehicleTitleRow}>
        <Text style={styles.vehicleName} numberOfLines={1}>{vehicle.brand} {vehicle.model}</Text>
        <View style={[
          styles.statusBadge,
          vehicle.status === 'InRepair' && styles.inRepairBadge,
          vehicle.status === 'ReadyForPickup' && styles.readyForPickupBadge,
        ]}>
          <View style={[
            styles.statusDot,
            vehicle.status === 'InRepair' && styles.inRepairDot,
            vehicle.status === 'ReadyForPickup' && styles.readyForPickupDot,
          ]} />
          <Text style={[
            styles.statusText,
            vehicle.status === 'InRepair' && styles.inRepairText,
            vehicle.status === 'ReadyForPickup' && styles.readyForPickupText,
          ]}>{vehicleStatusLabels[vehicle.status]}</Text>
        </View>
      </View>
      <View style={styles.vehicleMeta}>
        <Text style={styles.plateText}>{vehicle.licensePlate}</Text>
        <Text style={styles.vehicleYear}>{vehicle.year || 'Year unavailable'}</Text>
      </View>
      <View style={styles.vehicleFooter}>
        <Text style={styles.repairsText}>
          {vehicle.repairCount} {vehicle.repairCount === 1 ? 'repair' : 'repairs'}
        </Text>
        <Text style={styles.totalText}>{formatCurrency(vehicle.totalRepairCost)}</Text>
      </View>
    </View>
    <MaterialCommunityIcons name="chevron-right" size={21} color={workshopColors.muted} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  loading: { alignItems: 'center', justifyContent: 'center' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8 },
  brandMark: {
    width: 42, height: 42, borderRadius: 14, backgroundColor: workshopColors.lime,
    alignItems: 'center', justifyContent: 'center',
  },
  topActions: { flexDirection: 'row', gap: 10 },
  iconButton: {
    width: 42, height: 42, borderRadius: 14, backgroundColor: workshopColors.surface,
    borderWidth: 1, borderColor: workshopColors.border, alignItems: 'center', justifyContent: 'center',
  },
  welcome: { marginTop: 28, marginBottom: 20 },
  eyebrow: { color: workshopColors.teal, fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginBottom: 8 },
  intakeCard: {
    backgroundColor: workshopColors.lime, borderRadius: 20, padding: 18, flexDirection: 'row',
    alignItems: 'center', marginBottom: 16,
  },
  intakeIcon: {
    width: 46, height: 46, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center', justifyContent: 'center',
  },
  intakeCopy: { flex: 1, marginHorizontal: 13 },
  intakeTitle: { color: workshopColors.ink, fontSize: 16, fontWeight: '800' },
  intakeDescription: { color: '#536345', fontSize: 12, marginTop: 4 },
  metricsRow: { flexDirection: 'row', gap: 8, marginBottom: 28 },
  metricCard: {
    flex: 1, borderRadius: 16, padding: 11, backgroundColor: workshopColors.surface,
    borderWidth: 1, borderColor: workshopColors.border,
  },
  metricIcon: { width: 31, height: 31, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  metricValue: { color: workshopColors.ink, fontSize: 22, fontWeight: '800' },
  metricLabel: { color: workshopColors.muted, fontSize: 10, lineHeight: 14, marginTop: 3 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 },
  sectionTitle: { color: workshopColors.ink, fontSize: 18, fontWeight: '800' },
  sectionSubtitle: { color: workshopColors.muted, fontSize: 12, marginTop: 3 },
  countBadge: {
    minWidth: 30, height: 30, paddingHorizontal: 8, borderRadius: 11, backgroundColor: '#E5EFEB',
    justifyContent: 'center', alignItems: 'center',
  },
  countText: { color: workshopColors.teal, fontSize: 13, fontWeight: '800' },
  vehicleList: { gap: 10 },
  vehicleCard: {
    backgroundColor: workshopColors.surface, borderColor: workshopColors.border, borderRadius: 18,
    borderWidth: 1, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  vehiclePhoto: { width: 60, height: 60, borderRadius: 15, backgroundColor: workshopColors.canvas },
  vehiclePhotoPlaceholder: {
    width: 60, height: 60, borderRadius: 15, backgroundColor: '#E8F1EE',
    alignItems: 'center', justifyContent: 'center',
  },
  vehicleInfo: { flex: 1 },
  vehicleTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  vehicleName: { color: workshopColors.ink, fontSize: 14, fontWeight: '800', flex: 1 },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 8,
    paddingHorizontal: 7, paddingVertical: 4, backgroundColor: workshopColors.greenSoft,
  },
  statusDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: workshopColors.green },
  statusText: { color: workshopColors.green, fontSize: 8, fontWeight: '800', letterSpacing: 0.3 },
  inRepairBadge: { backgroundColor: '#E8F1EE' },
  inRepairDot: { backgroundColor: workshopColors.teal },
  inRepairText: { color: workshopColors.teal },
  readyForPickupBadge: { backgroundColor: '#F0F3E4' },
  readyForPickupDot: { backgroundColor: '#788A35' },
  readyForPickupText: { color: '#788A35' },
  vehicleMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 7 },
  plateText: { color: workshopColors.ink, fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  vehicleYear: { color: workshopColors.muted, fontSize: 11 },
  vehicleFooter: { borderTopWidth: 1, borderTopColor: workshopColors.border, marginTop: 8, paddingTop: 7, flexDirection: 'row', justifyContent: 'space-between' },
  repairsText: { color: workshopColors.muted, fontSize: 11 },
  totalText: { color: workshopColors.ink, fontSize: 11, fontWeight: '700' },
  emptyState: {
    alignItems: 'center', backgroundColor: workshopColors.surface, borderColor: workshopColors.border,
    borderRadius: 20, borderWidth: 1, padding: 25,
  },
  emptyIcon: { width: 60, height: 60, borderRadius: 20, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: workshopColors.ink, fontSize: 16, fontWeight: '800', marginTop: 14 },
  emptyText: { color: workshopColors.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 7 },
  emptyButton: { backgroundColor: workshopColors.teal, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 12, marginTop: 16 },
  emptyButtonText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  errorBanner: {
    backgroundColor: workshopColors.redSoft, borderRadius: 12, padding: 12, flexDirection: 'row',
    alignItems: 'center', gap: 9, marginBottom: 14,
  },
  errorText: { color: workshopColors.red, fontSize: 12, flex: 1 },
});

export default DashboardScreen;

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { RouteProp } from '@react-navigation/native';
import { MainStackNavigationProp, MainStackParamList } from '../../types/navigation';
import { WorkshopRepair } from '../../types/workshop';
import WorkshopIntakeService from '../../services/WorkshopIntakeService';
import { getErrorMessage } from '../../utils/errorMessage';
import { formatCurrency, screenStyles, workshopColors } from '../../constants/workshopTheme';

interface VehicleDetailScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<MainStackParamList, 'VehicleDetail'>;
}

const VehicleDetailScreen: React.FC<VehicleDetailScreenProps> = ({ navigation, route }) => {
  const { vehicle } = route.params;
  const [repairs, setRepairs] = useState<WorkshopRepair[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRepairs = useCallback(async (): Promise<void> => {
    setError(null);
    try {
      setRepairs(await WorkshopIntakeService.getRepairs(vehicle.id));
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Could not load repairs.'));
    } finally {
      setIsLoading(false);
    }
  }, [vehicle.id]);

  useEffect(() => {
    void loadRepairs();
    const unsubscribe = navigation.addListener('focus', () => void loadRepairs());
    return unsubscribe;
  }, [loadRepairs, navigation]);

  const totalCost = repairs.reduce((total, repair) => total + repair.cost, 0);

  return (
    <SafeAreaView style={screenStyles.container}>
      <ScrollView
        contentContainerStyle={screenStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => void loadRepairs()} />}
      >
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={20} color={workshopColors.ink} />
          <Text style={styles.backText}>Workshop vehicles</Text>
        </TouchableOpacity>

        <View style={styles.vehicleHero}>
          {vehicle.photo ? (
            <Image source={{ uri: vehicle.photo }} style={styles.vehiclePhoto} />
          ) : (
            <View style={styles.vehiclePhotoPlaceholder}>
              <MaterialCommunityIcons name="car-side" size={42} color={workshopColors.teal} />
            </View>
          )}
          <View style={styles.heroContent}>
            <View style={styles.statusBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>CHECKED IN</Text>
            </View>
            <Text style={styles.vehicleName}>{vehicle.brand} {vehicle.model}</Text>
            <Text style={styles.vehicleSubtitle}>{vehicle.year || 'Year not provided'} · Checked in {formatDate(vehicle.enteredAt)}</Text>
            <View style={styles.plateBadge}>
              <Text style={styles.plateText}>{vehicle.licensePlate}</Text>
            </View>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>REPAIRS</Text>
            <Text style={styles.summaryValue}>{repairs.length}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>TOTAL RECORDED</Text>
            <Text style={styles.summaryCost}>{formatCurrency(totalCost)}</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Repair history</Text>
            <Text style={styles.sectionSubtitle}>Work details and attached invoices</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('AddRepair', { vehicle })}
          >
            <MaterialCommunityIcons name="plus" size={18} color="#fff" />
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="small" color={workshopColors.teal} />
          </View>
        ) : repairs.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <MaterialCommunityIcons name="clipboard-text-outline" size={28} color={workshopColors.teal} />
            </View>
            <Text style={styles.emptyTitle}>No repairs recorded</Text>
            <Text style={styles.emptyText}>Add each repair to keep a history of work and costs.</Text>
          </View>
        ) : (
          <View style={styles.repairList}>
            {repairs.map(repair => (
              <View key={repair.id} style={styles.repairCard}>
                <View style={styles.repairHeader}>
                  <View style={styles.repairIcon}>
                    <MaterialCommunityIcons name="wrench" size={18} color={workshopColors.teal} />
                  </View>
                  <View style={styles.repairHeading}>
                    <Text style={styles.repairTitle}>{repair.title}</Text>
                    <Text style={styles.repairDate}>{formatDate(repair.repairDate)}</Text>
                  </View>
                  <Text style={styles.repairCost}>{formatCurrency(repair.cost)}</Text>
                </View>
                <Text style={styles.repairDescription}>{repair.description}</Text>
                {repair.notes ? <Text style={styles.repairNotes}>{repair.notes}</Text> : null}
                {repair.invoiceImageUrl ? (
                  <View style={styles.invoiceContainer}>
                    <Image source={{ uri: repair.invoiceImageUrl }} style={styles.invoiceImage} />
                    <View style={styles.invoiceLabel}>
                      <MaterialCommunityIcons name="receipt-text-check-outline" size={15} color={workshopColors.green} />
                      <Text style={styles.invoiceText}>Invoice attached</Text>
                    </View>
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const formatDate = (value: string): string => {
  const datePart = value.slice(0, 10);
  const date = new Date(`${datePart}T12:00:00`);
  return Number.isNaN(date.getTime()) ? datePart : date.toLocaleDateString('es-AR');
};

const styles = StyleSheet.create({
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, marginBottom: 18 },
  backText: { color: workshopColors.ink, fontSize: 14, fontWeight: '700' },
  vehicleHero: {
    backgroundColor: workshopColors.surface, borderColor: workshopColors.border, borderWidth: 1,
    borderRadius: 22, padding: 15, flexDirection: 'row', gap: 15, alignItems: 'center',
  },
  vehiclePhoto: { width: 100, height: 114, borderRadius: 17 },
  vehiclePhotoPlaceholder: {
    width: 100, height: 114, borderRadius: 17, backgroundColor: '#E8F1EE',
    alignItems: 'center', justifyContent: 'center',
  },
  heroContent: { flex: 1 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: workshopColors.greenSoft, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: workshopColors.green },
  statusText: { color: workshopColors.green, fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  vehicleName: { color: workshopColors.ink, fontSize: 19, fontWeight: '800', marginTop: 9 },
  vehicleSubtitle: { color: workshopColors.muted, fontSize: 11, marginTop: 4 },
  plateBadge: { alignSelf: 'flex-start', borderWidth: 1, borderColor: workshopColors.border, borderRadius: 7, paddingHorizontal: 9, paddingVertical: 5, marginTop: 9, backgroundColor: '#F8FAF9' },
  plateText: { color: workshopColors.ink, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  summaryCard: { flexDirection: 'row', backgroundColor: workshopColors.ink, borderRadius: 18, padding: 17, marginTop: 13, marginBottom: 26 },
  summaryItem: { flex: 1 },
  summaryLabel: { color: '#B4C2CB', fontSize: 9, fontWeight: '700', letterSpacing: 0.8 },
  summaryValue: { color: '#fff', fontSize: 23, fontWeight: '800', marginTop: 6 },
  summaryCost: { color: workshopColors.lime, fontSize: 19, fontWeight: '800', marginTop: 8 },
  summaryDivider: { width: 1, backgroundColor: '#41515C', marginHorizontal: 15 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { color: workshopColors.ink, fontSize: 18, fontWeight: '800' },
  sectionSubtitle: { color: workshopColors.muted, fontSize: 12, marginTop: 3 },
  addButton: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: workshopColors.teal, borderRadius: 11, paddingHorizontal: 11, paddingVertical: 9 },
  addButtonText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  loading: { paddingVertical: 30, alignItems: 'center' },
  repairList: { gap: 11 },
  repairCard: { backgroundColor: workshopColors.surface, borderWidth: 1, borderColor: workshopColors.border, borderRadius: 18, padding: 15 },
  repairHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  repairIcon: { width: 37, height: 37, borderRadius: 12, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  repairHeading: { flex: 1 },
  repairTitle: { color: workshopColors.ink, fontSize: 14, fontWeight: '800' },
  repairDate: { color: workshopColors.muted, fontSize: 11, marginTop: 3 },
  repairCost: { color: workshopColors.tealDark, fontSize: 13, fontWeight: '800' },
  repairDescription: { color: workshopColors.ink, fontSize: 13, lineHeight: 19, marginTop: 13 },
  repairNotes: { color: workshopColors.muted, fontSize: 12, lineHeight: 18, marginTop: 7 },
  invoiceContainer: { borderTopWidth: 1, borderTopColor: workshopColors.border, marginTop: 13, paddingTop: 12 },
  invoiceImage: { width: '100%', height: 170, borderRadius: 12, backgroundColor: workshopColors.canvas, resizeMode: 'cover' },
  invoiceLabel: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  invoiceText: { color: workshopColors.green, fontSize: 11, fontWeight: '700' },
  emptyState: { alignItems: 'center', padding: 24, backgroundColor: workshopColors.surface, borderWidth: 1, borderColor: workshopColors.border, borderRadius: 18 },
  emptyIcon: { width: 54, height: 54, borderRadius: 18, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: workshopColors.ink, fontSize: 15, fontWeight: '800', marginTop: 12 },
  emptyText: { color: workshopColors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 6 },
  errorText: { color: workshopColors.red, fontSize: 13, marginBottom: 12 },
});

export default VehicleDetailScreen;

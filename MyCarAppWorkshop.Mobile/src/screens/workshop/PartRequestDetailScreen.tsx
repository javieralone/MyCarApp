import React, { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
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
import {
  WorkshopPartQuality,
  WorkshopPartOfferSummary,
  WorkshopPartRequestCategory,
  WorkshopPartRequestDetails,
  WorkshopVehicle,
} from '../../types/workshop';
import WorkshopIntakeService from '../../services/WorkshopIntakeService';
import { getErrorMessage } from '../../utils/errorMessage';
import { screenStyles, workshopColors } from '../../constants/workshopTheme';

interface PartRequestDetailScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<MainStackParamList, 'PartRequestDetail'>;
}

const qualityLabels: Record<WorkshopPartQuality, string> = {
  Original: 'Original',
  OriginalQuality: 'Original quality',
  Alternative: 'Alternative',
};

const categoryLabels: Record<WorkshopPartRequestCategory, string> = {
  Bodywork: 'Bodywork',
  Engine: 'Engine',
  FrontEnd: 'Front end',
  Brakes: 'Brakes',
  Transmission: 'Transmission',
  Clutch: 'Clutch',
  Electrical: 'Electrical',
  FuelSystem: 'Fuel system',
  Ignition: 'Ignition',
  TimingSystem: 'Timing system',
};

interface PartsShopOfferGroup {
  partsShopId: string;
  partsShopName: string;
  offers: WorkshopPartOfferSummary[];
}

const groupOffersByShop = (offers: WorkshopPartOfferSummary[]): PartsShopOfferGroup[] => {
  const groups = new Map<string, PartsShopOfferGroup>();
  offers.forEach(offer => {
    const group = groups.get(offer.partsShopId);
    if (group) {
      group.offers.push(offer);
    } else {
      groups.set(offer.partsShopId, {
        partsShopId: offer.partsShopId,
        partsShopName: offer.partsShopName,
        offers: [offer],
      });
    }
  });
  return [...groups.values()];
};

const PartRequestDetailScreen: React.FC<PartRequestDetailScreenProps> = ({ navigation, route }) => {
  const { vehicle, partRequestId } = route.params;
  const [request, setRequest] = useState<WorkshopPartRequestDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRequest = useCallback(async (refresh = false): Promise<void> => {
    if (refresh) setIsRefreshing(true);
    else setIsLoading(true);
    setError(null);
    try {
      setRequest(await WorkshopIntakeService.getPartRequest(vehicle.id, partRequestId));
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Could not load this part request.'));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [partRequestId, vehicle.id]);

  useFocusEffect(useCallback(() => {
    void loadRequest();
  }, [loadRequest]));

  const shopOffers = useMemo(
    () => groupOffersByShop(request?.offers ?? []),
    [request?.offers],
  );

  return (
    <SafeAreaView style={screenStyles.container}>
      <ScrollView
        contentContainerStyle={screenStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void loadRequest(true)}
            tintColor={workshopColors.teal}
          />
        }
      >
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={20} color={workshopColors.ink} />
          <Text style={styles.backText}>Vehicle parts</Text>
        </TouchableOpacity>
        <Text style={styles.eyebrow}>PART REQUEST</Text>
        <Text style={screenStyles.pageTitle}>{request?.title ?? 'Part request'}</Text>
        <Text style={screenStyles.pageSubtitle}>Request details and offers from parts shops.</Text>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={workshopColors.teal} />
          </View>
        ) : request ? (
          <>
            <View style={styles.card}>
              {request.photoUrl ? (
                <Image source={{ uri: request.photoUrl }} style={styles.requestPhoto} />
              ) : null}
              <Text style={styles.sectionTitle}>Requested part</Text>
              <InfoRow label="Part name" value={request.title} />
              <InfoRow label="Part type" value={categoryLabels[request.category]} />
              <InfoRow label="Description" value={request.description} />
              <Text style={styles.sectionTitle}>Vehicle information at publication</Text>
              <InfoRow label="Vehicle" value={`${request.vehicleBrand} ${request.vehicleModel}`} />
              <InfoRow label="Year" value={request.year || null} />
              <InfoRow label="Chassis number" value={request.chassisNumber} />
              <InfoRow label="Engine number" value={request.engineNumber} />
              <InfoRow label="Fuel type" value={request.fuelType} />
              <InfoRow label="Transmission" value={request.transmissionType} last />
            </View>

            <View style={styles.offersHeading}>
              <View>
                <Text style={styles.sectionTitle}>Parts shop offers</Text>
                <Text style={styles.sectionSubtitle}>Offers grouped by parts shop.</Text>
              </View>
              <View style={styles.offerCount}>
                <Text style={styles.offerCountText}>{shopOffers.length}</Text>
              </View>
            </View>

            {request.offers.length === 0 ? (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons name="store-search-outline" size={29} color={workshopColors.teal} />
                <Text style={styles.emptyTitle}>No offers yet</Text>
                <Text style={styles.emptyText}>Offers from parts shops will appear here.</Text>
              </View>
            ) : (
              <View style={styles.offerList}>
                {shopOffers.map(shop => (
                  <TouchableOpacity
                    key={shop.partsShopId}
                    accessibilityRole="button"
                    activeOpacity={0.75}
                    style={styles.shopOfferCard}
                    onPress={() => navigation.navigate('PartsShopDetail', {
                      vehicle,
                      partRequestId,
                      partsShopId: shop.partsShopId,
                    })}
                  >
                    <View style={styles.shopOfferHeader}>
                      <View style={styles.shopIcon}>
                        <MaterialCommunityIcons name="storefront-outline" size={21} color={workshopColors.teal} />
                      </View>
                      <Text style={styles.shopName} numberOfLines={1}>{shop.partsShopName}</Text>
                      <MaterialCommunityIcons name="chevron-right" size={20} color={workshopColors.muted} />
                    </View>
                    {shop.offers.map((offer, index) => (
                      <View
                        key={`${offer.quality}-${index}`}
                        style={[styles.offerItemRow, index === 0 && styles.firstOfferItemRow]}
                      >
                        <View style={styles.offerInfo}>
                          <Text style={styles.qualityText}>{qualityLabels[offer.quality]}</Text>
                          {offer.brand ? <Text style={styles.brandText}>{offer.brand}</Text> : null}
                        </View>
                        <Text style={styles.priceText}>{formatCurrency(offer.price)}</Text>
                      </View>
                    ))}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const InfoRow: React.FC<{
  label: string;
  value?: string | number | null;
  last?: boolean;
}> = ({ label, value, last = false }) => (
  <View style={[styles.infoRow, last && styles.lastInfoRow]}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>
      {value === null || value === undefined || value === '' ? 'Not provided' : String(value)}
    </Text>
  </View>
);

const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(amount);

const styles = StyleSheet.create({
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, marginBottom: 22 },
  backText: { color: workshopColors.ink, fontSize: 14, fontWeight: '700' },
  eyebrow: { color: workshopColors.teal, fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginBottom: 8 },
  card: { backgroundColor: workshopColors.surface, borderRadius: 18, borderWidth: 1, borderColor: workshopColors.border, padding: 16, marginTop: 20 },
  requestPhoto: { width: '100%', height: 190, borderRadius: 13, resizeMode: 'cover', marginBottom: 15 },
  sectionTitle: { color: workshopColors.ink, fontSize: 16, fontWeight: '800', marginTop: 8, marginBottom: 5 },
  infoRow: { minHeight: 44, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 14, borderTopWidth: 1, borderTopColor: workshopColors.border },
  lastInfoRow: { marginBottom: 2 },
  infoLabel: { flex: 1, color: workshopColors.muted, fontSize: 12 },
  infoValue: { flex: 1, color: workshopColors.ink, fontSize: 12, fontWeight: '700', textAlign: 'right' },
  offersHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 12 },
  sectionSubtitle: { color: workshopColors.muted, fontSize: 12, marginTop: 3 },
  offerCount: { minWidth: 30, height: 30, paddingHorizontal: 8, borderRadius: 10, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  offerCountText: { color: workshopColors.teal, fontSize: 12, fontWeight: '800' },
  offerList: { gap: 9, paddingBottom: 16 },
  shopOfferCard: { backgroundColor: workshopColors.surface, borderRadius: 15, borderWidth: 1, borderColor: workshopColors.border, padding: 12 },
  shopOfferHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  shopIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  shopName: { color: workshopColors.ink, flex: 1, fontSize: 13, fontWeight: '800' },
  offerItemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, borderTopWidth: 1, borderTopColor: workshopColors.border, marginTop: 10, paddingTop: 9, paddingLeft: 50 },
  firstOfferItemRow: { marginTop: 12 },
  offerInfo: { flex: 1, minWidth: 0 },
  qualityText: { color: workshopColors.muted, fontSize: 11, marginTop: 4 },
  brandText: { color: workshopColors.tealDark, fontSize: 10, fontWeight: '700', marginTop: 2 },
  priceText: { color: workshopColors.tealDark, fontSize: 13, fontWeight: '800' },
  emptyState: { alignItems: 'center', backgroundColor: workshopColors.surface, borderColor: workshopColors.border, borderRadius: 18, borderWidth: 1, padding: 24 },
  emptyTitle: { color: workshopColors.ink, fontSize: 15, fontWeight: '800', marginTop: 12 },
  emptyText: { color: workshopColors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 6 },
  loading: { padding: 30, alignItems: 'center' },
  errorText: { color: workshopColors.red, fontSize: 13, marginTop: 12 },
});

export default PartRequestDetailScreen;

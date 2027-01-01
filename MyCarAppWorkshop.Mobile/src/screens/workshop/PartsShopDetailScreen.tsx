import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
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
import { RouteProp } from '@react-navigation/native';
import { MainStackNavigationProp, MainStackParamList } from '../../types/navigation';
import { WorkshopPartQuality, WorkshopPartShopDetails } from '../../types/workshop';
import WorkshopIntakeService from '../../services/WorkshopIntakeService';
import { getErrorMessage } from '../../utils/errorMessage';
import { screenStyles, workshopColors } from '../../constants/workshopTheme';

interface PartsShopDetailScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<MainStackParamList, 'PartsShopDetail'>;
}

const qualityLabels: Record<WorkshopPartQuality, string> = {
  Original: 'Original',
  OriginalQuality: 'Original quality',
  Alternative: 'Alternative',
};

const PartsShopDetailScreen: React.FC<PartsShopDetailScreenProps> = ({ navigation, route }) => {
  const { vehicle, partRequestId, partsShopId } = route.params;
  const [shop, setShop] = useState<WorkshopPartShopDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadShop = useCallback(async (refresh = false): Promise<void> => {
    if (refresh) setIsRefreshing(true);
    else setIsLoading(true);
    setError(null);
    try {
      setShop(await WorkshopIntakeService.getPartShopDetails(vehicle.id, partRequestId, partsShopId));
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Could not load parts shop information.'));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [partRequestId, partsShopId, vehicle.id]);

  useFocusEffect(useCallback(() => {
    void loadShop();
  }, [loadShop]));

  return (
    <SafeAreaView style={screenStyles.container}>
      <ScrollView
        contentContainerStyle={screenStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void loadShop(true)}
            tintColor={workshopColors.teal}
          />
        }
      >
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={20} color={workshopColors.ink} />
          <Text style={styles.backText}>Offers</Text>
        </TouchableOpacity>
        <Text style={styles.eyebrow}>PARTS SHOP</Text>
        <Text style={screenStyles.pageTitle}>{shop?.name ?? 'Shop details'}</Text>
        <Text style={screenStyles.pageSubtitle}>{shop?.partTitle ?? 'Offer details for your request.'}</Text>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={workshopColors.teal} />
          </View>
        ) : shop ? (
          <>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Contact information</Text>
              <InfoRow icon="map-marker-outline" label="Address" value={shop.address} />
              <InfoRow icon="phone-outline" label="Phone" value={shop.phoneNumber} />
              <InfoRow icon="email-outline" label="Email" value={shop.email} last />
            </View>
            <View style={styles.offersHeading}>
              <Text style={styles.sectionTitle}>Offers from this shop</Text>
              <View style={styles.offerCount}>
                <Text style={styles.offerCountText}>{shop.offers.length}</Text>
              </View>
            </View>
            <View style={styles.offerList}>
              {shop.offers.map((offer, index) => (
                <View key={`${offer.quality}-${index}`} style={styles.offerCard}>
                  <View style={styles.qualityIcon}>
                    <MaterialCommunityIcons name="check-circle-outline" size={20} color={workshopColors.teal} />
                  </View>
                  <View style={styles.offerDescription}>
                    <Text style={styles.qualityText}>{qualityLabels[offer.quality]}</Text>
                    {offer.brand ? <Text style={styles.brandText}>{offer.brand}</Text> : null}
                  </View>
                  <Text style={styles.priceText}>{formatCurrency(offer.price)}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const InfoRow: React.FC<{
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  value: string;
  last?: boolean;
}> = ({ icon, label, value, last = false }) => (
  <View style={[styles.infoRow, last && styles.lastInfoRow]}>
    <MaterialCommunityIcons name={icon} size={19} color={workshopColors.teal} />
    <View style={styles.infoText}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || 'Not provided'}</Text>
    </View>
  </View>
);

const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(amount);

const styles = StyleSheet.create({
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, marginBottom: 22 },
  backText: { color: workshopColors.ink, fontSize: 14, fontWeight: '700' },
  eyebrow: { color: workshopColors.teal, fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginBottom: 8 },
  card: { backgroundColor: workshopColors.surface, borderRadius: 18, borderWidth: 1, borderColor: workshopColors.border, paddingHorizontal: 16, paddingTop: 13, marginTop: 20 },
  sectionTitle: { color: workshopColors.ink, fontSize: 16, fontWeight: '800', marginBottom: 7 },
  infoRow: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderTopColor: workshopColors.border },
  lastInfoRow: { marginBottom: 2 },
  infoText: { flex: 1 },
  infoLabel: { color: workshopColors.muted, fontSize: 10 },
  infoValue: { color: workshopColors.ink, fontSize: 13, fontWeight: '700', marginTop: 4 },
  offersHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 12 },
  offerCount: { minWidth: 30, height: 30, paddingHorizontal: 8, borderRadius: 10, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  offerCountText: { color: workshopColors.teal, fontSize: 12, fontWeight: '800' },
  offerList: { gap: 9, paddingBottom: 16 },
  offerCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: workshopColors.surface, borderRadius: 15, borderWidth: 1, borderColor: workshopColors.border, padding: 13 },
  qualityIcon: { width: 37, height: 37, borderRadius: 11, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  qualityText: { flex: 1, color: workshopColors.ink, fontSize: 13, fontWeight: '700' },
  offerDescription: { flex: 1 },
  brandText: { color: workshopColors.muted, fontSize: 11, marginTop: 3 },
  priceText: { color: workshopColors.tealDark, fontSize: 14, fontWeight: '800' },
  loading: { padding: 30, alignItems: 'center' },
  errorText: { color: workshopColors.red, fontSize: 13, marginTop: 12 },
});

export default PartsShopDetailScreen;

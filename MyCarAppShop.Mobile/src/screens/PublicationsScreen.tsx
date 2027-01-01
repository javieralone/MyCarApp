import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  ActivityIndicator, FlatList, Image, RefreshControl, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ShopTabNavigationProp } from '../types/navigation';
import { PartRequestCategory, PartRequestSummary } from '../types';
import PartsShopService from '../services/partsShopService';
import { errorMessage } from '../config/api';
import { colors, commonStyles } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';

const categoryLabels: Record<PartRequestCategory, string> = {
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

const PublicationsScreen: React.FC = () => {
  const navigation = useNavigation<ShopTabNavigationProp>();
  const [items, setItems] = useState<PartRequestSummary[]>([]);
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (refresh = false): Promise<void> => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const profile = await PartsShopService.getProfile();
      setHasProfile(profile !== null);
      setItems(profile ? await PartsShopService.getPublications() : []);
    } catch (loadError) {
      setError(errorMessage(loadError, 'Could not load publications.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  const openPublication = (item: PartRequestSummary): void => {
    navigation.navigate('PublicationDetail', { requestId: item.id });
  };

  const renderItem = ({ item }: { item: PartRequestSummary }): React.JSX.Element => (
    <TouchableOpacity style={styles.card} activeOpacity={0.75} onPress={() => openPublication(item)}>
      {item.photoUrl ? <Image source={{ uri: item.photoUrl }} style={styles.photo} /> : null}
      <View style={styles.cardHeading}>
        <View style={styles.partIcon}>
          <MaterialCommunityIcons name="car-wrench" size={21} color={colors.teal} />
        </View>
        <View style={styles.cardTitleWrap}>
          <Text style={styles.partTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.category}>{categoryLabels[item.category]}</Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={22} color={colors.muted} />
      </View>
      <View style={styles.vehicleLine}>
        <MaterialCommunityIcons name="car-outline" size={17} color={colors.muted} />
        <Text style={styles.vehicle}>{item.vehicleBrand} {item.vehicleModel} · {item.year || 'Year not provided'}</Text>
      </View>
      {item.description ? <Text numberOfLines={2} style={styles.description}>{item.description}</Text> : null}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={commonStyles.screen}>
      <FlatList
        data={items}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} tintColor={colors.teal} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={commonStyles.title}>Publications</Text>
            <Text style={commonStyles.subtitle}>Part requests matching the brands and categories you sell.</Text>
            {error ? <Text style={commonStyles.errorText}>{error}</Text> : null}
            {hasProfile === false ? (
              <TouchableOpacity style={styles.setupCard} onPress={() => navigation.navigate('Settings')}>
                <MaterialCommunityIcons name="tune-variant" size={24} color={colors.teal} />
                <View style={styles.setupText}>
                  <Text style={styles.setupTitle}>Set up your shop</Text>
                  <Text style={styles.setupSubtitle}>Choose the brands and parts you sell to see relevant requests.</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={20} color={colors.muted} />
              </TouchableOpacity>
            ) : undefined}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator color={colors.teal} size="large" style={styles.loader} />
          ) : hasProfile ? (
            <View style={styles.empty}>
              <MaterialCommunityIcons name="clipboard-text-search-outline" size={36} color={colors.teal} />
              <Text style={styles.emptyTitle}>No matching requests</Text>
              <Text style={styles.emptyText}>New requests appear here when a workshop needs a part for a vehicle brand you support.</Text>
            </View>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 30 },
  header: { marginBottom: 19 },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 17, padding: 14, marginBottom: 11 },
  photo: { width: '100%', height: 155, resizeMode: 'cover', borderRadius: 12, marginBottom: 12 },
  cardHeading: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  partIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  cardTitleWrap: { flex: 1 },
  partTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  category: { color: colors.teal, fontSize: 11, fontWeight: '700', marginTop: 4 },
  vehicleLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 13 },
  vehicle: { color: colors.ink, fontSize: 12, fontWeight: '600' },
  description: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 8 },
  setupCard: { flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 14, marginTop: 17 },
  setupText: { flex: 1 },
  setupTitle: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  setupSubtitle: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 3 },
  empty: { alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 18, padding: 24, marginTop: 5 },
  emptyTitle: { color: colors.ink, fontSize: 15, fontWeight: '800', marginTop: 12 },
  emptyText: { color: colors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 6 },
  loader: { padding: 28 },
});

export default PublicationsScreen;

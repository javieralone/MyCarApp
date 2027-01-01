import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  ActivityIndicator, Alert, FlatList, Modal, RefreshControl, StyleSheet, Text, TextInput,
  TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PartQuality, ShopOffer } from '../types';
import PartsShopService from '../services/partsShopService';
import { errorMessage } from '../config/api';
import { colors, commonStyles, formatCurrency } from '../constants/theme';

const qualityLabels: Record<PartQuality, string> = {
  Original: 'Original',
  Alternative: 'Alternative',
  OriginalQuality: 'Original quality',
};

const OffersScreen: React.FC = () => {
  const [items, setItems] = useState<ShopOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingOffer, setEditingOffer] = useState<ShopOffer | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editBrand, setEditBrand] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingOfferId, setDeletingOfferId] = useState<string | null>(null);

  const load = useCallback(async (refresh = false): Promise<void> => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      setItems(await PartsShopService.getOffers());
    } catch (loadError) {
      setError(errorMessage(loadError, 'Could not load your offers.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  const startEditing = (offer: ShopOffer): void => {
    setEditingOffer(offer);
    setEditPrice(String(offer.price));
    setEditBrand(offer.brand ?? '');
    setEditError(null);
  };

  const saveEdit = async (): Promise<void> => {
    if (!editingOffer) return;
    const price = Number(editPrice.replace(',', '.'));
    if (!Number.isFinite(price) || price <= 0) {
      setEditError('Enter a price greater than zero.');
      return;
    }

    setIsSaving(true);
    setEditError(null);
    try {
      const brand = editBrand.trim() || null;
      await PartsShopService.updateOffer(editingOffer.id, price, brand);
      setItems(current => current.map(item => item.id === editingOffer.id
        ? { ...item, price, brand }
        : item));
      setEditingOffer(null);
    } catch (saveError) {
      setEditError(errorMessage(saveError, 'Could not update this offer.'));
    } finally {
      setIsSaving(false);
    }
  };

  const deleteOffer = (offer: ShopOffer): void => {
    Alert.alert('Delete offer?', 'This removes your offer. The workshop publication will not be deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setDeletingOfferId(offer.id);
          void PartsShopService.deleteOffer(offer.id)
            .then(() => setItems(current => current.filter(item => item.id !== offer.id)))
            .catch(deleteError => Alert.alert(
              'Could not delete offer',
              errorMessage(deleteError, 'Try again.'),
            ))
            .finally(() => setDeletingOfferId(null));
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: ShopOffer }): React.JSX.Element => (
    <View style={styles.card}>
      <View style={styles.heading}>
        <View style={styles.icon}><MaterialCommunityIcons name="tag-outline" size={20} color={colors.teal} /></View>
        <View style={styles.titleWrap}>
          <Text style={styles.partTitle}>{item.partTitle}</Text>
          <Text style={styles.vehicle}>{item.vehicleBrand} {item.vehicleModel}</Text>
        </View>
        <Text style={styles.price}>{formatCurrency(item.price)}</Text>
      </View>
      <View style={styles.footer}>
        <Text style={styles.quality}>{qualityLabels[item.quality]}</Text>
        {item.brand ? <Text style={styles.brand}>{item.brand}</Text> : null}
      </View>
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => startEditing(item)}
          disabled={isSaving || deletingOfferId !== null}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="pencil-outline" size={17} color={colors.teal} />
          <Text style={styles.editActionText}>Edit offer</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteAction]}
          onPress={() => deleteOffer(item)}
          disabled={isSaving || deletingOfferId !== null}
          accessibilityRole="button"
        >
          {deletingOfferId === item.id
            ? <ActivityIndicator size="small" color={colors.red} />
            : <MaterialCommunityIcons name="delete-outline" size={17} color={colors.red} />}
          <Text style={styles.deleteActionText}>Delete offer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={commonStyles.screen}>
      <FlatList
        data={items}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} tintColor={colors.teal} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={commonStyles.title}>My offers</Text>
            <Text style={commonStyles.subtitle}>Parts and prices you have offered to workshops.</Text>
            {error ? <Text style={commonStyles.errorText}>{error}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          loading ? <ActivityIndicator size="large" color={colors.teal} style={styles.loader} /> : (
            <View style={styles.empty}>
              <MaterialCommunityIcons name="tag-multiple-outline" size={36} color={colors.teal} />
              <Text style={styles.emptyTitle}>No offers yet</Text>
              <Text style={styles.emptyText}>When you offer a part, it will be listed here.</Text>
            </View>
          )
        }
      />
      <Modal
        animationType="fade"
        transparent
        visible={editingOffer !== null}
        onRequestClose={() => {
          if (!isSaving) setEditingOffer(null);
        }}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit offer</Text>
            <Text style={styles.modalSubtitle}>{editingOffer?.partTitle}</Text>
            <Text style={commonStyles.label}>Price</Text>
            <TextInput
              style={commonStyles.input}
              value={editPrice}
              onChangeText={value => setEditPrice(value.replace(/[^\d.,]/g, ''))}
              keyboardType="decimal-pad"
              placeholder="0.00"
              editable={!isSaving}
            />
            <Text style={[commonStyles.label, styles.brandLabel]}>Brand (optional)</Text>
            <TextInput
              style={commonStyles.input}
              value={editBrand}
              onChangeText={setEditBrand}
              placeholder="Part manufacturer"
              autoCapitalize="words"
              editable={!isSaving}
            />
            {editError ? <Text style={commonStyles.errorText}>{editError}</Text> : null}
            <TouchableOpacity
              style={[commonStyles.primaryButton, styles.saveButton]}
              onPress={() => void saveEdit()}
              disabled={isSaving}
            >
              <Text style={commonStyles.primaryButtonText}>{isSaving ? 'Saving...' : 'Save changes'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setEditingOffer(null)}
              disabled={isSaving}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 30 },
  header: { marginBottom: 19 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 17, padding: 14, marginBottom: 10 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  titleWrap: { flex: 1 },
  partTitle: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  vehicle: { color: colors.muted, fontSize: 11, marginTop: 4 },
  price: { color: colors.tealDark, fontSize: 13, fontWeight: '800' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 12 },
  quality: { backgroundColor: '#E8F1EE', borderRadius: 9, color: colors.tealDark, fontSize: 11, fontWeight: '700', overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 6 },
  brand: { color: colors.muted, fontSize: 11 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 13, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 11 },
  actionButton: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
  editActionText: { color: colors.teal, fontSize: 11, fontWeight: '700' },
  deleteAction: { backgroundColor: colors.redSoft, borderColor: '#F3D6D6' },
  deleteActionText: { color: colors.red, fontSize: 11, fontWeight: '700' },
  empty: { alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 18, padding: 24 },
  emptyTitle: { color: colors.ink, fontSize: 15, fontWeight: '800', marginTop: 12 },
  emptyText: { color: colors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 6 },
  loader: { padding: 28 },
  modalBackdrop: { flex: 1, backgroundColor: '#172B3A88', justifyContent: 'center', padding: 22 },
  modalCard: { backgroundColor: colors.surface, borderRadius: 20, padding: 20 },
  modalTitle: { color: colors.ink, fontSize: 20, fontWeight: '800' },
  modalSubtitle: { color: colors.muted, fontSize: 13, marginTop: 5, marginBottom: 18 },
  brandLabel: { marginTop: 15 },
  saveButton: { marginTop: 20 },
  cancelButton: { alignItems: 'center', padding: 14, marginTop: 3 },
  cancelText: { color: colors.muted, fontSize: 14, fontWeight: '700' },
});

export default OffersScreen;

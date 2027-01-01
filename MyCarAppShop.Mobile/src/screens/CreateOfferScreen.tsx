import React, { useState } from 'react';
import {
  Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { RouteProp } from '@react-navigation/native';
import { MainStackNavigationProp, MainStackParamList } from '../types/navigation';
import { PartOfferInput, PartQuality } from '../types';
import PartsShopService from '../services/partsShopService';
import { errorMessage } from '../config/api';
import { colors, commonStyles } from '../constants/theme';

interface Props {
  navigation: MainStackNavigationProp;
  route: RouteProp<MainStackParamList, 'CreateOffer'>;
}

interface OfferDraft {
  quality: PartQuality;
  price: string;
  brand: string;
}

const qualities: { value: PartQuality; label: string }[] = [
  { value: 'Original', label: 'Original' },
  { value: 'Alternative', label: 'Alternative' },
  { value: 'OriginalQuality', label: 'Original quality' },
];

const CreateOfferScreen: React.FC<Props> = ({ navigation, route }) => {
  const { request } = route.params;
  const [offers, setOffers] = useState<OfferDraft[]>([{ quality: 'Original', price: '', brand: '' }]);
  const [busy, setBusy] = useState(false);

  const updateOffer = (index: number, patch: Partial<OfferDraft>): void => {
    setOffers(current => current.map((offer, offerIndex) => offerIndex === index ? { ...offer, ...patch } : offer));
  };

  const addOffer = (): void => {
    const available = qualities.find(item => !offers.some(offer => offer.quality === item.value));
    if (!available) {
      Alert.alert('All qualities added', 'You can offer each quality once for this request.');
      return;
    }
    setOffers(current => [...current, { quality: available.value, price: '', brand: '' }]);
  };

  const submit = async (): Promise<void> => {
    const normalized: PartOfferInput[] = [];
    for (const offer of offers) {
      const price = Number(offer.price.replace(',', '.'));
      if (!Number.isFinite(price) || price <= 0) {
        Alert.alert('Invalid price', 'Enter a price greater than zero for every item.');
        return;
      }
      normalized.push({
        quality: offer.quality,
        price,
        ...(offer.brand.trim() ? { brand: offer.brand.trim() } : {}),
      });
    }

    setBusy(true);
    try {
      await PartsShopService.createOffers(request.id, normalized);
      Alert.alert('Offer sent', 'Your offer has been published.', [
        { text: 'OK', onPress: () => navigation.navigate('Tabs', { screen: 'Offers' }) },
      ]);
    } catch (error) {
      Alert.alert('Could not send offer', errorMessage(error, 'Try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={commonStyles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={20} color={colors.ink} />
          <Text style={styles.backText}>Publication</Text>
        </TouchableOpacity>
        <Text style={commonStyles.title}>Make an offer</Text>
        <Text style={commonStyles.subtitle}>{request.title} for {request.vehicleBrand} {request.vehicleModel}</Text>
        {offers.map((offer, index) => (
          <View key={offer.quality} style={[commonStyles.card, styles.offerCard]}>
            <View style={styles.rowHeading}>
              <Text style={styles.itemTitle}>Item {index + 1}</Text>
              {offers.length > 1 ? (
                <TouchableOpacity onPress={() => setOffers(current => current.filter((_, i) => i !== index))} accessibilityLabel="Remove item">
                  <MaterialCommunityIcons name="close-circle-outline" size={22} color={colors.red} />
                </TouchableOpacity>
              ) : null}
            </View>
            <Text style={commonStyles.label}>Quality</Text>
            <View style={styles.qualityOptions}>
              {qualities.map(option => (
                <TouchableOpacity
                  key={option.value}
                  disabled={offers.some((other, otherIndex) => otherIndex !== index && other.quality === option.value)}
                  style={[
                    styles.quality,
                    offer.quality === option.value && styles.qualitySelected,
                    offers.some((other, otherIndex) => otherIndex !== index && other.quality === option.value)
                      && styles.qualityDisabled,
                  ]}
                  onPress={() => updateOffer(index, { quality: option.value })}
                >
                  <Text style={[
                    styles.qualityText,
                    offer.quality === option.value && styles.qualityTextSelected,
                    offers.some((other, otherIndex) => otherIndex !== index && other.quality === option.value)
                      && styles.qualityDisabledText,
                  ]}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={[commonStyles.label, styles.fieldLabel]}>Price</Text>
            <TextInput
              style={commonStyles.input}
              value={offer.price}
              onChangeText={value => updateOffer(index, { price: value.replace(/[^\d.,]/g, '') })}
              keyboardType="decimal-pad"
              placeholder="0.00"
            />
            <Text style={[commonStyles.label, styles.fieldLabel]}>Brand (optional)</Text>
            <TextInput
              style={commonStyles.input}
              value={offer.brand}
              onChangeText={value => updateOffer(index, { brand: value })}
              placeholder="Part manufacturer"
              autoCapitalize="words"
            />
          </View>
        ))}
        <TouchableOpacity style={styles.addButton} onPress={addOffer}>
          <MaterialCommunityIcons name="plus-circle-outline" size={20} color={colors.teal} />
          <Text style={styles.addText}>Add another item</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[commonStyles.primaryButton, styles.submit]} onPress={() => void submit()} disabled={busy}>
          <Text style={commonStyles.primaryButtonText}>{busy ? 'Sending...' : 'Offer'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 35 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 22 },
  backText: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  offerCard: { marginTop: 16 },
  rowHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 },
  itemTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  qualityOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  quality: { borderColor: colors.border, borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 9, backgroundColor: colors.surface },
  qualitySelected: { backgroundColor: '#E8F1EE', borderColor: colors.teal },
  qualityDisabled: { backgroundColor: '#F3F6F5', borderColor: colors.border },
  qualityText: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  qualityTextSelected: { color: colors.tealDark },
  qualityDisabledText: { color: '#AAB4BA' },
  fieldLabel: { marginTop: 14 },
  addButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 7, padding: 15, marginTop: 4 },
  addText: { color: colors.teal, fontSize: 14, fontWeight: '700' },
  submit: { marginTop: 7 },
});

export default CreateOfferScreen;

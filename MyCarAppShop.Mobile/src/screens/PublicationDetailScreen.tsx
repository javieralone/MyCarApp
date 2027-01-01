import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { RouteProp } from '@react-navigation/native';
import { MainStackNavigationProp, MainStackParamList } from '../types/navigation';
import { PartRequestCategory, PartRequestDetails } from '../types';
import PartsShopService from '../services/partsShopService';
import { errorMessage } from '../config/api';
import { colors, commonStyles } from '../constants/theme';

interface Props {
  navigation: MainStackNavigationProp;
  route: RouteProp<MainStackParamList, 'PublicationDetail'>;
}

const categoryLabels: Record<PartRequestCategory, string> = {
  Bodywork: 'Bodywork', Engine: 'Engine', FrontEnd: 'Front end', Brakes: 'Brakes',
  Transmission: 'Transmission', Clutch: 'Clutch', Electrical: 'Electrical',
  FuelSystem: 'Fuel system', Ignition: 'Ignition', TimingSystem: 'Timing system',
};

const PublicationDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { requestId } = route.params;
  const [request, setRequest] = useState<PartRequestDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      setRequest(await PartsShopService.getPublication(requestId));
    } catch (loadError) {
      setError(errorMessage(loadError, 'Could not load this publication.'));
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  const dismiss = (): void => {
    Alert.alert('Delete publication?', 'This will hide the request from your shop only.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setBusy(true);
          void PartsShopService.dismissPublication(requestId)
            .then(() => navigation.goBack())
            .catch(deleteError => setError(errorMessage(deleteError, 'Could not hide this publication.')))
            .finally(() => setBusy(false));
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={commonStyles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={20} color={colors.ink} />
          <Text style={styles.backText}>Publications</Text>
        </TouchableOpacity>
        {loading ? <ActivityIndicator size="large" color={colors.teal} style={styles.loader} /> : null}
        {error ? <Text style={commonStyles.errorText}>{error}</Text> : null}
        {request ? (
          <>
            <Text style={styles.eyebrow}>PART REQUEST</Text>
            <Text style={commonStyles.title}>{request.title}</Text>
            <Text style={commonStyles.subtitle}>{categoryLabels[request.category]}</Text>
            <View style={[commonStyles.card, styles.detailsCard]}>
              {request.photoUrl ? <Image source={{ uri: request.photoUrl }} style={styles.photo} /> : null}
              <Text style={styles.sectionTitle}>Vehicle details</Text>
              <Info label="Vehicle" value={`${request.vehicleBrand} ${request.vehicleModel}`} />
              <Info label="Year" value={request.year || null} />
              <Info label="Chassis number" value={request.chassisNumber} />
              <Info label="Engine number" value={request.engineNumber} />
              <Info label="Fuel type" value={request.fuelType} />
              <Info label="Transmission" value={request.transmissionType} />
              <Text style={[styles.sectionTitle, { marginTop: 15 }]}>Requested part</Text>
              <Info label="Type" value={categoryLabels[request.category]} />
              <Info label="Description" value={request.description} last />
            </View>
            <TouchableOpacity
              style={[commonStyles.primaryButton, styles.action]}
              onPress={() => navigation.navigate('CreateOffer', { request })}
              disabled={busy}
            >
              <Text style={commonStyles.primaryButtonText}>I have it</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[commonStyles.secondaryButton, styles.delete]} onPress={dismiss} disabled={busy}>
              <Text style={styles.deleteText}>{busy ? 'Please wait...' : 'Delete'}</Text>
            </TouchableOpacity>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const Info: React.FC<{ label: string; value: string | number | null; last?: boolean }> = ({ label, value, last }) => (
  <View style={[styles.info, last && styles.lastInfo]}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value === null || value === '' ? 'Not provided' : String(value)}</Text>
  </View>
);

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 34 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 22 },
  backText: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  eyebrow: { color: colors.teal, fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginBottom: 8 },
  detailsCard: { marginTop: 20 },
  photo: { width: '100%', height: 185, borderRadius: 13, resizeMode: 'cover', marginBottom: 12 },
  sectionTitle: { color: colors.ink, fontSize: 15, fontWeight: '800', marginBottom: 7 },
  info: { minHeight: 43, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, borderTopWidth: 1, borderTopColor: colors.border },
  lastInfo: { marginBottom: 0 },
  infoLabel: { flex: 1, color: colors.muted, fontSize: 12 },
  infoValue: { flex: 1, color: colors.ink, fontSize: 12, fontWeight: '700', textAlign: 'right' },
  action: { marginTop: 18 },
  delete: { marginTop: 10, backgroundColor: colors.redSoft, borderColor: '#F3D6D6' },
  deleteText: { color: colors.red, fontSize: 14, fontWeight: '700' },
  loader: { padding: 35 },
});

export default PublicationDetailScreen;

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { MainStackNavigationProp, MainStackParamList } from '../types/navigation';
import { RepairHistory } from '../types';
import HeaderBar from '../components/HeaderBar';
import CarService from '../services/CarService';

interface RepairDetailScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<MainStackParamList, 'RepairDetail'>;
}

const RepairDetailScreen: React.FC<RepairDetailScreenProps> = ({ navigation, route }) => {
  const { repair: summary, vehicleId } = route.params;
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const darkMode = user?.darkMode ?? false;
  const locale = i18n.language.startsWith('es') ? 'es-AR' : 'en-US';
  const [repair, setRepair] = useState<RepairHistory>(summary);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadRepair = async (): Promise<void> => {
      try {
        setRepair(await CarService.getRepair(vehicleId, summary.id));
      } catch (error) {
        Alert.alert(
          t('common.error'),
          error instanceof Error ? error.message : t('repairDetail.loadError'),
        );
      } finally {
        setIsLoading(false);
      }
    };
    void loadRepair();
  }, [summary.id, vehicleId, t]);

  const formatDate = (dateString: string): string =>
    new Intl.DateTimeFormat(locale, { dateStyle: 'medium' })
      .format(new Date(dateString));

  const formatCurrency = (amount: number): string =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'ARS',
      currencyDisplay: 'symbol',
    }).format(amount);

  const formatMileage = (mileage?: number | null): string =>
    mileage === null || mileage === undefined
      ? t('repairDetail.mileageNotRecorded')
      : `${new Intl.NumberFormat(locale).format(mileage)} ${t('carDetail.kilometers')}`;

  return (
    <SafeAreaView style={[styles.container, darkMode && styles.darkContainer]}>
      <HeaderBar
        title={t('repairDetail.title')}
        onBackPress={() => navigation.goBack()}
        backLabel={t('common.back')}
        darkMode={darkMode}
      />
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0f766e" />
        </View>
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          <View style={[styles.card, darkMode && styles.darkCard]}>
            <Text style={[styles.title, darkMode && styles.darkPrimaryText]}>
              {repair.workshopName}
            </Text>

            <Text style={[styles.sectionTitle, darkMode && styles.darkPrimaryText]}>
              {t('repairDetail.workshopInformation')}
            </Text>
            <DetailRow
              label={t('repairDetail.phone')}
              value={repair.workshopPhone || t('repairDetail.notAvailable')}
              darkMode={darkMode}
            />
            <DetailRow
              label={t('repairDetail.address')}
              value={repair.workshopAddress || t('repairDetail.notAvailable')}
              darkMode={darkMode}
            />

            <Text style={[styles.sectionTitle, styles.serviceSectionTitle, darkMode && styles.darkPrimaryText]}>
              {t('repairDetail.serviceInformation')}
            </Text>
            <DetailRow
              label={t('repairDetail.date')}
              value={formatDate(repair.date)}
              darkMode={darkMode}
            />
            <DetailRow
              label={t('repairDetail.summary')}
              value={repair.summary}
              darkMode={darkMode}
            />
            <DetailRow
              label={t('repairDetail.mileage')}
              value={formatMileage(repair.mileage)}
              darkMode={darkMode}
            />
            <DetailRow
              label={t('repairDetail.cost')}
              value={formatCurrency(repair.cost ?? 0)}
              darkMode={darkMode}
            />

            {repair.notes ? (
              <>
                <Text style={[styles.sectionTitle, styles.serviceSectionTitle, darkMode && styles.darkPrimaryText]}>
                  {t('repairDetail.additionalNotes')}
                </Text>
                <Text style={[styles.value, darkMode && styles.darkPrimaryText]}>{repair.notes}</Text>
              </>
            ) : null}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

interface DetailRowProps {
  label: string;
  value: string;
  darkMode: boolean;
}

const DetailRow: React.FC<DetailRowProps> = ({ label, value, darkMode }) => (
  <View style={styles.detailItem}>
    <Text style={[styles.label, darkMode && styles.darkSecondaryText]}>{label}</Text>
    <Text style={[styles.value, darkMode && styles.darkPrimaryText]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  darkContainer: {
    backgroundColor: '#111827',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  darkCard: {
    backgroundColor: '#1f2937',
  },
  title: {
    color: '#1e293b',
    fontSize: 23,
    fontWeight: '700',
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#1e293b',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 16,
  },
  serviceSectionTitle: {
    borderTopColor: '#e5e7eb',
    borderTopWidth: 1,
    marginTop: 8,
    paddingTop: 20,
  },
  detailItem: {
    marginBottom: 18,
  },
  label: {
    color: '#64748b',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 5,
    textTransform: 'uppercase',
  },
  value: {
    color: '#1e293b',
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 24,
  },
  darkPrimaryText: {
    color: '#f3f4f6',
  },
  darkSecondaryText: {
    color: '#cbd5e1',
  },
});

export default RepairDetailScreen;

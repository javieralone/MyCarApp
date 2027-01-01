import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import HeaderBar from '../components/HeaderBar';
import { useAuth } from '../context/AuthContext';
import CarService from '../services/CarService';
import WorkshopService from '../services/WorkshopService';
import { MainStackNavigationProp, MainStackParamList } from '../types/navigation';
import { VehicleAppointment, WorkshopAppointmentDetail } from '../types';

interface AppointmentDetailScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<MainStackParamList, 'AppointmentDetail'>;
}

const AppointmentDetailScreen: React.FC<AppointmentDetailScreenProps> = ({ navigation, route }) => {
  const workshopContext = 'appointment' in route.params
    ? {
        appointment: route.params.appointment,
        vehicleId: route.params.vehicleId,
        activeRepair: undefined,
        workshopId: route.params.appointment.workshopId,
      }
    : {
        appointment: undefined,
        vehicleId: undefined,
        activeRepair: route.params.activeRepair,
        workshopId: route.params.activeRepair.workshopId,
      };
  const { appointment, vehicleId, activeRepair, workshopId } = workshopContext;
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const darkMode = user?.darkMode ?? false;
  const locale = i18n.language.startsWith('es') ? 'es-AR' : 'en-US';
  const [workshopDetail, setWorkshopDetail] = useState<WorkshopAppointmentDetail | null>(null);
  const [isLoadingWorkshop, setIsLoadingWorkshop] = useState(true);
  const [workshopLoadError, setWorkshopLoadError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadWorkshopDetail = async (): Promise<void> => {
      setIsLoadingWorkshop(true);
      setWorkshopLoadError(null);
      try {
        const detail = await WorkshopService.getWorkshopAppointmentDetail(workshopId);
        if (isMounted) setWorkshopDetail(detail);
      } catch (error) {
        const message = typeof error === 'object' && error !== null
          && 'message' in error && typeof error.message === 'string'
          ? error.message
          : t('appointmentDetail.loadError');
        if (isMounted) setWorkshopLoadError(message);
      } finally {
        if (isMounted) setIsLoadingWorkshop(false);
      }
    };
    void loadWorkshopDetail();
    return () => {
      isMounted = false;
    };
  }, [workshopId, t]);

  const formatDate = (date: string): string =>
    new Intl.DateTimeFormat(locale, { dateStyle: 'medium' })
      .format(new Date(`${date.slice(0, 10)}T00:00:00`));

  const openContactLink = async (url: string): Promise<void> => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (!supported) {
        Alert.alert(t('common.error'), t('appointmentDetail.contactActionError'));
        return;
      }
      await Linking.openURL(url);
    } catch {
      Alert.alert(t('common.error'), t('appointmentDetail.contactActionError'));
    }
  };

  const handleGetDirections = (): void => {
    const address = workshopDetail?.address || appointment?.workshopAddress || activeRepair?.workshopAddress;
    if (address) {
      void openContactLink(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
      );
    }
  };

  const handleCallWorkshop = (): void => {
    const phone = workshopDetail?.phone || appointment?.workshopPhone || activeRepair?.workshopPhone;
    if (phone) void openContactLink(`tel:${phone.replace(/\s/g, '')}`);
  };

  const cancelAppointment = async (
    appointmentToCancel: VehicleAppointment,
    vehicleIdToCancel: string,
  ): Promise<void> => {
    setIsCancelling(true);
    try {
      await CarService.cancelAppointment(vehicleIdToCancel, appointmentToCancel.id);
      navigation.popToTop();
    } catch (error) {
      const message = typeof error === 'object' && error !== null
        && 'message' in error && typeof error.message === 'string'
        ? error.message
        : t('appointmentDetail.cancelError');
      setIsCancelling(false);
      Alert.alert(t('common.error'), message);
    }
  };

  const confirmCancelAppointment = (
    appointmentToCancel: VehicleAppointment,
    vehicleIdToCancel: string,
  ): void => {
    Alert.alert(
      t('appointmentDetail.cancelTitle'),
      t('appointmentDetail.cancelConfirmation'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('appointmentDetail.cancelAction'),
          style: 'destructive',
          onPress: () => void cancelAppointment(appointmentToCancel, vehicleIdToCancel),
        },
      ],
    );
  };

  const featureCards = workshopDetail
    ? [
        {
          key: 'towService',
          icon: '🚛',
          label: t('appointmentDetail.towService'),
          isAvailable: workshopDetail.workshopServices.towService,
          status: workshopDetail.workshopServices.towService
            ? t('appointmentDetail.available')
            : t('appointmentDetail.notAvailable'),
        },
        {
          key: 'mercadoPago',
          icon: '💳',
          label: t('appointmentDetail.mercadoPago'),
          isAvailable: workshopDetail.workshopServices.mercadoPago,
          status: workshopDetail.workshopServices.mercadoPago
            ? t('appointmentDetail.accepted')
            : t('appointmentDetail.notAccepted'),
        },
        {
          key: 'bankCards',
          icon: '🏦',
          label: t('appointmentDetail.bankCards'),
          isAvailable: workshopDetail.workshopServices.bankCards,
          status: workshopDetail.workshopServices.bankCards
            ? t('appointmentDetail.accepted')
            : t('appointmentDetail.notAccepted'),
        },
        {
          key: 'invoiceA',
          icon: '📄',
          label: t('appointmentDetail.invoiceA'),
          isAvailable: workshopDetail.workshopServices.invoiceA,
          status: workshopDetail.workshopServices.invoiceA
            ? t('appointmentDetail.available')
            : t('appointmentDetail.notAvailable'),
        },
      ]
    : [];

  const workshopName = workshopDetail?.name || appointment?.workshopName || activeRepair?.workshopName || '';
  const workshopAddress = workshopDetail?.address || appointment?.workshopAddress || activeRepair?.workshopAddress || '';
  const workshopPhone = workshopDetail?.phone || appointment?.workshopPhone || activeRepair?.workshopPhone || '';

  return (
    <SafeAreaView style={[styles.container, darkMode && styles.darkContainer]}>
      <HeaderBar
        title={t('appointmentDetail.title')}
        onBackPress={() => navigation.goBack()}
        backLabel={t('common.back')}
        darkMode={darkMode}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.headerCard, darkMode && styles.darkCard]}>
          <Text style={[styles.workshopName, darkMode && styles.darkPrimaryText]}>
            {workshopName}
          </Text>
          {workshopDetail ? (
            <View style={styles.headerMeta}>
              <Text style={[styles.rating, darkMode && styles.darkSecondaryText]}>
                ⭐ {workshopDetail.rating.toFixed(1)}
              </Text>
              <Text style={[
                styles.openStatus,
                { color: workshopDetail.isOpen ? '#15803d' : '#b91c1c' },
              ]}>
                {workshopDetail.isOpen
                  ? t('appointmentDetail.openNow')
                  : t('appointmentDetail.closed')}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={[styles.section, darkMode && styles.darkCard]}>
          <Text style={[styles.sectionTitle, darkMode && styles.darkPrimaryText]}>
            {t('appointmentDetail.contactInformation')}
          </Text>
          <DetailRow
            icon="📍"
            label={t('appointmentDetail.address')}
            value={workshopAddress || t('appointmentDetail.notAvailable')}
            darkMode={darkMode}
          />
          <DetailRow
            icon="📞"
            label={t('appointmentDetail.phone')}
            value={workshopPhone || t('appointmentDetail.notAvailable')}
            darkMode={darkMode}
          />
          <View style={styles.contactActions}>
            <TouchableOpacity
              style={[styles.contactButton, darkMode && styles.darkContactButton]}
              onPress={handleGetDirections}
              disabled={!workshopAddress}
            >
              <Text style={styles.contactButtonIcon}>🗺️</Text>
              <Text style={[styles.contactButtonText, darkMode && styles.darkPrimaryText]}>
                {t('appointmentDetail.getDirections')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.contactButton, darkMode && styles.darkContactButton]}
              onPress={handleCallWorkshop}
              disabled={!workshopPhone}
            >
              <Text style={styles.contactButtonIcon}>📞</Text>
              <Text style={[styles.contactButtonText, darkMode && styles.darkPrimaryText]}>
                {t('appointmentDetail.callNow')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.section, darkMode && styles.darkCard]}>
          <Text style={[styles.sectionTitle, darkMode && styles.darkPrimaryText]}>
            {t('appointmentDetail.availableServices')}
          </Text>
          {isLoadingWorkshop ? (
            <ActivityIndicator color="#0f766e" />
          ) : workshopLoadError ? (
            <Text style={[styles.errorText, darkMode && styles.darkSecondaryText]}>
              {workshopLoadError}
            </Text>
          ) : (
            <View style={styles.servicesGrid}>
              {featureCards.map(feature => (
                <View
                  key={feature.key}
                  style={[styles.serviceCard, darkMode && styles.darkServiceCard]}
                >
                  <View style={styles.serviceIconContainer}>
                    <Text style={styles.serviceIcon}>{feature.icon}</Text>
                    <View style={[
                      styles.availabilityDot,
                      { backgroundColor: feature.isAvailable ? '#16a34a' : '#dc2626' },
                    ]} />
                  </View>
                  <Text style={[styles.serviceTitle, darkMode && styles.darkPrimaryText]}>
                    {feature.label}
                  </Text>
                  <Text style={[
                    styles.serviceStatus,
                    { color: feature.isAvailable ? '#15803d' : '#b91c1c' },
                  ]}>
                    {feature.status}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {appointment ? (
          <View style={[styles.section, darkMode && styles.darkCard]}>
            <Text style={[styles.sectionTitle, darkMode && styles.darkPrimaryText]}>
              {t('appointmentDetail.bookedAppointment')}
            </Text>
            <DetailRow
              icon="🔧"
              label={t('appointmentDetail.service')}
              value={t(`findWorkshop.serviceTypes.${appointment.serviceType}`, {
                defaultValue: appointment.serviceType,
              })}
              darkMode={darkMode}
            />
            <DetailRow
              icon="📅"
              label={t('appointmentDetail.dateAndTime')}
              value={`${formatDate(appointment.appointmentDate)} · ${appointment.timeSlot}`}
              darkMode={darkMode}
            />
            <DetailRow
              icon="📌"
              label={t('appointmentDetail.status')}
              value={t(`carDetail.appointmentStatuses.${appointment.status}`, {
                defaultValue: appointment.status,
              })}
              darkMode={darkMode}
            />
            {appointment.estimatedCompletionDate ? (
              <DetailRow
                icon="⏱️"
                label={t('appointmentDetail.estimatedCompletion')}
                value={formatDate(appointment.estimatedCompletionDate)}
                darkMode={darkMode}
              />
            ) : null}
            {appointment.notes ? (
              <DetailRow
                icon="📝"
                label={t('appointmentDetail.notes')}
                value={appointment.notes}
                darkMode={darkMode}
              />
            ) : null}
            {appointment.status === 'Scheduled' ? (
              <TouchableOpacity
                style={[styles.cancelButton, isCancelling && styles.disabledButton]}
                onPress={() => confirmCancelAppointment(appointment, vehicleId)}
                disabled={isCancelling}
                accessibilityRole="button"
              >
                <Text style={styles.cancelButtonText}>
                  {isCancelling ? t('appointmentDetail.cancelling') : t('appointmentDetail.cancelAction')}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

interface DetailRowProps {
  icon: string;
  label: string;
  value: string;
  darkMode: boolean;
}

const DetailRow: React.FC<DetailRowProps> = ({ icon, label, value, darkMode }) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailIcon}>{icon}</Text>
    <View style={styles.detailCopy}>
      <Text style={[styles.detailLabel, darkMode && styles.darkSecondaryText]}>{label}</Text>
      <Text style={[styles.detailValue, darkMode && styles.darkPrimaryText]}>{value}</Text>
    </View>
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
  content: {
    padding: 16,
  },
  headerCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 14,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 14,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  darkCard: {
    backgroundColor: '#1f2937',
  },
  workshopName: {
    color: '#1e293b',
    fontSize: 21,
    fontWeight: '700',
    marginBottom: 8,
  },
  headerMeta: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
  },
  rating: {
    color: '#64748b',
    fontSize: 14,
    fontWeight: '600',
  },
  openStatus: {
    fontSize: 14,
    fontWeight: '700',
  },
  sectionTitle: {
    color: '#1e293b',
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 14,
  },
  detailRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 12,
  },
  detailIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  detailCopy: {
    flex: 1,
  },
  detailLabel: {
    color: '#64748b',
    fontSize: 13,
    marginBottom: 3,
  },
  detailValue: {
    color: '#1e293b',
    fontSize: 15,
    fontWeight: '500',
  },
  contactActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  contactButton: {
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 9,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 11,
  },
  darkContactButton: {
    backgroundColor: '#374151',
  },
  contactButtonIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  contactButtonText: {
    color: '#1e293b',
    fontSize: 13,
    fontWeight: '600',
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  serviceCard: {
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
    borderRadius: 10,
    borderWidth: 1,
    flexBasis: '47%',
    flexGrow: 1,
    padding: 12,
  },
  darkServiceCard: {
    backgroundColor: '#111827',
    borderColor: '#374151',
  },
  serviceIconContainer: {
    alignItems: 'center',
    height: 34,
    justifyContent: 'center',
    marginBottom: 7,
    width: 34,
  },
  serviceIcon: {
    fontSize: 23,
  },
  availabilityDot: {
    borderColor: '#fff',
    borderRadius: 5,
    borderWidth: 1,
    height: 9,
    position: 'absolute',
    right: -3,
    top: -2,
    width: 9,
  },
  serviceTitle: {
    color: '#1e293b',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
  },
  serviceStatus: {
    fontSize: 12,
    fontWeight: '600',
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 14,
  },
  darkPrimaryText: {
    color: '#f3f4f6',
  },
  darkSecondaryText: {
    color: '#cbd5e1',
  },
  cancelButton: {
    alignItems: 'center',
    backgroundColor: '#b91c1c',
    borderRadius: 10,
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 15,
  },
  disabledButton: {
    opacity: 0.6,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default AppointmentDetailScreen;

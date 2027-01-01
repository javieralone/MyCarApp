import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { MainStackNavigationProp } from '../types/navigation';
import { RouteProp } from '@react-navigation/native';
import { Car, RepairHistory, VehicleAppointment } from '../types';
import HeaderBar from '../components/HeaderBar';
import CarMenu from '../components/CarMenu';
import CarService from '../services/CarService';
import VehiclePhotoStorageService from '../services/VehiclePhotoStorageService';
import TransferService from '../services/TransferService';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

interface CarDetailScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<{ CarDetail: { car: Car } }, 'CarDetail'>;
}

const CarDetailScreen: React.FC<CarDetailScreenProps> = ({ navigation, route }) => {
  const { car: initialCar } = route.params;
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const darkMode = user?.darkMode ?? false;
  const locale = i18n.language.startsWith('es') ? 'es-AR' : 'en-US';
  const [car, setCar] = useState(initialCar);
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);
  const [currentPhoto, setCurrentPhoto] = useState(initialCar.photo);
  const [repairHistory, setRepairHistory] = useState<RepairHistory[]>([]);
  const [appointments, setAppointments] = useState<VehicleAppointment[]>([]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', async () => {
      try {
        const [updatedCar, history, vehicleAppointments] = await Promise.all([
          CarService.getCarByGuid(car.guid),
          CarService.getRepairHistory(car.guid),
          CarService.getAppointments(car.guid),
        ]);
        if (updatedCar) {
          const carWithLocalPhoto = user
            ? await VehiclePhotoStorageService.attachPhoto(user.id, updatedCar)
            : updatedCar;
          setCar(carWithLocalPhoto);
          setCurrentPhoto(carWithLocalPhoto.photo);
        }
        setRepairHistory(history);
        setAppointments(vehicleAppointments);
      } catch (error) {
        Alert.alert(
          t('common.error'),
          error instanceof Error ? error.message : t('carDetail.loadError'),
        );
      }
    });

    return unsubscribe;
  }, [navigation, car.guid, user?.id, t]);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const toggleHistory = () => {
    setIsHistoryExpanded(!isHistoryExpanded);
  };

  const toggleMenu = () => {
    setIsMenuVisible(!isMenuVisible);
  };

  const handleMenuClose = () => {
    setIsMenuVisible(false);
  };

  const handleTransfer = () => {
    navigation.navigate('Transfer', { car });
  };

  const handleCancelTransfer = () => {
    if (!car.pendingTransferId) return;
    Alert.alert(t('carDetail.cancelTransferTitle'), t('carDetail.cancelTransferMessage'), [
      { text: t('carDetail.keepTransferRequest'), style: 'cancel' },
      {
        text: t('carDetail.cancelTransferAction'),
        style: 'destructive',
        onPress: async () => {
          try {
            await TransferService.cancelTransfer(car.pendingTransferId!);
            const updatedCar = await CarService.getCarByGuid(car.guid);
            if (updatedCar) {
              setCar(user
                ? await VehiclePhotoStorageService.attachPhoto(user.id, updatedCar)
                : updatedCar);
            }
          } catch (error) {
            Alert.alert(
              t('common.error'),
              error instanceof Error ? error.message : t('carDetail.cancelTransferError'),
            );
          }
        },
      },
    ]);
  };

  const handleReminders = () => {
    navigation.navigate('Reminders', { car });
  };

  const handleEditInfo = () => {
    navigation.navigate('EditInfo', { car });
  };

  const handleChangePhoto = () => {
    setShowPhotoOptions(true);
  };

  const handleDownloadHistory = async () => {
    try {
      const history = await Promise.all(
        (await CarService.getRepairHistory(car.guid)).map(repair =>
          CarService.getRepair(car.guid, repair.id),
        ),
      );
      const formatCurrency = (amount: number) =>
        new Intl.NumberFormat(locale, {
          style: 'currency',
          currency: 'ARS',
          currencyDisplay: 'symbol',
        }).format(amount);
      const escapeHtml = (value: string) =>
        value.replace(/[&<>"']/g, character => ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[character] ?? character);
      const rows = history.map(repair => `
        <tr>
          <td>${escapeHtml(formatDate(repair.date))}</td>
          <td>${escapeHtml(repair.workshopName)}</td>
          <td>${escapeHtml(repair.summary)}</td>
          <td>${escapeHtml(formatCurrency(repair.cost ?? 0))}</td>
          <td>${escapeHtml(repair.notes ?? repair.description ?? '')}</td>
        </tr>`).join('');
      const document = `
        <html>
          <head><meta charset="utf-8"><style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #1e293b; }
            h1 { margin-bottom: 4px; } p { color: #64748b; }
            table { border-collapse: collapse; width: 100%; margin-top: 20px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
            th { background: #f1f5f9; }
          </style></head>
          <body>
            <h1>${escapeHtml(t('carDetail.pdfTitle'))}</h1>
            <p>${escapeHtml(`${car.brand} ${car.model} · ${car.licensePlate}`)}</p>
            <table><thead><tr>
              <th>${escapeHtml(t('carDetail.date'))}</th>
              <th>${escapeHtml(t('carDetail.workshop'))}</th>
              <th>${escapeHtml(t('carDetail.service'))}</th>
              <th>${escapeHtml(t('carDetail.cost'))}</th>
              <th>${escapeHtml(t('carDetail.notes'))}</th>
            </tr></thead>
            <tbody>${rows || `<tr><td colspan="5">${escapeHtml(t('carDetail.noRepairHistory'))}</td></tr>`}</tbody></table>
          </body>
        </html>`;
      const file = await Print.printToFileAsync({ html: document });
      if (!await Sharing.isAvailableAsync()) {
        throw new Error(t('carDetail.pdfSharingUnavailable'));
      }
      await Sharing.shareAsync(file.uri, {
        mimeType: 'application/pdf',
        dialogTitle: t('carDetail.pdfTitle'),
      });
    } catch (error) {
      Alert.alert(
        t('carDetail.downloadFailed'),
        error instanceof Error ? error.message : t('carDetail.pdfCreateError'),
      );
    }
  };

  const handleAdditionalInfo = () => {
    navigation.navigate('AdditionalInfo', { car });
  };

  const handleRepairPress = (repair: RepairHistory) => {
    navigation.navigate('RepairDetail', { repair, vehicleId: car.guid });
  };

  const requestPermissions = async (): Promise<boolean> => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (cameraStatus !== 'granted' || mediaStatus !== 'granted') {
      Alert.alert(
        t('carDetail.photoPermissionsRequired'),
        t('carDetail.photoPermissionsMessage'),
        [{ text: t('common.ok') }]
      );
      return false;
    }
    return true;
  };

  const saveLocalPhoto = async (sourceUri: string): Promise<void> => {
    try {
      if (!user?.id) {
        throw new Error(t('carDetail.photoStorageIdentityError'));
      }

      const photoUri = await VehiclePhotoStorageService.savePhoto(user.id, car.guid, sourceUri);
      setCurrentPhoto(photoUri);
      setCar(prevCar => ({ ...prevCar, photo: photoUri }));
      Alert.alert(t('common.success'), t('carDetail.photoSaveSuccess'));
    } catch (error) {
      console.error('Error saving car photo on this device:', error);
      Alert.alert(
        t('common.error'),
        error instanceof Error ? error.message : t('carDetail.photoSaveError'),
      );
    }
  };

  const takePhoto = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await saveLocalPhoto(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(t('common.error'), t('carDetail.takePhotoError'));
    }
    setShowPhotoOptions(false);
  };

  const pickFromGallery = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await saveLocalPhoto(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(t('common.error'), t('carDetail.choosePhotoError'));
    }
    setShowPhotoOptions(false);
  };

  const useDefaultPhoto = async () => {
    try {
      if (user?.id) {
        await VehiclePhotoStorageService.removePhoto(user.id, car.guid);
      } else {
        throw new Error(t('carDetail.photoStorageIdentityError'));
      }
      setCurrentPhoto(undefined);
      setCar(prevCar => ({ ...prevCar, photo: undefined }));
    } catch (error) {
      Alert.alert(
        t('common.error'),
        error instanceof Error ? error.message : t('carDetail.photoRemoveError'),
      );
    } finally {
      setShowPhotoOptions(false);
    }
  };

  const removePhoto = () => {
    Alert.alert(
      t('carDetail.removePhotoTitle'),
      t('carDetail.removePhotoConfirmation'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { 
          text: t('carDetail.removePhotoAction'),
          style: 'destructive', 
          onPress: async () => {
            try {
              if (!car.photo) return;
              if (!user?.id) {
                throw new Error(t('carDetail.photoStorageIdentityError'));
              }
              await VehiclePhotoStorageService.removePhoto(user.id, car.guid);
              setCurrentPhoto(undefined);
              setCar(prevCar => ({ ...prevCar, photo: undefined }));
              Alert.alert(t('common.success'), t('carDetail.photoRemoveSuccess'));
            } catch (error) {
              console.error('Error removing car photo:', error);
              Alert.alert(
                t('common.error'),
                error instanceof Error ? error.message : t('carDetail.photoRemoveError'),
              );
            }
          }
        },
      ]
    );
  };

  const formatDate = (dateString: string | Date | undefined) => {
    if (!dateString) return t('carDetail.noServiceRecorded');
    return new Date(dateString).toLocaleDateString(locale);
  };

  const activeRepair = car.activeRepair;
  const activeRepairAppointment = appointments.find(
    appointment => appointment.workshopId === activeRepair?.workshopId,
  );

  return (
    <SafeAreaView style={[styles.container, darkMode && styles.darkContainer]}>
      <HeaderBar
        title={t('carDetail.title')}
        backLabel={t('common.back')}
        onBackPress={handleBackPress}
        showBackButton={true}
        showMenuButton={true}
        onMenuPress={toggleMenu}
        darkMode={darkMode}
      />
      
      <ScrollView
        style={[styles.scrollView, darkMode && styles.darkContainer]}
        showsVerticalScrollIndicator={false}
      >
                 {/* Car Photo Section */}
         <View style={[styles.photoSection, darkMode && styles.darkPhotoSection]}>
           {currentPhoto ? (
             <Image source={{ uri: currentPhoto }} style={styles.carImage} />
           ) : (
             <View style={[styles.placeholderImage, darkMode && styles.darkPlaceholderImage]}>
               <Text style={styles.placeholderText}>🚗</Text>
             </View>
           )}
         </View>

        {/* Car Information Section */}
        <View style={[styles.infoSection, darkMode && styles.darkSection]}>
          <Text style={[styles.sectionTitle, darkMode && styles.darkPrimaryText]}>
            {t('carDetail.vehicleDetails')}
          </Text>
          
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, darkMode && styles.darkSecondaryText]}>{t('addCar.brand')}</Text>
              <Text style={[styles.infoValue, darkMode && styles.darkPrimaryText]}>{car.brand}</Text>
            </View>
            
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, darkMode && styles.darkSecondaryText]}>{t('addCar.model')}</Text>
              <Text style={[styles.infoValue, darkMode && styles.darkPrimaryText]}>{car.model}</Text>
            </View>
            
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, darkMode && styles.darkSecondaryText]}>{t('carDetail.year')}</Text>
              <Text style={[styles.infoValue, darkMode && styles.darkPrimaryText]}>{car.year}</Text>
            </View>
            
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, darkMode && styles.darkSecondaryText]}>{t('carDetail.mileage')}</Text>
              <Text style={[styles.infoValue, darkMode && styles.darkPrimaryText]}>
                {new Intl.NumberFormat(locale).format(car.mileage)} {t('carDetail.kilometers')}
              </Text>
            </View>
            
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, darkMode && styles.darkSecondaryText]}>
                {t('addCar.licensePlate')}
              </Text>
              <Text style={[styles.infoValue, darkMode && styles.darkPrimaryText]}>{car.licensePlate}</Text>
            </View>
            
            {car.alias && (
              <View style={styles.infoItem}>
                <Text style={[styles.infoLabel, darkMode && styles.darkSecondaryText]}>
                  {t('editInfo.alias')}
                </Text>
                <Text style={[styles.infoValue, darkMode && styles.darkPrimaryText]}>{car.alias}</Text>
              </View>
            )}
            
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, darkMode && styles.darkSecondaryText]}>
                {t('carDetail.lastService')}
              </Text>
              <Text style={[styles.infoValue, darkMode && styles.darkPrimaryText]}>
                {formatDate(car.lastupdate)}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.infoSection, darkMode && styles.darkSection]}>
          <Text style={[styles.sectionTitle, darkMode && styles.darkPrimaryText]}>
            {t('carDetail.repairStatus')}
          </Text>
          {appointments.length === 0 && !car.activeRepair ? (
            <Text style={[styles.infoValue, darkMode && styles.darkPrimaryText]}>
              {t('carDetail.noAppointments')}
            </Text>
          ) : (
            <>
              {appointments.map(appointment => {
                const status = appointment.workshopId === activeRepair?.workshopId
                  ? activeRepair.status
                  : appointment.status;
                const appointmentWithCurrentStatus = { ...appointment, status };
                return (
                  <TouchableOpacity
                    key={appointment.id}
                    style={[styles.repairItem, darkMode && styles.darkRepairItem]}
                    onPress={() => navigation.navigate('AppointmentDetail', {
                      appointment: appointmentWithCurrentStatus,
                      vehicleId: car.guid,
                    })}
                    accessibilityRole="button"
                    accessibilityLabel={`${appointment.workshopName}, ${t(
                      `carDetail.appointmentStatuses.${status}`,
                      { defaultValue: status },
                    )}`}
                    activeOpacity={0.7}
                  >
                    <View style={styles.appointmentHeader}>
                      <Text style={[styles.workshopName, darkMode && styles.darkPrimaryText]}>
                        {appointment.workshopName}
                      </Text>
                      <Text style={[styles.appointmentChevron, darkMode && styles.darkSecondaryText]}>›</Text>
                    </View>
                    <Text style={[styles.repairSummary, darkMode && styles.darkSecondaryText]}>
                      {t(`findWorkshop.serviceTypes.${appointment.serviceType}`, {
                        defaultValue: appointment.serviceType,
                      })}
                      {' · '}
                      {t(`carDetail.appointmentStatuses.${status}`, { defaultValue: status })}
                    </Text>
                    <Text style={[styles.repairDate, darkMode && styles.darkSecondaryText]}>
                      {formatDate(appointment.appointmentDate)} {t('carDetail.at')} {appointment.timeSlot}
                    </Text>
                    {appointment.estimatedCompletionDate ? (
                      <Text style={[styles.repairDate, darkMode && styles.darkSecondaryText]}>
                        {t('carDetail.estimatedCompletion')}: {formatDate(appointment.estimatedCompletionDate)}
                      </Text>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
              {activeRepair && !activeRepairAppointment ? (
                <TouchableOpacity
                  style={[styles.repairItem, darkMode && styles.darkRepairItem]}
                  onPress={() => navigation.navigate('AppointmentDetail', { activeRepair })}
                  accessibilityRole="button"
                  accessibilityLabel={`${activeRepair.workshopName}, ${t(
                    `carDetail.appointmentStatuses.${activeRepair.status}`,
                    { defaultValue: activeRepair.status },
                  )}`}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.workshopName, darkMode && styles.darkPrimaryText]}>
                    {activeRepair.workshopName}
                  </Text>
                  <Text style={[styles.repairSummary, darkMode && styles.darkSecondaryText]}>
                    {t('appointmentDetail.status')}: {t(
                      `carDetail.appointmentStatuses.${activeRepair.status}`,
                      { defaultValue: activeRepair.status },
                    )}
                  </Text>
                  <Text style={[styles.repairDate, darkMode && styles.darkSecondaryText]}>
                    {t('repairDetail.address')}: {activeRepair.workshopAddress}
                  </Text>
                  <Text style={[styles.repairDate, darkMode && styles.darkSecondaryText]}>
                    {t('repairDetail.phone')}: {activeRepair.workshopPhone}
                  </Text>
                  {activeRepair.estimatedCompletionDate ? (
                    <Text style={[styles.repairDate, darkMode && styles.darkSecondaryText]}>
                      {t('carDetail.estimatedCompletion')}: {formatDate(activeRepair.estimatedCompletionDate)}
                    </Text>
                  ) : null}
                </TouchableOpacity>
              ) : null}
            </>
          )}
        </View>

        {/* Repair History Section */}
        <View style={[styles.historySection, darkMode && styles.darkSection]}>
          <TouchableOpacity 
            style={styles.historyHeader} 
            onPress={toggleHistory}
            activeOpacity={0.7}
          >
            <Text style={[styles.sectionTitle, darkMode && styles.darkPrimaryText]}>
              {t('carDetail.repairHistory')}
            </Text>
            <Text style={[styles.expandIcon, darkMode && styles.darkSecondaryText]}>
              {isHistoryExpanded ? '▼' : '▶'}
            </Text>
          </TouchableOpacity>
          
          {isHistoryExpanded && (
             <View style={[styles.historyContent, darkMode && styles.darkHistoryContent]}>
               {repairHistory.length === 0 ? (
                 <Text style={[styles.repairSummary, darkMode && styles.darkSecondaryText]}>
                   {t('carDetail.noRepairHistory')}
                 </Text>
               ) : repairHistory.map((repair) => (
                 <TouchableOpacity
                   key={repair.id}
                   style={[styles.repairItem, darkMode && styles.darkRepairItem]}
                   onPress={() => handleRepairPress(repair)}
                   activeOpacity={0.7}
                 >
                   <View style={styles.repairHeader}>
                     <Text style={[styles.workshopName, darkMode && styles.darkPrimaryText]}>
                       {repair.summary}
                     </Text>
                     <Text style={[styles.repairDate, darkMode && styles.darkSecondaryText]}>
                       {formatDate(repair.date)}
                     </Text>
                   </View>
                   <Text style={[styles.repairSummary, darkMode && styles.darkSecondaryText]}>
                     {repair.mileage === null || repair.mileage === undefined
                       ? t('carDetail.mileageNotRecorded')
                       : `${t('carDetail.mileage')}: ${new Intl.NumberFormat(locale).format(repair.mileage)} ${t('carDetail.kilometers')}`}
                   </Text>
                 </TouchableOpacity>
               ))}
             </View>
           )}
        </View>
      </ScrollView>

      <CarMenu
        isVisible={isMenuVisible}
        onClose={handleMenuClose}
        darkMode={darkMode}
        menuItems={[
          {
            id: 'transfer',
            label: t('carDetail.transfer'),
            icon: '🔄',
            onPress: handleTransfer,
          },
          ...(car.pendingTransferId ? [{
            id: 'cancel-transfer',
            label: t('carDetail.cancelTransfer'),
            icon: '✖️',
            onPress: handleCancelTransfer,
          }] : []),
          {
            id: 'reminders',
            label: t('carDetail.reminders'),
            icon: '⏰',
            onPress: handleReminders,
          },
          {
            id: 'edit',
            label: t('carDetail.editInformation'),
            icon: '✏️',
            onPress: handleEditInfo,
          },
          {
            id: 'photo',
            label: t('carDetail.changePhoto'),
            icon: '📷',
            onPress: handleChangePhoto,
          },
          {
            id: 'download',
            label: t('carDetail.downloadHistory'),
            icon: '📥',
            onPress: handleDownloadHistory,
          },
          {
            id: 'info',
            label: t('carDetail.additionalInformation'),
            icon: 'ℹ️',
            onPress: handleAdditionalInfo,
          },
                 ]}
       />

       {/* Photo Options Modal */}
       <Modal
         visible={showPhotoOptions}
         transparent={true}
         animationType="slide"
         onRequestClose={() => setShowPhotoOptions(false)}
       >
         <TouchableOpacity
           style={styles.modalOverlay}
           activeOpacity={1}
           onPress={() => setShowPhotoOptions(false)}
         >
           <View style={[styles.modalContent, darkMode && styles.darkModalContent]}>
             <Text style={[styles.modalTitle, darkMode && styles.darkPrimaryText]}>
               {t('addCar.selectPhotoSource')}
             </Text>
             
             <TouchableOpacity
               style={[styles.optionButton, darkMode && styles.darkOptionButton]}
               onPress={takePhoto}
             >
               <Text style={styles.optionIcon}>📷</Text>
               <Text style={[styles.optionLabel, darkMode && styles.darkPrimaryText]}>
                 {t('addCar.takePhoto')}
               </Text>
             </TouchableOpacity>
             
             <TouchableOpacity
               style={[styles.optionButton, darkMode && styles.darkOptionButton]}
               onPress={pickFromGallery}
             >
               <Text style={styles.optionIcon}>🖼️</Text>
               <Text style={[styles.optionLabel, darkMode && styles.darkPrimaryText]}>
                 {t('addCar.chooseFromGallery')}
               </Text>
             </TouchableOpacity>
             
             <TouchableOpacity
               style={[styles.optionButton, darkMode && styles.darkOptionButton]}
               onPress={useDefaultPhoto}
             >
               <Text style={styles.optionIcon}>🚗</Text>
               <Text style={[styles.optionLabel, darkMode && styles.darkPrimaryText]}>
                 {t('addCar.usePlaceholder')}
               </Text>
             </TouchableOpacity>
             
             {currentPhoto && (
               <TouchableOpacity
                 style={[styles.optionButton, darkMode && styles.darkOptionButton]}
                 onPress={removePhoto}
               >
                 <Text style={styles.optionIcon}>🗑️</Text>
                 <Text style={[styles.optionLabel, darkMode && styles.darkPrimaryText]}>
                   {t('addCar.removePhoto')}
                 </Text>
               </TouchableOpacity>
             )}

             <TouchableOpacity
               style={styles.cancelButton}
               onPress={() => setShowPhotoOptions(false)}
             >
               <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
             </TouchableOpacity>
           </View>
         </TouchableOpacity>
       </Modal>
     </SafeAreaView>
   );
 };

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
  photoSection: {
    height: 220,
    backgroundColor: '#fff',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  darkPhotoSection: {
    backgroundColor: '#1f2937',
  },
  carImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  darkPlaceholderImage: {
    backgroundColor: '#1f2937',
  },
  placeholderText: {
    fontSize: 72,
    opacity: 0.6,
  },
  infoSection: {
    backgroundColor: '#fff',
    padding: 24,
    marginBottom: 15,
    borderRadius: 12,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  darkSection: {
    backgroundColor: '#1f2937',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  darkPrimaryText: {
    color: '#f3f4f6',
  },
  darkSecondaryText: {
    color: '#cbd5e1',
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  infoItem: {
    width: '48%',
    marginBottom: 20,
  },
  infoLabel: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
    letterSpacing: -0.2,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 16,
    color: '#1e293b',
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  historySection: {
    backgroundColor: '#fff',
    padding: 10,
    marginBottom: 20,
    borderRadius: 12,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  expandIcon: {
    fontSize: 18,
    color: '#636f78',
    fontWeight: '600',
  },
  historyContent: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f2f5',
  },
  darkHistoryContent: {
    borderTopColor: '#374151',
  },
  repairItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f2f5',
  },
  appointmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  appointmentChevron: {
    color: '#64748b',
    fontSize: 24,
    fontWeight: '500',
    marginLeft: 12,
  },
  darkRepairItem: {
    borderBottomColor: '#374151',
  },
  repairHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  workshopName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1e293b',
    letterSpacing: -0.3,
  },
  repairDate: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
     repairSummary: {
     fontSize: 15,
     color: '#475569',
     lineHeight: 22,
     letterSpacing: -0.2,
   },
   modalOverlay: {
     flex: 1,
     backgroundColor: 'rgba(0, 0, 0, 0.5)',
     justifyContent: 'flex-end',
   },
   modalContent: {
     backgroundColor: '#fff',
     borderTopLeftRadius: 20,
     borderTopRightRadius: 20,
     padding: 20,
     paddingBottom: 40,
   },
   darkModalContent: {
     backgroundColor: '#111827',
   },
   modalTitle: {
     fontSize: 18,
     fontWeight: '600',
     color: '#1a1a1a',
     textAlign: 'center',
     marginBottom: 20,
   },
   optionButton: {
     flexDirection: 'row',
     alignItems: 'center',
     paddingVertical: 16,
     paddingHorizontal: 20,
     borderBottomWidth: 1,
     borderBottomColor: '#f0f0f0',
   },
   darkOptionButton: {
     borderBottomColor: '#374151',
   },
   optionIcon: {
     fontSize: 24,
     marginRight: 16,
   },
   optionLabel: {
     fontSize: 16,
     color: '#1a1a1a',
   },
   cancelButton: {
     marginTop: 20,
     paddingVertical: 16,
     alignItems: 'center',
   },
   cancelButtonText: {
     fontSize: 16,
     color: '#ff3b30',
     fontWeight: '600',
   },
 });

export default CarDetailScreen; 
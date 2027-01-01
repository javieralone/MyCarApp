import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { RouteProp } from '@react-navigation/native';
import { MainStackNavigationProp, MainStackParamList } from '../../types/navigation';
import SelectorField from '../../components/SelectorField';
import {
  WorkshopRepair,
  WorkshopVehicleDetails,
  WorkshopVehicleDetailsInput,
  WorkshopVehicleRepairHistory,
  WorkshopVehicleStatus,
  WorkshopPartRequestSummary,
  WorkshopPartRequestCategory,
} from '../../types/workshop';
import WorkshopIntakeService from '../../services/WorkshopIntakeService';
import { getErrorMessage } from '../../utils/errorMessage';
import { formatCurrency, screenStyles, workshopColors } from '../../constants/workshopTheme';
import {
  fuelTypeOptions,
  getVehicleDetailsOptionLabel,
  oilSAEOptions,
  transmissionTypeOptions,
} from '../../constants/vehicleDetailsOptions';

interface VehicleDetailScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<MainStackParamList, 'VehicleDetail'>;
}

type VehicleTab = 'details' | 'owner' | 'repairs' | 'parts';
type VehicleDetailsDraft = {
  year: string;
  mileage: string;
  chasisNumber: string;
  engineNumber: string;
  oilType: WorkshopVehicleDetailsInput['oilType'];
  oilSAE: string;
  airPressure: string;
  fuelType: string;
  transmissionType: string;
  acRefrigerantCode: string;
};

const emptyDetailsDraft: VehicleDetailsDraft = {
  year: '',
  mileage: '',
  chasisNumber: '',
  engineNumber: '',
  oilType: null,
  oilSAE: '',
  airPressure: '',
  fuelType: '',
  transmissionType: '',
  acRefrigerantCode: '',
};

const statusLabels: Record<WorkshopVehicleStatus, string> = {
  CheckedIn: 'Checked in',
  InRepair: 'In repair',
  ReadyForPickup: 'Ready for pickup',
  PickedUp: 'Delivered',
};

const nextStatuses: Partial<Record<WorkshopVehicleStatus, WorkshopVehicleStatus>> = {
  CheckedIn: 'InRepair',
  InRepair: 'ReadyForPickup',
  ReadyForPickup: 'PickedUp',
};

const partRequestCategoryOptions: { id: WorkshopPartRequestCategory; name: string }[] = [
  { id: 'Bodywork', name: 'Bodywork' },
  { id: 'Engine', name: 'Engine' },
  { id: 'FrontEnd', name: 'Front end' },
  { id: 'Brakes', name: 'Brakes' },
  { id: 'Transmission', name: 'Transmission' },
  { id: 'Clutch', name: 'Clutch' },
  { id: 'Electrical', name: 'Electrical' },
  { id: 'FuelSystem', name: 'Fuel system' },
  { id: 'Ignition', name: 'Ignition' },
  { id: 'TimingSystem', name: 'Timing system' },
];

const isPartRequestCategory = (value: string): value is WorkshopPartRequestCategory =>
  partRequestCategoryOptions.some(option => option.id === value);

const VehicleDetailScreen: React.FC<VehicleDetailScreenProps> = ({ navigation, route }) => {
  const { vehicle } = route.params;
  const [details, setDetails] = useState<WorkshopVehicleDetails | null>(null);
  const [actualRepairs, setActualRepairs] = useState<WorkshopRepair[]>([]);
  const [repairHistory, setRepairHistory] = useState<WorkshopVehicleRepairHistory[]>([]);
  const [partRequests, setPartRequests] = useState<WorkshopPartRequestSummary[]>([]);
  const [detailsDraft, setDetailsDraft] = useState<VehicleDetailsDraft>(emptyDetailsDraft);
  const [status, setStatus] = useState(vehicle.status);
  const [activeTab, setActiveTab] = useState<VehicleTab>('details');
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [isSavingDetails, setIsSavingDetails] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [deletingRepairId, setDeletingRepairId] = useState<string | null>(null);
  const [deletingPartRequestId, setDeletingPartRequestId] = useState<string | null>(null);
  const [isPublishingPartRequest, setIsPublishingPartRequest] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [partName, setPartName] = useState('');
  const [partCategory, setPartCategory] = useState<WorkshopPartRequestCategory | ''>('');
  const [partDescription, setPartDescription] = useState('');
  const [partImageUri, setPartImageUri] = useState<string | undefined>();

  const loadVehicleData = useCallback(async (refresh = false): Promise<void> => {
    setError(null);
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    try {
      const [vehicleDetails, currentRepairs, previousRepairs, savedPartRequests] = await Promise.all([
        WorkshopIntakeService.getVehicleDetails(vehicle.id),
        WorkshopIntakeService.getRepairs(vehicle.id),
        WorkshopIntakeService.getVehicleRepairHistory(vehicle.id),
        WorkshopIntakeService.getPartRequests(vehicle.id),
      ]);
      setDetails(vehicleDetails);
      setActualRepairs(currentRepairs);
      setRepairHistory(previousRepairs);
      setPartRequests(savedPartRequests);
      setStatus(vehicleDetails.status);
      setDetailsDraft({
        year: String(vehicleDetails.year || ''),
        mileage: String(vehicleDetails.mileage ?? 0),
        chasisNumber: vehicleDetails.chasisNumber ?? '',
        engineNumber: vehicleDetails.engineNumber ?? '',
        oilType: vehicleDetails.oilType,
        oilSAE: vehicleDetails.oilSAE ?? '',
        airPressure: vehicleDetails.airPressure ?? '',
        fuelType: vehicleDetails.fuelType ?? '',
        transmissionType: vehicleDetails.transmissionType ?? '',
        acRefrigerantCode: vehicleDetails.acRefrigerantCode ?? '',
      });
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Could not load vehicle information.'));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [vehicle.id]);

  useEffect(() => {
    void loadVehicleData();
    const unsubscribe = navigation.addListener('focus', () => void loadVehicleData());
    return unsubscribe;
  }, [loadVehicleData, navigation]);

  const totalCost = actualRepairs.reduce((total, repair) => total + repair.cost, 0);
  const nextStatus = nextStatuses[status];

  const saveVehicleDetails = async (): Promise<void> => {
    const year = detailsDraft.year.trim() === '' ? 0 : Number(detailsDraft.year);
    const mileage = Number(detailsDraft.mileage);
    if (!Number.isInteger(year) || year < 0 || year > new Date().getFullYear() + 1) {
      setError(`Enter a valid vehicle year between 0 and ${new Date().getFullYear() + 1}.`);
      return;
    }
    if (!Number.isInteger(mileage) || mileage < 0) {
      setError('Enter a whole-number mileage of zero or more.');
      return;
    }

    setIsSavingDetails(true);
    setError(null);
    try {
      const input: WorkshopVehicleDetailsInput = {
        year,
        mileage,
        chasisNumber: detailsDraft.chasisNumber.trim() || null,
        engineNumber: detailsDraft.engineNumber.trim() || null,
        oilType: detailsDraft.oilType,
        oilSAE: detailsDraft.oilSAE.trim() || null,
        airPressure: detailsDraft.airPressure.trim() || null,
        fuelType: detailsDraft.fuelType.trim() || null,
        transmissionType: detailsDraft.transmissionType.trim() || null,
        acRefrigerantCode: detailsDraft.acRefrigerantCode.trim() || null,
      };
      await WorkshopIntakeService.updateVehicleDetails(vehicle.id, input);
      setIsEditingDetails(false);
      await loadVehicleData(true);
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Could not save vehicle details.'));
    } finally {
      setIsSavingDetails(false);
    }
  };

  const cancelDetailsEditing = (): void => {
    if (details) {
      setDetailsDraft({
        year: String(details.year || ''),
        mileage: String(details.mileage ?? 0),
        chasisNumber: details.chasisNumber ?? '',
        engineNumber: details.engineNumber ?? '',
        oilType: details.oilType,
        oilSAE: details.oilSAE ?? '',
        airPressure: details.airPressure ?? '',
        fuelType: details.fuelType ?? '',
        transmissionType: details.transmissionType ?? '',
        acRefrigerantCode: details.acRefrigerantCode ?? '',
      });
    }
    setError(null);
    setIsEditingDetails(false);
  };

  const moveToNextStatus = async (): Promise<void> => {
    if (!nextStatus || isUpdatingStatus) {
      return;
    }

    setIsUpdatingStatus(true);
    setError(null);
    try {
      await WorkshopIntakeService.updateVehicleStatus(vehicle.id, nextStatus);
      if (nextStatus === 'PickedUp') {
        navigation.goBack();
        return;
      }
      setStatus(nextStatus);
      void loadVehicleData(true);
    } catch (updateError) {
      setError(getErrorMessage(updateError, 'Could not update the vehicle status.'));
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const confirmNextStatus = (): void => {
    if (!nextStatus) {
      return;
    }
    Alert.alert(
      'Update vehicle status',
      `Change the status to "${statusLabels[nextStatus]}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: nextStatus === 'PickedUp' ? 'Deliver vehicle' : 'Update status', onPress: () => void moveToNextStatus() },
      ],
    );
  };

  const closeWithoutService = async (): Promise<void> => {
    setIsClosing(true);
    setError(null);
    try {
      await WorkshopIntakeService.closeVehicleWithoutService(vehicle.id);
      navigation.goBack();
    } catch (closeError) {
      setError(getErrorMessage(closeError, 'Could not return this vehicle.'));
    } finally {
      setIsClosing(false);
    }
  };

  const confirmCloseWithoutService = (): void => {
    Alert.alert(
      'Return vehicle without service?',
      'This will remove the vehicle from the workshop dashboard. Any draft repairs will not be added to its repair history.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Return vehicle', style: 'destructive', onPress: () => void closeWithoutService() },
      ],
    );
  };

  const deleteCurrentRepair = async (repair: WorkshopRepair): Promise<void> => {
    setDeletingRepairId(repair.id);
    setError(null);
    try {
      await WorkshopIntakeService.deleteRepair(vehicle.id, repair.id);
      setActualRepairs(current => current.filter(item => item.id !== repair.id));
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, 'Could not delete the current repair.'));
    } finally {
      setDeletingRepairId(null);
    }
  };

  const confirmDeleteRepair = (repair: WorkshopRepair): void => {
    Alert.alert(
      'Delete current repair?',
      `"${repair.title}" will be removed and will not be added to this vehicle's repair history.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => void deleteCurrentRepair(repair),
        },
      ],
    );
  };

  const choosePartImage = async (): Promise<void> => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert('Permission required', 'Allow photo library access to attach a part image.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        setPartImageUri(result.assets[0].uri);
      }
    } catch (pickerError) {
      Alert.alert('Could not attach image', getErrorMessage(pickerError, 'Please try again.'));
    }
  };

  const publishPartRequest = async (): Promise<void> => {
    if (!partCategory) {
      Alert.alert('Part type required', 'Select a type for the part request.');
      return;
    }
    if (!partName.trim()) {
      Alert.alert('Part name required', 'Enter the name of the part you are looking for.');
      return;
    }
    setIsPublishingPartRequest(true);
    setError(null);
    try {
      const createdRequest = await WorkshopIntakeService.createPartRequest(
        vehicle.id,
        partCategory,
        partName.trim(),
        partDescription,
        partImageUri,
      );
      setPartRequests(current => [createdRequest, ...current]);
      setPartName('');
      setPartCategory('');
      setPartDescription('');
      setPartImageUri(undefined);
    } catch (publishError) {
      setError(getErrorMessage(publishError, 'Could not publish the part request.'));
    } finally {
      setIsPublishingPartRequest(false);
    }
  };

  const confirmDeletePartRequest = (partRequest: WorkshopPartRequestSummary): void => {
    Alert.alert(
      'Delete part request?',
      `Delete your request for ${partRequest.title}?`,
      [
        { text: 'Keep request', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => void deletePartRequest(partRequest),
        },
      ],
    );
  };

  const deletePartRequest = async (partRequest: WorkshopPartRequestSummary): Promise<void> => {
    setDeletingPartRequestId(partRequest.id);
    setError(null);
    try {
      await WorkshopIntakeService.deletePartRequest(vehicle.id, partRequest.id);
      setPartRequests(current => current.filter(request => request.id !== partRequest.id));
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, 'Could not delete the part request.'));
    } finally {
      setDeletingPartRequestId(null);
    }
  };

  const vehicleName = `${vehicle.brand} ${vehicle.model}`;

  return (
    <SafeAreaView style={screenStyles.container}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={screenStyles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={() => void loadVehicleData(true)} />
          }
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
                <View style={[styles.statusDot, status === 'ReadyForPickup' && styles.readyDot]} />
                <Text style={[styles.statusText, status === 'ReadyForPickup' && styles.readyStatusText]}>
                  {statusLabels[status].toUpperCase()}
                </Text>
              </View>
              <Text style={styles.vehicleName}>{vehicleName}</Text>
              <Text style={styles.vehicleSubtitle}>
                {vehicle.year || 'Year not provided'} · Checked in {formatDate(vehicle.enteredAt)}
              </Text>
              <View style={styles.plateBadge}>
                <Text style={styles.plateText}>{vehicle.licensePlate}</Text>
              </View>
            </View>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>CURRENT REPAIRS</Text>
              <Text style={styles.summaryValue}>{actualRepairs.length}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>CURRENT COST</Text>
              <Text style={styles.summaryCost}>{formatCurrency(totalCost)}</Text>
            </View>
          </View>

          {nextStatus ? (
            <TouchableOpacity
              style={[styles.primaryAction, isUpdatingStatus && styles.disabledButton]}
              onPress={confirmNextStatus}
              disabled={isUpdatingStatus}
            >
              {isUpdatingStatus ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <MaterialCommunityIcons
                    name={nextStatus === 'PickedUp' ? 'check-circle-outline' : 'arrow-right-circle-outline'}
                    size={19}
                    color="#fff"
                  />
                  <Text style={styles.primaryActionText}>
                    {nextStatus === 'PickedUp' ? 'Deliver vehicle' : `Move to ${statusLabels[nextStatus]}`}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          ) : null}

          {status === 'CheckedIn' ? (
            <TouchableOpacity
              style={[styles.returnAction, isClosing && styles.disabledButton]}
              onPress={confirmCloseWithoutService}
              disabled={isClosing}
            >
              {isClosing ? (
                <ActivityIndicator color={workshopColors.red} />
              ) : (
                <>
                  <MaterialCommunityIcons name="keyboard-return" size={17} color={workshopColors.red} />
                  <Text style={styles.returnActionText}>Return without service</Text>
                </>
              )}
            </TouchableOpacity>
          ) : null}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabs}
          >
            <TabButton label="Details" icon="car-info" selected={activeTab === 'details'} onPress={() => setActiveTab('details')} />
            <TabButton label="Owner" icon="account-outline" selected={activeTab === 'owner'} onPress={() => setActiveTab('owner')} />
            <TabButton label="Repairs" icon="wrench-outline" selected={activeTab === 'repairs'} onPress={() => setActiveTab('repairs')} />
            <TabButton label="Parts" icon="cog-outline" selected={activeTab === 'parts'} onPress={() => setActiveTab('parts')} />
          </ScrollView>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {isLoading ? (
            <View style={styles.loading}>
              <ActivityIndicator size="small" color={workshopColors.teal} />
            </View>
          ) : activeTab === 'details' ? (
            <View style={styles.infoCard}>
              <View style={styles.detailsCardHeading}>
                <View style={styles.infoCardHeading}>
                  <MaterialCommunityIcons name="car-cog" size={20} color={workshopColors.teal} />
                  <Text style={styles.infoCardTitle}>Vehicle details</Text>
                </View>
                <TouchableOpacity
                  style={styles.editDetailsButton}
                  onPress={() => {
                    if (isEditingDetails) {
                      cancelDetailsEditing();
                    } else {
                      setIsEditingDetails(true);
                    }
                  }}
                  disabled={isSavingDetails}
                >
                  <MaterialCommunityIcons
                    name={isEditingDetails ? 'close' : 'pencil-outline'}
                    size={16}
                    color={workshopColors.teal}
                  />
                  <Text style={styles.editDetailsText}>{isEditingDetails ? 'Cancel' : 'Edit'}</Text>
                </TouchableOpacity>
              </View>
              {isEditingDetails ? (
                <View>
                  <DetailsField
                    label="Year"
                    value={detailsDraft.year}
                    onChangeText={value => setDetailsDraft(current => ({ ...current, year: value }))}
                    keyboardType="number-pad"
                  />
                  <DetailsField
                    label="Mileage (km)"
                    value={detailsDraft.mileage}
                    onChangeText={value => setDetailsDraft(current => ({ ...current, mileage: value }))}
                    keyboardType="number-pad"
                  />
                  <DetailsField
                    label="Chassis number"
                    value={detailsDraft.chasisNumber}
                    onChangeText={value => setDetailsDraft(current => ({ ...current, chasisNumber: value }))}
                  />
                  <DetailsField
                    label="Engine number"
                    value={detailsDraft.engineNumber}
                    onChangeText={value => setDetailsDraft(current => ({ ...current, engineNumber: value }))}
                  />
                  <Text style={styles.detailsInputLabel}>Oil type</Text>
                  <View style={styles.oilTypeOptions}>
                    {(['Synthetic', 'SemiSynthetic', 'Mineral'] as const).map(oilType => (
                      <TouchableOpacity
                        key={oilType}
                        style={[styles.oilTypeOption, detailsDraft.oilType === oilType && styles.selectedOilType]}
                        onPress={() => setDetailsDraft(current => ({
                          ...current,
                          oilType: current.oilType === oilType ? null : oilType,
                        }))}
                      >
                        <Text style={[
                          styles.oilTypeText,
                          detailsDraft.oilType === oilType && styles.selectedOilTypeText,
                        ]}>
                          {oilType === 'SemiSynthetic' ? 'Semi-synthetic' : oilType}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <SelectorField
                    label="Oil SAE"
                    value={detailsDraft.oilSAE}
                    onValueChange={value => setDetailsDraft(current => ({ ...current, oilSAE: value }))}
                    options={oilSAEOptions}
                    placeholder="Select oil SAE grade"
                    maxHeight={300}
                  />
                  <DetailsField
                    label="Tire pressure"
                    value={detailsDraft.airPressure}
                    onChangeText={value => setDetailsDraft(current => ({ ...current, airPressure: value }))}
                  />
                  <SelectorField
                    label="Fuel type"
                    value={detailsDraft.fuelType}
                    onValueChange={value => setDetailsDraft(current => ({ ...current, fuelType: value }))}
                    options={fuelTypeOptions}
                    placeholder="Select fuel type"
                    maxHeight={240}
                  />
                  <SelectorField
                    label="Transmission"
                    value={detailsDraft.transmissionType}
                    onValueChange={value => setDetailsDraft(current => ({ ...current, transmissionType: value }))}
                    options={transmissionTypeOptions}
                    placeholder="Select transmission type"
                    maxHeight={160}
                  />
                  <DetailsField
                    label="A/C refrigerant"
                    value={detailsDraft.acRefrigerantCode}
                    onChangeText={value => setDetailsDraft(current => ({ ...current, acRefrigerantCode: value }))}
                  />
                  <TouchableOpacity
                    style={[styles.primaryAction, isSavingDetails && styles.disabledButton]}
                    onPress={() => void saveVehicleDetails()}
                    disabled={isSavingDetails}
                  >
                    {isSavingDetails ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.primaryActionText}>Save details</Text>
                    )}
                  </TouchableOpacity>
                </View>
              ) : (
                <View>
                  <InfoRow label="Vehicle type" value={details?.vehicleType} />
                  <InfoRow label="Year" value={details?.year || 'Not provided'} />
                  <InfoRow label="Mileage" value={details?.mileage ? `${details.mileage.toLocaleString()} km` : '0 km'} />
                  <InfoRow label="Chassis number" value={details?.chasisNumber} />
                  <InfoRow label="Engine number" value={details?.engineNumber} />
                  <InfoRow label="Fuel type" value={getVehicleDetailsOptionLabel(fuelTypeOptions, details?.fuelType)} />
                  <InfoRow label="Transmission" value={getVehicleDetailsOptionLabel(transmissionTypeOptions, details?.transmissionType)} />
                  <InfoRow label="Oil type" value={details?.oilType} />
                  <InfoRow label="Oil SAE" value={getVehicleDetailsOptionLabel(oilSAEOptions, details?.oilSAE)} />
                  <InfoRow label="Tire pressure" value={details?.airPressure} />
                  <InfoRow label="A/C refrigerant" value={details?.acRefrigerantCode} last />
                </View>
              )}
            </View>
          ) : activeTab === 'owner' ? (
            <InfoCard title="Vehicle owner" icon="account-circle-outline">
              <InfoRow label="Name" value={details?.ownerName} />
              <InfoRow label="Phone" value={details?.ownerPhone} last />
            </InfoCard>
          ) : activeTab === 'repairs' ? (
            <View>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionHeading}>
                  <Text style={styles.sectionTitle}>Current repairs</Text>
                  <Text style={styles.sectionSubtitle}>Work performed by your workshop during this visit.</Text>
                </View>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => navigation.navigate('AddRepair', { vehicle })}
                >
                  <MaterialCommunityIcons name="plus" size={18} color="#fff" />
                  <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
              </View>

              {actualRepairs.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyTitle}>No current repairs</Text>
                  <Text style={styles.emptyText}>Add repairs made by your workshop. They will be added to the vehicle history when delivered.</Text>
                </View>
              ) : (
                <View style={styles.repairList}>
                  {actualRepairs.map(repair => (
                    <RepairCard
                      key={repair.id}
                      repair={repair}
                      onEdit={() => navigation.navigate('AddRepair', { vehicle, repair })}
                      onDelete={() => confirmDeleteRepair(repair)}
                      isDeleting={deletingRepairId === repair.id}
                    />
                  ))}
                </View>
              )}

              <TouchableOpacity
                style={styles.historyToggle}
                onPress={() => setIsHistoryExpanded(expanded => !expanded)}
              >
                <View style={styles.historyToggleLeft}>
                  <MaterialCommunityIcons name="clipboard-text-outline" size={19} color={workshopColors.teal} />
                  <Text style={styles.historyToggleText}>Vehicle repair history</Text>
                  <Text style={styles.countBadge}>{repairHistory.length}</Text>
                </View>
                <MaterialCommunityIcons
                  name={isHistoryExpanded ? 'chevron-up' : 'chevron-down'}
                  size={22}
                  color={workshopColors.muted}
                />
              </TouchableOpacity>

              {isHistoryExpanded ? repairHistory.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyTitle}>No previous repairs</Text>
                  <Text style={styles.emptyText}>Repairs recorded for this vehicle before its current workshop visit will appear here.</Text>
                </View>
              ) : (
                <View style={styles.repairList}>
                  {repairHistory.map(repair => (
                    <HistoryRepairCard key={repair.id} repair={repair} />
                  ))}
                </View>
              ) : null}
            </View>
          ) : (
            <View style={styles.partsCard}>
              <View style={styles.partsHeading}>
                <View style={styles.partsIcon}>
                  <MaterialCommunityIcons name="cog-outline" size={21} color={workshopColors.teal} />
                </View>
                <View style={styles.partsHeadingText}>
                  <Text style={styles.sectionTitle}>Find a part</Text>
                  <Text style={styles.sectionSubtitle}>Prepare a request for parts shops.</Text>
                </View>
              </View>
              <Text style={styles.inputLabel}>Part name</Text>
              <TextInput
                value={partName}
                onChangeText={setPartName}
                placeholder="e.g. Front brake pads"
                placeholderTextColor="#9AA5AD"
                style={screenStyles.input}
                autoCorrect={false}
              />
              <SelectorField
                label="Part type (required)"
                value={partCategory}
                onValueChange={value => setPartCategory(
                  isPartRequestCategory(value) ? value : '',
                )}
                options={partRequestCategoryOptions}
                placeholder="Select part type"
              />
              <Text style={styles.inputLabel}>Description (optional)</Text>
              <TextInput
                value={partDescription}
                onChangeText={setPartDescription}
                placeholder="Add any details that may help identify the part"
                placeholderTextColor="#9AA5AD"
                style={[screenStyles.input, styles.multiline]}
                multiline
                textAlignVertical="top"
              />
              {partImageUri ? (
                <View style={styles.partImageWrap}>
                  <Image source={{ uri: partImageUri }} style={styles.partImage} />
                  <TouchableOpacity style={styles.removePartImage} onPress={() => setPartImageUri(undefined)}>
                    <MaterialCommunityIcons name="close" size={17} color="#fff" />
                  </TouchableOpacity>
                </View>
              ) : null}
              <TouchableOpacity style={styles.attachPartButton} onPress={() => void choosePartImage()}>
                <MaterialCommunityIcons name="image-plus-outline" size={19} color={workshopColors.teal} />
                <Text style={styles.attachPartText}>{partImageUri ? 'Change part photo' : 'Add part photo'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.primaryAction, isPublishingPartRequest && styles.disabledButton]}
                onPress={() => void publishPartRequest()}
                disabled={isPublishingPartRequest}
              >
                {isPublishingPartRequest ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <MaterialCommunityIcons name="send-outline" size={18} color="#fff" />
                    <Text style={styles.primaryActionText}>Publish request</Text>
                  </>
                )}
              </TouchableOpacity>
              <View style={styles.partRequestsHeading}>
                <View>
                  <Text style={styles.sectionTitle}>My part requests</Text>
                  <Text style={styles.sectionSubtitle}>Published requests and responses from parts shops.</Text>
                </View>
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{partRequests.length}</Text>
                </View>
              </View>
              {partRequests.length === 0 ? (
                <View style={styles.partRequestsEmpty}>
                  <MaterialCommunityIcons name="package-variant" size={22} color={workshopColors.teal} />
                  <Text style={styles.partRequestsEmptyText}>Your published requests will appear here.</Text>
                </View>
              ) : (
                <View style={styles.partRequestList}>
                  {partRequests.map(partRequest => (
                    <View key={partRequest.id} style={styles.partRequestRow}>
                      <TouchableOpacity
                        accessibilityRole="button"
                        style={styles.partRequestOpen}
                        onPress={() => navigation.navigate('PartRequestDetail', {
                          vehicle,
                          partRequestId: partRequest.id,
                        })}
                      >
                        {partRequest.photoUrl ? (
                          <Image source={{ uri: partRequest.photoUrl }} style={styles.partRequestPhoto} />
                        ) : (
                          <View style={styles.partRequestPhotoPlaceholder}>
                            <MaterialCommunityIcons name="cog-outline" size={22} color={workshopColors.teal} />
                          </View>
                        )}
                        <View style={styles.partRequestCopy}>
                          <Text style={styles.partRequestTitle} numberOfLines={1}>{partRequest.title}</Text>
                          <Text style={styles.partRequestCategory}>
                            {partRequestCategoryOptions.find(option => option.id === partRequest.category)?.name
                              ?? partRequest.category}
                          </Text>
                          <Text style={styles.partRequestDescription} numberOfLines={2}>
                            {partRequest.description || 'No additional description'}
                          </Text>
                          <Text style={styles.partRequestOfferCount}>
                            View request and offers
                          </Text>
                        </View>
                        <MaterialCommunityIcons name="chevron-right" size={20} color={workshopColors.muted} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={`Delete ${partRequest.title} request`}
                        disabled={deletingPartRequestId === partRequest.id}
                        style={styles.deletePartRequestButton}
                        onPress={() => confirmDeletePartRequest(partRequest)}
                      >
                        {deletingPartRequestId === partRequest.id ? (
                          <ActivityIndicator size="small" color={workshopColors.red} />
                        ) : (
                          <MaterialCommunityIcons name="trash-can-outline" size={18} color={workshopColors.red} />
                        )}
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

interface TabButtonProps {
  label: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  selected: boolean;
  onPress: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ label, icon, selected, onPress }) => (
  <TouchableOpacity style={[styles.tab, selected && styles.selectedTab]} onPress={onPress}>
    <MaterialCommunityIcons name={icon} size={17} color={selected ? '#fff' : workshopColors.muted} />
    <Text style={[styles.tabText, selected && styles.selectedTabText]}>{label}</Text>
  </TouchableOpacity>
);

const DetailsField: React.FC<{
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?: 'default' | 'number-pad';
}> = ({ label, value, onChangeText, keyboardType = 'default' }) => (
  <View style={styles.detailsField}>
    <Text style={styles.detailsInputLabel}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
      placeholder="Not provided"
      placeholderTextColor="#9AA5AD"
      style={screenStyles.input}
      autoCapitalize="none"
      autoCorrect={false}
    />
  </View>
);

const RepairCard: React.FC<{
  repair: WorkshopRepair;
  onEdit?: () => void;
  onDelete?: () => void;
  isDeleting?: boolean;
}> = ({ repair, onEdit, onDelete, isDeleting = false }) => (
  <View style={styles.repairCard}>
    <View style={styles.repairHeader}>
      <View style={styles.repairIcon}>
        <MaterialCommunityIcons name="wrench" size={18} color={workshopColors.teal} />
      </View>
      <View style={styles.repairHeading}>
        <Text style={styles.repairTitle}>{repair.title}</Text>
        <Text style={styles.repairDate}>{formatDate(repair.repairDate)}</Text>
      </View>
      <Text style={styles.repairCost}>{formatCurrency(repair.cost)}</Text>
      {onEdit ? (
        <TouchableOpacity
          accessibilityLabel={`Edit ${repair.title}`}
          style={styles.editRepairButton}
          onPress={onEdit}
        >
          <MaterialCommunityIcons name="pencil-outline" size={17} color={workshopColors.teal} />
        </TouchableOpacity>
      ) : null}
      {onDelete ? (
        <TouchableOpacity
          accessibilityLabel={`Delete ${repair.title}`}
          style={[styles.deleteRepairButton, isDeleting && styles.disabledButton]}
          onPress={onDelete}
          disabled={isDeleting}
        >
          {isDeleting ? (
            <ActivityIndicator size="small" color={workshopColors.red} />
          ) : (
            <MaterialCommunityIcons name="trash-can-outline" size={17} color={workshopColors.red} />
          )}
        </TouchableOpacity>
      ) : null}
    </View>
    <Text style={styles.repairDescription}>{repair.description}</Text>
    <Text style={styles.repairMileage}>Mileage: {repair.mileage.toLocaleString()} km</Text>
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
);

const HistoryRepairCard: React.FC<{ repair: WorkshopVehicleRepairHistory }> = ({ repair }) => (
  <View style={styles.repairCard}>
    <View style={styles.repairHeader}>
      <View style={styles.repairIcon}>
        <MaterialCommunityIcons name="wrench" size={18} color={workshopColors.teal} />
      </View>
      <View style={styles.repairHeading}>
        <Text style={styles.repairTitle}>{repair.title}</Text>
        <Text style={styles.repairDate}>{formatDate(repair.repairDate)}</Text>
      </View>
    </View>
    <Text style={styles.repairDescription}>{repair.description}</Text>
    <Text style={styles.repairMileage}>
      Mileage: {repair.mileage === null ? 'Not recorded' : `${repair.mileage.toLocaleString()} km`}
    </Text>
  </View>
);

const InfoCard: React.FC<React.PropsWithChildren<{ title: string; icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'] }>> = ({
  title, icon, children,
}) => (
  <View style={styles.infoCard}>
    <View style={styles.infoCardHeading}>
      <MaterialCommunityIcons name={icon} size={20} color={workshopColors.teal} />
      <Text style={styles.infoCardTitle}>{title}</Text>
    </View>
    {children}
  </View>
);

const InfoRow: React.FC<{ label: string; value?: string | number | null; last?: boolean }> = ({ label, value, last = false }) => (
  <View style={[styles.infoRow, last && styles.lastInfoRow]}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value === undefined || value === null || value === '' ? 'Not provided' : String(value)}</Text>
  </View>
);

const formatDate = (value: string): string => {
  const datePart = value.slice(0, 10);
  const date = new Date(`${datePart}T12:00:00`);
  return Number.isNaN(date.getTime()) ? datePart : date.toLocaleDateString();
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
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
  readyDot: { backgroundColor: workshopColors.tealDark },
  statusText: { color: workshopColors.green, fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  readyStatusText: { color: workshopColors.tealDark },
  vehicleName: { color: workshopColors.ink, fontSize: 19, fontWeight: '800', marginTop: 9 },
  vehicleSubtitle: { color: workshopColors.muted, fontSize: 11, marginTop: 4 },
  plateBadge: { alignSelf: 'flex-start', borderWidth: 1, borderColor: workshopColors.border, borderRadius: 7, paddingHorizontal: 9, paddingVertical: 5, marginTop: 9, backgroundColor: '#F8FAF9' },
  plateText: { color: workshopColors.ink, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  summaryCard: { flexDirection: 'row', backgroundColor: workshopColors.ink, borderRadius: 18, padding: 17, marginTop: 13, marginBottom: 13 },
  summaryItem: { flex: 1 },
  summaryLabel: { color: '#B4C2CB', fontSize: 9, fontWeight: '700', letterSpacing: 0.8 },
  summaryValue: { color: '#fff', fontSize: 23, fontWeight: '800', marginTop: 6 },
  summaryCost: { color: workshopColors.lime, fontSize: 19, fontWeight: '800', marginTop: 8 },
  summaryDivider: { width: 1, backgroundColor: '#41515C', marginHorizontal: 15 },
  primaryAction: {
    minHeight: 49, borderRadius: 13, backgroundColor: workshopColors.teal, alignItems: 'center',
    justifyContent: 'center', flexDirection: 'row', gap: 8, marginBottom: 10,
  },
  primaryActionText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  disabledButton: { opacity: 0.6 },
  returnAction: { minHeight: 42, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  returnActionText: { color: workshopColors.red, fontSize: 12, fontWeight: '700' },
  tabs: { gap: 8, paddingVertical: 10, marginBottom: 8 },
  tab: {
    minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderRadius: 12, paddingHorizontal: 13, backgroundColor: workshopColors.surface,
    borderColor: workshopColors.border, borderWidth: 1,
  },
  selectedTab: { backgroundColor: workshopColors.ink, borderColor: workshopColors.ink },
  tabText: { color: workshopColors.muted, fontSize: 12, fontWeight: '700' },
  selectedTabText: { color: '#fff' },
  loading: { paddingVertical: 30, alignItems: 'center' },
  infoCard: { backgroundColor: workshopColors.surface, borderWidth: 1, borderColor: workshopColors.border, borderRadius: 18, paddingHorizontal: 16, paddingTop: 15, marginBottom: 16 },
  detailsCardHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoCardHeading: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingBottom: 12 },
  infoCardTitle: { color: workshopColors.ink, fontSize: 15, fontWeight: '800' },
  editDetailsButton: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 6, marginBottom: 12, borderRadius: 9, backgroundColor: '#E8F1EE' },
  editDetailsText: { color: workshopColors.teal, fontSize: 11, fontWeight: '800' },
  infoRow: { minHeight: 45, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 15, borderTopWidth: 1, borderTopColor: workshopColors.border },
  lastInfoRow: { marginBottom: 2 },
  infoLabel: { flex: 1, color: workshopColors.muted, fontSize: 12 },
  infoValue: { flex: 1, color: workshopColors.ink, fontSize: 12, fontWeight: '700', textAlign: 'right' },
  detailsField: { marginBottom: 12 },
  detailsInputLabel: { color: workshopColors.ink, fontSize: 12, fontWeight: '700', marginBottom: 7 },
  oilTypeOptions: { flexDirection: 'row', gap: 7, marginBottom: 12 },
  oilTypeOption: { flex: 1, minHeight: 38, paddingHorizontal: 6, borderWidth: 1, borderColor: workshopColors.border, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8FAF9' },
  selectedOilType: { backgroundColor: workshopColors.ink, borderColor: workshopColors.ink },
  oilTypeText: { color: workshopColors.muted, fontSize: 10, fontWeight: '700', textAlign: 'center' },
  selectedOilTypeText: { color: '#fff' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8 },
  sectionHeading: { flex: 1 },
  sectionTitle: { color: workshopColors.ink, fontSize: 18, fontWeight: '800' },
  sectionSubtitle: { color: workshopColors.muted, fontSize: 12, marginTop: 3, lineHeight: 17 },
  addButton: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: workshopColors.teal, borderRadius: 11, paddingHorizontal: 11, paddingVertical: 9 },
  addButtonText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  historyToggle: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: workshopColors.surface, borderWidth: 1, borderColor: workshopColors.border, borderRadius: 14, paddingHorizontal: 13, marginBottom: 11 },
  historyToggleLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  historyToggleText: { color: workshopColors.ink, fontSize: 13, fontWeight: '800' },
  countBadge: { color: workshopColors.teal, backgroundColor: '#E8F1EE', borderRadius: 10, paddingHorizontal: 7, paddingVertical: 3, fontSize: 10, fontWeight: '800', overflow: 'hidden' },
  repairList: { gap: 11, marginBottom: 16 },
  repairCard: { backgroundColor: workshopColors.surface, borderWidth: 1, borderColor: workshopColors.border, borderRadius: 18, padding: 15 },
  repairHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  repairIcon: { width: 37, height: 37, borderRadius: 12, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  repairHeading: { flex: 1 },
  repairTitle: { color: workshopColors.ink, fontSize: 13, fontWeight: '800' },
  repairDate: { color: workshopColors.muted, fontSize: 11, marginTop: 3 },
  repairCost: { color: workshopColors.tealDark, fontSize: 12, fontWeight: '800' },
  editRepairButton: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: '#E8F1EE' },
  deleteRepairButton: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: workshopColors.redSoft },
  repairDescription: { color: workshopColors.ink, fontSize: 13, lineHeight: 19, marginTop: 13 },
  repairMileage: { color: workshopColors.muted, fontSize: 11, fontWeight: '700', marginTop: 8 },
  repairNotes: { color: workshopColors.muted, fontSize: 12, lineHeight: 18, marginTop: 7 },
  invoiceContainer: { borderTopWidth: 1, borderTopColor: workshopColors.border, marginTop: 13, paddingTop: 12 },
  invoiceImage: { width: '100%', height: 170, borderRadius: 12, backgroundColor: workshopColors.canvas, resizeMode: 'cover' },
  invoiceLabel: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  invoiceText: { color: workshopColors.green, fontSize: 11, fontWeight: '700' },
  emptyState: { alignItems: 'center', padding: 24, backgroundColor: workshopColors.surface, borderWidth: 1, borderColor: workshopColors.border, borderRadius: 18 },
  emptyTitle: { color: workshopColors.ink, fontSize: 15, fontWeight: '800' },
  emptyText: { color: workshopColors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 6 },
  partsCard: { backgroundColor: workshopColors.surface, borderColor: workshopColors.border, borderWidth: 1, borderRadius: 18, padding: 16, marginBottom: 18 },
  partsHeading: { flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 17 },
  partsIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E8F1EE' },
  partsHeadingText: { flex: 1 },
  partRequestsHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 12, gap: 8 },
  countBadgeText: { color: workshopColors.teal, fontSize: 10, fontWeight: '800' },
  partRequestList: { gap: 9 },
  partRequestRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 9, backgroundColor: '#FAFCFB', borderWidth: 1, borderColor: workshopColors.border, borderRadius: 14 },
  partRequestOpen: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 0 },
  partRequestPhoto: { width: 58, height: 58, borderRadius: 11, backgroundColor: workshopColors.canvas },
  partRequestPhotoPlaceholder: { width: 58, height: 58, borderRadius: 11, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  partRequestCopy: { flex: 1, minWidth: 0 },
  partRequestTitle: { color: workshopColors.ink, fontSize: 13, fontWeight: '800' },
  partRequestCategory: { color: workshopColors.teal, fontSize: 10, fontWeight: '700', marginTop: 2 },
  partRequestDescription: { color: workshopColors.muted, fontSize: 10, lineHeight: 14, marginTop: 3 },
  partRequestOfferCount: { color: workshopColors.teal, fontSize: 10, fontWeight: '700', marginTop: 5 },
  deletePartRequestButton: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: workshopColors.redSoft },
  partRequestsEmpty: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 13, borderRadius: 12, backgroundColor: '#F5F8F7' },
  partRequestsEmptyText: { flex: 1, color: workshopColors.muted, fontSize: 11, lineHeight: 16 },
  inputLabel: { color: workshopColors.ink, fontSize: 12, fontWeight: '700', marginBottom: 8, marginTop: 13 },
  multiline: { minHeight: 94, paddingTop: 13, textAlignVertical: 'top' },
  partImageWrap: { position: 'relative', marginTop: 13 },
  partImage: { width: '100%', height: 170, borderRadius: 13, resizeMode: 'cover', backgroundColor: workshopColors.canvas },
  removePartImage: { position: 'absolute', top: 9, right: 9, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(23,43,58,0.82)', alignItems: 'center', justifyContent: 'center' },
  attachPartButton: { minHeight: 48, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F5F8F7', borderColor: workshopColors.border, borderWidth: 1, borderRadius: 12, marginTop: 13 },
  attachPartText: { color: workshopColors.teal, fontSize: 12, fontWeight: '700' },
  errorText: { color: workshopColors.red, fontSize: 13, marginBottom: 12 },
});

export default VehicleDetailScreen;

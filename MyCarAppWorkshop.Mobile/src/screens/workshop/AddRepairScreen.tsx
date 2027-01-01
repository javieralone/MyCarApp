import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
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
import WorkshopIntakeService from '../../services/WorkshopIntakeService';
import { getErrorMessage } from '../../utils/errorMessage';
import { screenStyles, workshopColors } from '../../constants/workshopTheme';

interface AddRepairScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<MainStackParamList, 'AddRepair'>;
}

const AddRepairScreen: React.FC<AddRepairScreenProps> = ({ navigation, route }) => {
  const { vehicle, repair } = route.params;
  const [title, setTitle] = useState(repair?.title ?? '');
  const [description, setDescription] = useState(repair?.description ?? '');
  const [mileage, setMileage] = useState(repair ? String(repair.mileage) : '');
  const [cost, setCost] = useState(repair ? String(repair.cost) : '');
  const [repairDate, setRepairDate] = useState(repair?.repairDate.slice(0, 10) ?? localDateString());
  const [notes, setNotes] = useState(repair?.notes ?? '');
  const [invoiceImageUri, setInvoiceImageUri] = useState<string | undefined>();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chooseInvoiceImage = async (useCamera: boolean): Promise<void> => {
    try {
      if (useCamera) {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (permission.status !== 'granted') {
          Alert.alert('Permission required', 'Allow camera access to photograph an invoice.');
          return;
        }
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (permission.status !== 'granted') {
          Alert.alert('Permission required', 'Allow photo library access to attach an invoice.');
          return;
        }
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        })
        : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        });
      if (!result.canceled && result.assets[0]) {
        setInvoiceImageUri(result.assets[0].uri);
      }
    } catch (pickerError) {
      Alert.alert('Could not attach image', getErrorMessage(pickerError, 'Please try again.'));
    }
  };

  const saveRepair = async (): Promise<void> => {
    const normalizedCost = cost.trim().includes(',')
      ? cost.trim().replace(/\./g, '').replace(',', '.')
      : cost.trim();
    const parsedCost = Number(normalizedCost);
    if (!title.trim() || !description.trim() || !repairDate.trim()) {
      setError('Enter the repair title and description.');
      return;
    }
    const parsedMileage = Number(mileage.trim());
    if (!mileage.trim() || !Number.isInteger(parsedMileage) || parsedMileage < 0) {
      setError('Enter a valid vehicle mileage of zero or more.');
      return;
    }
    if (!Number.isFinite(parsedCost) || parsedCost < 0) {
      setError('Enter a valid cost of zero or more.');
      return;
    }
    const dateParts = repairDate.split('-').map(Number);
    const parsedDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(repairDate)
      || parsedDate.getFullYear() !== dateParts[0]
      || parsedDate.getMonth() !== dateParts[1] - 1
      || parsedDate.getDate() !== dateParts[2]) {
      setError('Enter a valid date in YYYY-MM-DD format.');
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const repairInput = {
        title: title.trim(),
        description: description.trim(),
        repairDate: `${repairDate}T12:00:00`,
        cost: parsedCost,
        mileage: parsedMileage,
        notes: notes.trim() || undefined,
        invoiceImageUri,
      };
      if (repair) {
        await WorkshopIntakeService.updateRepair(vehicle.id, repair.id, repairInput);
      } else {
        await WorkshopIntakeService.addRepair(vehicle.id, repairInput);
      }
      navigation.goBack();
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Could not save the repair.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={screenStyles.container}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={screenStyles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={20} color={workshopColors.ink} />
            <Text style={styles.backText}>Back to vehicle</Text>
          </TouchableOpacity>

          <View style={styles.heading}>
            <Text style={screenStyles.pageTitle}>{repair ? 'Edit repair' : 'Add a repair'}</Text>
            <Text style={screenStyles.pageSubtitle}>
              {vehicle.brand} {vehicle.model} · {vehicle.licensePlate}
            </Text>
          </View>

          <View style={styles.form}>
            <Field label="Repair title" value={title} onChangeText={setTitle} placeholder="e.g. Oil and filter change" />
            <Field
              label="Description"
              value={description}
              onChangeText={setDescription}
              placeholder="Describe the work performed"
              multiline
            />
            <Field
              label="Mileage (km)"
              value={mileage}
              onChangeText={setMileage}
              placeholder="Enter mileage when repair was performed"
              keyboardType="number-pad"
            />
            <View style={styles.row}>
              <View style={styles.halfField}>
                <Field
                  label="Cost (ARS)"
                  value={cost}
                  onChangeText={setCost}
                  placeholder="0"
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={styles.halfField}>
                <Field
                  label="Date"
                  value={repairDate}
                  onChangeText={setRepairDate}
                  placeholder="YYYY-MM-DD"
                  keyboardType="numbers-and-punctuation"
                />
              </View>
            </View>
            <Field
              label="Notes"
              value={notes}
              onChangeText={setNotes}
              placeholder="Additional details (optional)"
              multiline
              optional
            />
          </View>

          <Text style={styles.invoiceHeading}>Invoice</Text>
          <Text style={styles.invoiceSubtitle}>Attach a photo of the invoice if available.</Text>
          {invoiceImageUri || repair?.invoiceImageUrl ? (
            <View style={styles.previewWrap}>
              <Image source={{ uri: invoiceImageUri ?? repair?.invoiceImageUrl ?? '' }} style={styles.preview} />
              {invoiceImageUri ? (
                <TouchableOpacity style={styles.removeImage} onPress={() => setInvoiceImageUri(undefined)}>
                  <MaterialCommunityIcons name="close" size={17} color="#fff" />
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}
          <View style={styles.imageButtons}>
            <TouchableOpacity style={styles.imageButton} onPress={() => void chooseInvoiceImage(true)}>
              <MaterialCommunityIcons name="camera-outline" size={20} color={workshopColors.teal} />
              <Text style={styles.imageButtonText}>Take photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.imageButton} onPress={() => void chooseInvoiceImage(false)}>
              <MaterialCommunityIcons name="image-multiple-outline" size={20} color={workshopColors.teal} />
              <Text style={styles.imageButtonText}>{repair?.invoiceImageUrl ? 'Replace image' : 'Choose image'}</Text>
            </TouchableOpacity>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <TouchableOpacity
            style={[styles.saveButton, isSaving && styles.disabledButton]}
            onPress={() => void saveRepair()}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>{repair ? 'Save changes' : 'Save repair'}</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'decimal-pad' | 'numbers-and-punctuation' | 'number-pad';
  multiline?: boolean;
  optional?: boolean;
}

const Field: React.FC<FieldProps> = ({
  label, value, onChangeText, placeholder, keyboardType = 'default', multiline = false, optional = false,
}) => (
  <View style={styles.field}>
    <View style={styles.labelRow}>
      <Text style={screenStyles.label}>{label}</Text>
      {optional ? <Text style={styles.optionalLabel}>OPTIONAL</Text> : null}
    </View>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#9AA5AD"
      style={[screenStyles.input, multiline && styles.multiline]}
      keyboardType={keyboardType}
      multiline={multiline}
      textAlignVertical={multiline ? 'top' : 'center'}
      autoCorrect={false}
    />
  </View>
);

const localDateString = (): string => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, marginBottom: 24 },
  backText: { color: workshopColors.ink, fontSize: 14, fontWeight: '700' },
  heading: { marginBottom: 22 },
  form: { backgroundColor: workshopColors.surface, borderColor: workshopColors.border, borderRadius: 20, borderWidth: 1, padding: 17 },
  field: { marginBottom: 16 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  optionalLabel: { color: workshopColors.muted, fontSize: 9, fontWeight: '800', marginBottom: 8 },
  multiline: { minHeight: 94, paddingTop: 13 },
  row: { flexDirection: 'row', gap: 12 },
  halfField: { flex: 1 },
  invoiceHeading: { color: workshopColors.ink, fontSize: 15, fontWeight: '800', marginTop: 20 },
  invoiceSubtitle: { color: workshopColors.muted, fontSize: 12, marginTop: 4, marginBottom: 12 },
  imageButtons: { flexDirection: 'row', gap: 10 },
  imageButton: {
    flex: 1, height: 62, backgroundColor: workshopColors.surface, borderWidth: 1, borderStyle: 'dashed',
    borderColor: '#B7CBC5', borderRadius: 14, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
  },
  imageButtonText: { color: workshopColors.teal, fontSize: 12, fontWeight: '700' },
  previewWrap: { position: 'relative' },
  preview: { width: '100%', height: 180, borderRadius: 14, resizeMode: 'cover', backgroundColor: workshopColors.surface },
  removeImage: { position: 'absolute', top: 9, right: 9, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(23,43,58,0.82)', alignItems: 'center', justifyContent: 'center' },
  errorText: { color: workshopColors.red, fontSize: 13, marginTop: 13 },
  saveButton: {
    minHeight: 54, borderRadius: 14, backgroundColor: workshopColors.teal, alignItems: 'center',
    justifyContent: 'center', marginTop: 22, marginBottom: 20,
  },
  disabledButton: { opacity: 0.6 },
  saveButtonText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});

export default AddRepairScreen;

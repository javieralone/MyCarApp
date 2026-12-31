import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from 'react-i18next';
import { VehicleCategory } from '../constants/vehicleOptions';
import { PhotoOption } from '../types';

interface PhotoSelectorProps {
  photo?: string;
  onPhotoChange: (photo?: string) => void;
  vehicleType?: VehicleCategory;
  darkMode?: boolean;
}

const PhotoSelector: React.FC<PhotoSelectorProps> = ({
  photo,
  onPhotoChange,
  vehicleType = 'Car',
  darkMode = false,
}) => {
  const { t } = useTranslation();
  const [showOptions, setShowOptions] = useState(false);
  const vehicleIcon = vehicleType === 'Motorcycle' ? '🏍️' : '🚗';

  const requestPermissions = async (): Promise<boolean> => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (cameraStatus !== 'granted' || mediaStatus !== 'granted') {
      Alert.alert(
        t('addCar.permissionsRequired'),
        t('addCar.photoPermissionsMessage'),
        [{ text: t('common.ok') }]
      );
      return false;
    }
    return true;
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
        onPhotoChange(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(t('common.error'), t('addCar.takePhotoError'));
    }
    setShowOptions(false);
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
        onPhotoChange(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(t('common.error'), t('addCar.choosePhotoError'));
    }
    setShowOptions(false);
  };

  const useDefaultPhoto = () => {
    onPhotoChange(undefined);
    setShowOptions(false);
  };

  const removePhoto = () => {
    Alert.alert(
      t('addCar.removePhoto'),
      t('addCar.removePhotoConfirmation'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('addCar.remove'), style: 'destructive', onPress: () => onPhotoChange(undefined) },
      ]
    );
  };

  const photoOptions: PhotoOption[] = [
    {
      id: 'camera',
      label: t('addCar.takePhoto'),
      icon: '📷',
      action: takePhoto,
    },
    {
      id: 'gallery',
      label: t('addCar.chooseFromGallery'),
      icon: '🖼️',
      action: pickFromGallery,
    },
    {
      id: 'default',
      label: t('addCar.usePlaceholder'),
      icon: vehicleIcon,
      action: useDefaultPhoto,
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.labelContainer}>
        <Text style={[styles.label, darkMode && styles.darkPrimaryText]}>
          {t('addCar.photoLabel')}
        </Text>
        <Text style={[styles.optionalText, darkMode && styles.darkSecondaryText]}>
          {t('addCar.optional')}
        </Text>
      </View>

      <View style={styles.photoContainer}>
        {photo ? (
          <View style={styles.photoWrapper}>
            <Image source={{ uri: photo }} style={[styles.photo, darkMode && styles.darkPhoto]} />
            <TouchableOpacity style={styles.removeButton} onPress={removePhoto}>
              <Text style={styles.removeButtonText}>×</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.addPhotoButton, darkMode && styles.darkAddPhotoButton]}
            onPress={() => setShowOptions(true)}
          >
            <Text style={styles.addPhotoIcon}>{vehicleIcon}</Text>
            <Text style={[styles.addPhotoText, darkMode && styles.darkSecondaryText]}>
              {t('addCar.addPhoto')}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <Modal
        visible={showOptions}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowOptions(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowOptions(false)}
        >
          <View style={[styles.modalContent, darkMode && styles.darkModalContent]}>
            <Text style={[styles.modalTitle, darkMode && styles.darkPrimaryText]}>
              {t('addCar.selectPhotoSource')}
            </Text>
            
            {photoOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[styles.optionButton, darkMode && styles.darkOptionButton]}
                onPress={option.action}
              >
                <Text style={styles.optionIcon}>{option.icon}</Text>
                <Text style={[styles.optionLabel, darkMode && styles.darkPrimaryText]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowOptions(false)}
            >
              <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  darkPrimaryText: {
    color: '#f3f4f6',
  },
  optionalText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
    fontStyle: 'italic',
  },
  darkSecondaryText: {
    color: '#9ca3af',
  },
  photoContainer: {
    alignItems: 'center',
  },
  photoWrapper: {
    position: 'relative',
  },
  photo: {
    width: 120,
    height: 90,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ddd',
  },
  darkPhoto: {
    borderColor: '#4b5563',
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ff3b30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  addPhotoButton: {
    width: 120,
    height: 90,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  darkAddPhotoButton: {
    backgroundColor: '#1f2937',
    borderColor: '#4b5563',
  },
  addPhotoIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  addPhotoText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 120,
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

export default PhotoSelector; 
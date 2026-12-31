import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Car } from '../types';

interface CarCardProps {
  car: Car;
  onDelete: (carId: string) => void;
  onPress?: () => void;
  darkMode?: boolean;
}

const CarCard: React.FC<CarCardProps> = ({ car, onDelete, onPress, darkMode = false }) => {
  const { t, i18n } = useTranslation();

  const handleDelete = () => {
    const carName = `${car.brand} ${car.model}`;
    Alert.alert(
      t('carCard.deleteTitle'),
      t('carCard.deleteConfirmation', { carName }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { 
          text: t('carCard.delete'),
          style: 'destructive',
          onPress: () => onDelete(car.guid)
        },
      ]
    );
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'available':
        return '#34C759';
      case 'repair':
        return '#FF9500';
      case 'transferring':
        return '#8b5cf6';
      case 'unavailable':
        return '#6b7280';
      default:
        return '#34C759';
    }
  };

  const getStatusText = (status: string): string => {
    switch (status) {
      case 'available':
        return t('carCard.available');
      case 'repair':
        return t('carCard.inRepair');
      case 'transferring':
        return t('carCard.transferring');
      case 'unavailable':
        return t('carCard.unavailable');
      default:
        return t('carCard.available');
    }
  };

  return (
    <TouchableOpacity 
      style={[styles.card, darkMode && styles.darkCard]}
      onPress={onPress}
      activeOpacity={0.8}
    >
             {/* Photo Section - Left Side */}
       <View style={[styles.photoSection, darkMode && styles.darkPhotoSection]}>
         {car.photo ? (
           <Image source={{ uri: car.photo }} style={styles.carImage} />
         ) : (
           <View style={[styles.placeholderImage, darkMode && styles.darkPlaceholderImage]}>
             <Text style={styles.placeholderText}>🚗</Text>
           </View>
         )}
       </View>

      {/* Content Section - Right Side */}
      <View style={styles.contentSection}>
        <View style={styles.header}>
          <Text style={[styles.title, darkMode && styles.darkPrimaryText]} numberOfLines={1}>
            {car.alias || `${car.brand} ${car.model}`}
          </Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(car.status || 'available') }
          ]}>
            <Text style={styles.statusText}>
              {getStatusText(car.status || 'available')}
            </Text>
          </View>
        </View>

        {car.alias && (
          <Text style={[styles.brandModel, darkMode && styles.darkSecondaryText]} numberOfLines={1}>
            {car.brand} {car.model}
          </Text>
        )}

        <View style={styles.details}>
          <Text style={styles.licensePlate}>{car.licensePlate}</Text>
        </View>

                 {car.nextAppointment && (
           <View style={styles.appointmentSection}>
             <Text style={[styles.appointmentLabel, darkMode && styles.darkSecondaryText]}>
               {t('carCard.nextAppointment')}
             </Text>
             <Text style={styles.appointmentDate}>
               {new Date(car.nextAppointment).toLocaleDateString(i18n.resolvedLanguage)}
             </Text>
           </View>
         )}
         
         {/* Delete Button - Bottom Left */}
         <TouchableOpacity 
           style={styles.deleteButton} 
           onPress={handleDelete}
         >
           <Text style={styles.deleteIcon}>×</Text>
         </TouchableOpacity>
       </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
    flexDirection: 'row',
    height: 120,
  },
  darkCard: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
    borderWidth: 1,
  },
  photoSection: {
    position: 'relative',
    width: 120,
    height: 120,
    backgroundColor: '#f8f9fa',
  },
  darkPhotoSection: {
    backgroundColor: '#273244',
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
    backgroundColor: '#f0f0f0',
  },
  darkPlaceholderImage: {
    backgroundColor: '#374151',
  },
  placeholderText: {
    fontSize: 32,
  },
  deleteButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 59, 48, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteIcon: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  contentSection: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    flex: 1,
    marginRight: 8,
  },
  darkPrimaryText: {
    color: '#f3f4f6',
  },
  brandModel: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 4,
  },
  darkSecondaryText: {
    color: '#cbd5e1',
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  licensePlate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    letterSpacing: 0.5,
  },
  appointmentSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  appointmentLabel: {
    fontSize: 11,
    color: '#666',
    marginRight: 4,
  },
  appointmentDate: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FF9500',
  },
  mileage: {
    fontSize: 12,
    color: '#666',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  year: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  lastUpdate: {
    fontSize: 10,
    color: '#999',
  },
});

export default CarCard; 
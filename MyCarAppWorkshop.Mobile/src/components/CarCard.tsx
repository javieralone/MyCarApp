import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Car } from '../types';

interface CarCardProps {
  car: Car;
  onDelete: (carId: string) => void;
  onPress?: () => void;
}

const CarCard: React.FC<CarCardProps> = ({ car, onDelete, onPress }) => {
  const handleDelete = () => {
    Alert.alert(
      'Delete Car',
      `Are you sure you want to delete ${car.brand} ${car.model}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => onDelete(car.guid)
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return '#34C759';
      case 'repair':
        return '#FF9500';
      default:
        return '#34C759';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'available':
        return 'Available';
      case 'repair':
        return 'In Repair';
      default:
        return 'Available';
    }
  };

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={onPress}
      activeOpacity={0.8}
    >
             {/* Photo Section - Left Side */}
       <View style={styles.photoSection}>
         {car.photo ? (
           <Image source={{ uri: car.photo }} style={styles.carImage} />
         ) : (
           <View style={styles.placeholderImage}>
             <Text style={styles.placeholderText}>🚗</Text>
           </View>
         )}
       </View>

      {/* Content Section - Right Side */}
      <View style={styles.contentSection}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>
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
          <Text style={styles.brandModel} numberOfLines={1}>
            {car.brand} {car.model}
          </Text>
        )}

        <View style={styles.details}>
          <Text style={styles.licensePlate}>{car.licensePlate}</Text>
        </View>

                 {car.nextAppointment && (
           <View style={styles.appointmentSection}>
             <Text style={styles.appointmentLabel}>Next appointment:</Text>
             <Text style={styles.appointmentDate}>
               {new Date(car.nextAppointment).toLocaleDateString()}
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
  photoSection: {
    position: 'relative',
    width: 120,
    height: 120,
    backgroundColor: '#f8f9fa',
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
  brandModel: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 4,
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
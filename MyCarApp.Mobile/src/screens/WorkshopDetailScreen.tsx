import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Modal,
  Linking,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, DateData } from 'react-native-calendars';
import { useTranslation } from 'react-i18next';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { MainStackParamList } from '../types/navigation';
import { WorkshopSearchResult, WorkshopDetail, DayAvailability, TimeSlot } from '../types';
import HeaderBar from '../components/HeaderBar';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import ActionButton from '../components/ActionButton';
import WorkshopService from '../services/WorkshopService';

const toLocalDateKey = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const getLastBookableDate = (): string => {
  const lastDate = new Date();
  lastDate.setDate(lastDate.getDate() + 27);
  return toLocalDateKey(lastDate);
};

type WorkshopDetailScreenNavigationProp = StackNavigationProp<MainStackParamList, 'WorkshopDetail'>;
type WorkshopDetailScreenRouteProp = RouteProp<MainStackParamList, 'WorkshopDetail'>;

interface WorkshopDetailScreenProps {
  navigation: WorkshopDetailScreenNavigationProp;
  route: WorkshopDetailScreenRouteProp;
}

const WorkshopDetailScreen: React.FC<WorkshopDetailScreenProps> = ({ 
  navigation, 
  route 
}) => {
  const { workshop, vehicleId, serviceType } = route.params;
  const { t } = useTranslation();
  const [workshopDetail, setWorkshopDetail] = useState<WorkshopDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [markedDates, setMarkedDates] = useState({});
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => {
    loadWorkshopDetail();
  }, []);

  useEffect(() => {
    if (workshopDetail) {
      generateMarkedDates();
    }
  }, [workshopDetail]);

  const loadWorkshopDetail = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const detail = await WorkshopService.getWorkshopDetail(workshop);
      setWorkshopDetail(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load workshop details. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const generateMarkedDates = () => {
    if (!workshopDetail) return;

    const marked: any = {};
    const today = workshopDetail.availability[0]?.date ?? toLocalDateKey(new Date());

    workshopDetail.availability.forEach((day) => {
      const isToday = day.date === today;
      const isAvailable = day.available;
      const availableSlots = day.timeSlots.filter(slot => slot.available).length;
      const totalSlots = day.timeSlots.length;
      const availabilityPercentage = availableSlots / totalSlots;
      
      let dotColor = '#ddd'; // Not available
      if (isAvailable) {
        if (availabilityPercentage >= 0.7) {
          dotColor = '#4CAF50'; // High availability (green)
        } else if (availabilityPercentage >= 0.3) {
          dotColor = '#FF9800'; // Medium availability (orange)
        } else {
          dotColor = '#f44336'; // Low availability (red)
        }
      }
      
      marked[day.date] = {
        selected: false,
        marked: isAvailable,
        dotColor: dotColor,
        textColor: isToday ? '#4CAF50' : '#1a1a1a',
        selectedColor: '#4CAF50',
        today: isToday,
        disabled: !isAvailable,
      };
    });

    setMarkedDates(marked);
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleGetDirections = () => {
    const address = encodeURIComponent(workshop.address);
    const url = `https://www.google.com/maps/search/?api=1&query=${address}`;
    
    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        return Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Could not open Google Maps');
      }
    });
  };

  const handleCallWorkshop = () => {
    const phoneNumber = workshop.phone.replace(/\s/g, '');
    const url = `tel:${phoneNumber}`;
    
    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        return Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Could not make phone call');
      }
    });
  };

  const handleDateSelection = (day: DateData) => {
    const dateString = day.dateString;
    const dayAvailability = workshopDetail?.availability.find(d => d.date === dateString);
    
    if (dayAvailability?.available) {
      setSelectedDate(dateString);
      setShowTimeModal(true);
    }
  };

  const handleTimeSelection = (time: string) => {
    setSelectedTime(time);
    setShowTimeModal(false);
    setShowConfirmationModal(true);
  };

  const handleConfirmAppointment = async () => {
    if (!selectedDate || !selectedTime || !vehicleId || !serviceType) {
      setError('Select a vehicle and service before booking an appointment.');
      return;
    }

    setIsBooking(true);
    try {
      await WorkshopService.createAppointment(
        workshop.id,
        vehicleId,
        selectedDate,
        selectedTime,
        serviceType,
      );
      setShowConfirmationModal(false);
      Alert.alert(
        t('workshopDetail.appointmentRequested'),
        t('workshopDetail.appointmentScheduled', {
          serviceType: t(`findWorkshop.serviceTypes.${serviceType}`, { defaultValue: serviceType }),
          date: selectedDate,
          time: selectedTime,
        }),
        [{ text: t('common.ok'), onPress: () => navigation.popToTop() }],
      );
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not create the appointment. Please choose another time.');
      setShowConfirmationModal(false);
    } finally {
      setIsBooking(false);
    }
  };

  const renderWorkshopHeader = () => (
    <View style={styles.headerSection}>
      <View style={styles.workshopHeader}>
        <View style={styles.workshopInfo}>
          <Text style={styles.workshopName}>{workshop.name}</Text>
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingText}>⭐ {workshop.rating}</Text>
            <Text style={styles.distanceText}>{workshop.distance} km away</Text>
          </View>
          <View style={styles.statusContainer}>
            <View style={[styles.statusIndicator, { backgroundColor: workshop.isOpen ? '#4CAF50' : '#f44336' }]} />
            <Text style={styles.statusText}>
              {workshop.isOpen ? 'Open Now' : 'Closed'}
            </Text>
            {workshop.estimatedWaitTime && (
              <Text style={styles.waitTimeText}>• {workshop.estimatedWaitTime}</Text>
            )}
          </View>
        </View>
      </View>
    </View>
  );

  const renderContactInfo = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Contact Information</Text>
      
      <View style={styles.contactItem}>
        <View style={styles.contactIcon}>
          <Text style={styles.iconText}>📍</Text>
        </View>
        <View style={styles.contactContent}>
          <Text style={styles.contactLabel}>Address</Text>
          <Text style={styles.contactValue}>{workshop.address}</Text>
        </View>
      </View>
      
      <View style={styles.contactItem}>
        <View style={styles.contactIcon}>
          <Text style={styles.iconText}>📞</Text>
        </View>
        <View style={styles.contactContent}>
          <Text style={styles.contactLabel}>Phone</Text>
          <Text style={styles.contactValue}>{workshop.phone}</Text>
        </View>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton} onPress={handleGetDirections}>
          <Text style={styles.actionButtonIcon}>🗺️</Text>
          <Text style={styles.actionButtonText}>Get Directions</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton} onPress={handleCallWorkshop}>
          <Text style={styles.actionButtonIcon}>📞</Text>
          <Text style={styles.actionButtonText}>Call Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderServices = () => {
    if (!workshopDetail) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Available Services</Text>
        
        <View style={styles.servicesGrid}>
          <View style={styles.serviceCard}>
            <View style={styles.serviceIconContainer}>
              <Text style={styles.serviceCardIcon}>🚛</Text>
              <View style={[styles.availabilityDot, { backgroundColor: workshopDetail.workshopServices.towService ? '#4CAF50' : '#f44336' }]} />
            </View>
            <Text style={styles.serviceCardTitle}>Tow Service</Text>
            <Text style={styles.serviceCardStatus}>
              {workshopDetail.workshopServices.towService ? 'Available' : 'Not Available'}
            </Text>
          </View>
          
          <View style={styles.serviceCard}>
            <View style={styles.serviceIconContainer}>
              <Text style={styles.serviceCardIcon}>💳</Text>
              <View style={[styles.availabilityDot, { backgroundColor: workshopDetail.workshopServices.mercadoPago ? '#4CAF50' : '#f44336' }]} />
            </View>
            <Text style={styles.serviceCardTitle}>Mercado Pago</Text>
            <Text style={styles.serviceCardStatus}>
              {workshopDetail.workshopServices.mercadoPago ? 'Accepted' : 'Not Accepted'}
            </Text>
          </View>
          
          <View style={styles.serviceCard}>
            <View style={styles.serviceIconContainer}>
              <Text style={styles.serviceCardIcon}>🏦</Text>
              <View style={[styles.availabilityDot, { backgroundColor: workshopDetail.workshopServices.bankCards ? '#4CAF50' : '#f44336' }]} />
            </View>
            <Text style={styles.serviceCardTitle}>Bank Cards</Text>
            <Text style={styles.serviceCardStatus}>
              {workshopDetail.workshopServices.bankCards ? 'Accepted' : 'Not Accepted'}
            </Text>
          </View>
          
          <View style={styles.serviceCard}>
            <View style={styles.serviceIconContainer}>
              <Text style={styles.serviceCardIcon}>📄</Text>
              <View style={[styles.availabilityDot, { backgroundColor: workshopDetail.workshopServices.invoiceA ? '#4CAF50' : '#f44336' }]} />
            </View>
            <Text style={styles.serviceCardTitle}>Invoice A</Text>
            <Text style={styles.serviceCardStatus}>
              {workshopDetail.workshopServices.invoiceA ? 'Available' : 'Not Available'}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderCalendar = () => {
    if (!workshopDetail) return null;
    if (!vehicleId || !serviceType) {
      return (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Book Appointment</Text>
          <Text style={styles.calendarSubtitle}>
            Select a vehicle from your garage and a service type before booking.
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.section}>
        <View style={styles.calendarHeader}>
          <Text style={styles.sectionTitle}>Book Appointment</Text>
          <Text style={styles.calendarSubtitle}>Select a date to view available times</Text>
        </View>
        
        <View style={styles.calendarContainer}>
          <Calendar
            onDayPress={handleDateSelection}
            markedDates={markedDates}
            markingType={'dot'}
            theme={{
              backgroundColor: '#ffffff',
              calendarBackground: '#ffffff',
              textSectionTitleColor: '#1a1a1a',
              selectedDayBackgroundColor: '#4CAF50',
              selectedDayTextColor: '#ffffff',
              todayTextColor: '#4CAF50',
              dayTextColor: '#1a1a1a',
              textDisabledColor: '#d9e1e8',
              dotColor: '#4CAF50',
              selectedDotColor: '#ffffff',
              arrowColor: '#4CAF50',
              monthTextColor: '#1a1a1a',
              indicatorColor: '#4CAF50',
              textDayFontWeight: '500',
              textMonthFontWeight: 'bold',
              textDayHeaderFontWeight: '600',
              textDayFontSize: 16,
              textMonthFontSize: 18,
              textDayHeaderFontSize: 14,
            }}
            minDate={workshopDetail.availability[0]?.date ?? toLocalDateKey(new Date())}
            maxDate={workshopDetail.availability[workshopDetail.availability.length - 1]?.date ?? getLastBookableDate()}
            hideExtraDays={true}
            disableMonthChange={false}
            firstDay={1}
            hideDayNames={false}
            showWeekNumbers={false}
            hideArrows={false}
            disableAllTouchEventsForDisabledDays={true}
            enableSwipeMonths={true}
          />
        </View>
        
        <View style={styles.calendarLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, styles.highAvailabilityLegend]} />
            <Text style={styles.legendText}>High Availability</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, styles.mediumAvailabilityLegend]} />
            <Text style={styles.legendText}>Medium Availability</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, styles.lowAvailabilityLegend]} />
            <Text style={styles.legendText}>Low Availability</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderTimeModal = () => {
    if (!selectedDate || !workshopDetail) return null;

    const dayAvailability = workshopDetail.availability.find(d => d.date === selectedDate);
    const availableSlots = dayAvailability?.timeSlots.filter(slot => slot.available) || [];

    return (
      <Modal
        visible={showTimeModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowTimeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Time</Text>
              <Text style={styles.modalSubtitle}>
                {new Date(`${selectedDate}T12:00:00`).toLocaleDateString('en-US', {
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Text>
            </View>
            
            <View style={styles.timeSlotsContainer}>
              {availableSlots.map((slot) => (
                <TouchableOpacity
                  key={slot.hour}
                  style={styles.timeSlot}
                  onPress={() => handleTimeSelection(slot.hour)}
                >
                  <Text style={styles.timeSlotText}>{slot.hour}</Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowTimeModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderConfirmationModal = () => {
    if (!selectedDate || !selectedTime) return null;

    return (
      <Modal
        visible={showConfirmationModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowConfirmationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.confirmationHeader}>
              <View style={styles.confirmationIconContainer}>
                <Text style={styles.confirmationIcon}>✅</Text>
              </View>
              <Text style={styles.modalTitle}>Confirm Appointment</Text>
            </View>
            
            <Text style={styles.confirmationText}>
              Your appointment has been scheduled for:
            </Text>
            
            <View style={styles.appointmentDetails}>
              <Text style={styles.appointmentDate}>
                {new Date(selectedDate).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Text>
              <Text style={styles.appointmentTime}>at {selectedTime}</Text>
            </View>
            
            <View style={styles.confirmationButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowConfirmationModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleConfirmAppointment}
                disabled={isBooking}
              >
                <Text style={styles.confirmButtonText}>{isBooking ? 'Booking...' : 'Confirm'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <HeaderBar
          title="Workshop Details"
          onBackPress={handleBackPress}
        />
        <View style={styles.loadingContainer}>
          <LoadingSpinner />
          <Text style={styles.loadingText}>Loading workshop details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <HeaderBar
        title="Workshop Details"
        onBackPress={handleBackPress}
      />

      {error && (
        <ErrorMessage 
          message={error} 
          onDismiss={() => setError(null)}
        />
      )}

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderWorkshopHeader()}
        {renderContactInfo()}
        {renderServices()}
        {renderCalendar()}
      </ScrollView>

      {renderTimeModal()}
      {renderConfirmationModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  headerSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  workshopHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  workshopInfo: {
    flex: 1,
  },
  workshopName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 16,
    color: '#FF9800',
    fontWeight: '600',
    marginRight: 12,
  },
  distanceText: {
    fontSize: 14,
    color: '#666',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  waitTimeText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 16,
  },
  contactContent: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  contactValue: {
    fontSize: 16,
    color: '#1a1a1a',
    lineHeight: 22,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonIcon: {
    fontSize: 16,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  serviceCard: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  serviceIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 8,
    position: 'relative',
  },
  serviceCardIcon: {
    fontSize: 20,
  },
  availabilityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    position: 'absolute',
    top: 0,
    right: 0,
  },
  serviceCardTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 4,
  },
  serviceCardStatus: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
  },
  calendarHeader: {
    marginBottom: 16,
  },
  calendarSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  calendarContainer: {
    marginBottom: 16,
  },
  calendarLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  legendItem: {
    alignItems: 'center',
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginBottom: 4,
  },
  legendText: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
  },
  highAvailabilityLegend: {
    backgroundColor: '#4CAF50',
  },
  mediumAvailabilityLegend: {
    backgroundColor: '#FF9800',
  },
  lowAvailabilityLegend: {
    backgroundColor: '#f44336',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    margin: 20,
    minWidth: 320,
    maxWidth: 400,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
  timeSlotsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
    justifyContent: 'center',
  },
  timeSlot: {
    backgroundColor: '#f0f8ff',
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  timeSlotText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#f8f9fa',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  confirmationHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  confirmationIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e8f5e8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  confirmationIcon: {
    fontSize: 32,
  },
  confirmationText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 24,
  },
  appointmentDetails: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  appointmentDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 4,
  },
  appointmentTime: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
    textAlign: 'center',
  },
  confirmationButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

export default WorkshopDetailScreen; 
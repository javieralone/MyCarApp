import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableWithoutFeedback,
  ScrollView,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useUserMenu } from '../hooks/useUserMenu';
import { createActionButtons } from '../constants/actionButtons';
import { MainStackNavigationProp } from '../types/navigation';
import { Car, Notification } from '../types';
import TopBar from '../components/TopBar';
import UserMenu from '../components/UserMenu';
import FloatingActionButton from '../components/FloatingActionButton';
import CarCard from '../components/CarCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import CarService from '../services/CarService';
import NotificationModal from '../components/NotificationModal';
import NotificationService from '../services/NotificationService';
import TransferService from '../services/TransferService';

interface DashboardScreenProps {
  navigation: MainStackNavigationProp;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  const { user, isLoading: authLoading, error: authError, clearError } = useAuth();
  const { 
    isMenuVisible, 
    toggleMenu, 
    closeMenu, 
    menuItems, 
    error: menuError, 
    clearError: clearMenuError,
    isLoading: menuLoading 
  } = useUserMenu();

  const [cars, setCars] = useState<Car[]>([]);
  const [isLoadingCars, setIsLoadingCars] = useState(true);
  const [carsError, setCarsError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isNotificationModalVisible, setIsNotificationModalVisible] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsError, setNotificationsError] = useState<string | null>(null);

  const handleOutsidePress = (): void => {
    if (isMenuVisible) {
      closeMenu();
    }
  };

  const handleBellPress = (): void => {
    setIsNotificationModalVisible(true);
  };

  const handlePlusPress = (): void => {
    navigation.navigate('AddCar');
  };

  const handleWrenchPress = (): void => {
    navigation.navigate('FindWorkshop');
  };



  const handleProfilePress = (): void => {
    navigation.navigate('Profile');
    closeMenu();
  };

  const handleCarPress = (car: Car) => {
    navigation.navigate('CarDetail', { car });
  };

  const handleDeleteCar = async (carId: string) => {
    try {
      await CarService.deleteCar(carId);
      setCars(prevCars => prevCars.filter(car => car.guid !== carId));
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string'
            ? error.message
            : 'Failed to delete car. Please try again.';
      Alert.alert('Error', message);
    }
  };

  const loadCars = async (isRefreshing = false) => {
    try {
      if (isRefreshing) {
        setRefreshing(true);
      } else {
        setIsLoadingCars(true);
      }
      setCarsError(null);
      const carsData = await CarService.getAllCars();
      setCars(carsData);
    } catch (error) {
      setCarsError('Failed to load cars. Please try again.');
    } finally {
      if (isRefreshing) {
        setRefreshing(false);
      } else {
        setIsLoadingCars(false);
      }
    }
  };

  const loadNotifications = async () => {
    try {
      setNotificationsError(null);
      const notificationsData = await NotificationService.getAllNotifications();
      setNotifications(notificationsData);
      
      const unreadCountData = await NotificationService.getUnreadCount();
      setUnreadCount(unreadCountData);
    } catch (error) {
      setNotificationsError(error instanceof Error ? error.message : 'Failed to load notifications');
    }
  };

  const handleNotificationPress = (notification: Notification) => {
    if (notification.type === 'transfer' && notification.transferId) {
      Alert.alert(
        'Vehicle transfer request',
        notification.message,
        [
          {
            text: 'Reject',
            style: 'destructive',
            onPress: async () => {
              try {
                await TransferService.rejectTransfer(notification.transferId!);
                await loadNotifications();
              } catch (error) {
                Alert.alert('Error', error instanceof Error ? error.message : 'Could not reject transfer');
              }
            },
          },
          {
            text: 'Accept',
            onPress: async () => {
              try {
                await TransferService.acceptTransfer(notification.transferId!);
                await Promise.all([loadNotifications(), loadCars(true)]);
                Alert.alert('Transfer accepted', 'The vehicle is now in your garage.');
              } catch (error) {
                Alert.alert('Error', error instanceof Error ? error.message : 'Could not accept transfer');
              }
            },
          },
          { text: 'Cancel', style: 'cancel' },
        ],
      );
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await NotificationService.markAsRead(notificationId);
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      setNotificationsError(error instanceof Error ? error.message : 'Failed to mark notification as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await NotificationService.markAllAsRead();
      setNotifications(prev => 
        prev.map(n => ({ ...n, isRead: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      setNotificationsError(error instanceof Error ? error.message : 'Failed to mark notifications as read');
    }
  };

  useEffect(() => {
    loadCars();
    
    loadNotifications();
  }, []);

  // Refresh cars when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadCars();
    });

    return unsubscribe;
  }, [navigation]);

  const actionButtons = createActionButtons(
    handleBellPress,
    handlePlusPress,
    handleWrenchPress,
    unreadCount,
  );

  // Create custom menu items for navigation
  const customMenuItems = [
    {
      id: 'profile',
      label: 'Profile',
      icon: '👤',
      onPress: handleProfilePress,
    },
    ...menuItems, // Include the logout item from useUserMenu
  ];

  // Show loading if auth is loading
  if (authLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <LoadingSpinner size="large" />
      </SafeAreaView>
    );
  }

  return (
    <TouchableWithoutFeedback onPress={handleOutsidePress}>
      <SafeAreaView style={styles.container}>
        {/* Error Messages */}
        {authError ? (
          <ErrorMessage 
            message={authError} 
            onDismiss={clearError}
          />
        ) : null}
        {menuError ? (
          <ErrorMessage 
            message={menuError} 
            onDismiss={clearMenuError}
          />
        ) : null}
        {carsError ? (
          <ErrorMessage 
            message={carsError} 
            onDismiss={() => setCarsError(null)}
          />
        ) : null}
        {notificationsError ? (
          <ErrorMessage
            message={notificationsError}
            onDismiss={() => setNotificationsError(null)}
          />
        ) : null}

        <TopBar userName={user?.name || 'User'} onAvatarPress={toggleMenu}>
          <UserMenu 
            isVisible={isMenuVisible} 
            menuItems={customMenuItems} 
          />
        </TopBar>

        <ScrollView 
          style={styles.scrollView} 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => loadCars(true)} />
          }
        >
          <View style={styles.content}>
            {/* Welcome Section - Only show when no cars */}
            {cars.length === 0 && !isLoadingCars ? (
              <View style={styles.welcomeSection}>
                <Text style={styles.welcomeTitle}>Welcome back!</Text>
                <Text style={styles.welcomeSubtitle}>
                  Manage your cars and track maintenance
                </Text>
              </View>
            ) : null}

            {/* Cars Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Your Cars</Text>
                {cars.length > 0 ? (
                  <Text style={styles.carCount}>{cars.length} car{cars.length !== 1 ? 's' : ''}</Text>
                ) : null}
              </View>

              {isLoadingCars ? (
                <View style={styles.loadingContainer}>
                  <LoadingSpinner />
                </View>
              ) : cars.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateIcon}>🚗</Text>
                  <Text style={styles.emptyStateTitle}>No cars yet</Text>
                  <Text style={styles.emptyStateSubtitle}>
                    Add your first car to get started
                  </Text>
                </View>
              ) : (
                <View style={styles.carsList}>
                  {cars.map((car) => (
                    <CarCard
                      key={car.guid}
                      car={car}
                      onDelete={handleDeleteCar}
                      onPress={() => handleCarPress(car)}
                    />
                  ))}
                </View>
              )}
            </View>

            {menuLoading && <LoadingSpinner />}
          </View>
        </ScrollView>

        <View style={styles.fabContainer}>
          {actionButtons.map((button) => (
            <FloatingActionButton
              key={button.id}
              icon={button.icon}
              onPress={button.onPress}
              size={button.size}
              color={button.color}
              badge={button.badge}
            />
          ))}
        </View>

        <NotificationModal
          isVisible={isNotificationModalVisible}
          onClose={() => setIsNotificationModalVisible(false)}
          notifications={notifications}
          onNotificationPress={handleNotificationPress}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllAsRead={handleMarkAllAsRead}
        />
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  welcomeSection: {
    marginBottom: 32,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  carCount: {
    fontSize: 14,
    color: '#666',
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  carsList: {
    // Cars are displayed as cards
  },
  fabContainer: {
    position: 'absolute',
    bottom: 60,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
});

export default DashboardScreen; 
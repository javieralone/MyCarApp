import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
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
import VehiclePhotoStorageService from '../services/VehiclePhotoStorageService';
import NotificationModal from '../components/NotificationModal';
import NotificationService from '../services/NotificationService';
import TransferService from '../services/TransferService';

interface DashboardScreenProps {
  navigation: MainStackNavigationProp;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  const { user, isLoading: authLoading, error: authError, clearError } = useAuth();
  const { t } = useTranslation();
  const darkMode = user?.darkMode ?? false;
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
      if (user?.id) {
        try {
          await VehiclePhotoStorageService.removePhoto(user.id, carId);
        } catch (photoError) {
          console.error('Vehicle was deleted but its local photo could not be removed:', photoError);
          const details = photoError instanceof Error ? ` ${photoError.message}` : '';
          Alert.alert(
            t('common.error'),
            `${t('dashboard.photoCleanupError')}${details}`,
          );
        }
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string'
            ? error.message
            : t('dashboard.deleteCarError');
      Alert.alert(t('common.error'), message);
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
      setCars(user?.id
        ? await VehiclePhotoStorageService.attachPhotos(user.id, carsData)
        : carsData);
    } catch {
      setCarsError(t('dashboard.loadCarsError'));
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
      setNotificationsError(
        error instanceof Error ? error.message : t('dashboard.notificationsError'),
      );
    }
  };

  const handleNotificationPress = (notification: Notification) => {
    if (notification.type === 'transfer' && notification.transferId) {
      Alert.alert(
        t('dashboard.transferRequest'),
        notification.message,
        [
          {
            text: t('dashboard.reject'),
            style: 'destructive',
            onPress: async () => {
              try {
                await TransferService.rejectTransfer(notification.transferId!);
                await loadNotifications();
              } catch (error) {
                Alert.alert(
                  t('common.error'),
                  error instanceof Error ? error.message : t('dashboard.couldNotReject'),
                );
              }
            },
          },
          {
            text: t('dashboard.accept'),
            onPress: async () => {
              try {
                await TransferService.acceptTransfer(notification.transferId!);
                await Promise.all([loadNotifications(), loadCars(true)]);
                Alert.alert(t('dashboard.transferAccepted'), t('dashboard.vehicleInGarage'));
              } catch (error) {
                Alert.alert(
                  t('common.error'),
                  error instanceof Error ? error.message : t('dashboard.couldNotAccept'),
                );
              }
            },
          },
          { text: t('common.cancel'), style: 'cancel' },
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
      setNotificationsError(
        error instanceof Error ? error.message : t('dashboard.markReadError'),
      );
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
      setNotificationsError(
        error instanceof Error ? error.message : t('dashboard.markAllReadError'),
      );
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
      label: t('dashboard.profile'),
      icon: '👤',
      onPress: handleProfilePress,
    },
    ...menuItems.map(item => ({
      ...item,
      label: item.id === 'logout' ? t('dashboard.logout') : item.label,
    })),
  ];

  // Show loading if auth is loading
  if (authLoading) {
    return (
      <SafeAreaView style={[styles.container, darkMode && styles.darkContainer]}>
        <LoadingSpinner size="large" color={darkMode ? '#f3f4f6' : undefined} />
      </SafeAreaView>
    );
  }

  return (
    <TouchableWithoutFeedback onPress={handleOutsidePress}>
      <SafeAreaView style={[styles.container, darkMode && styles.darkContainer]}>
        {/* Error Messages */}
        {authError ? (
          <ErrorMessage 
            message={authError} 
            onDismiss={clearError}
            darkMode={darkMode}
            dismissLabel={t('common.dismiss')}
          />
        ) : null}
        {menuError ? (
          <ErrorMessage 
            message={menuError} 
            onDismiss={clearMenuError}
            darkMode={darkMode}
            dismissLabel={t('common.dismiss')}
          />
        ) : null}
        {carsError ? (
          <ErrorMessage 
            message={carsError} 
            onDismiss={() => setCarsError(null)}
            darkMode={darkMode}
            dismissLabel={t('common.dismiss')}
          />
        ) : null}
        {notificationsError ? (
          <ErrorMessage
            message={notificationsError}
            onDismiss={() => setNotificationsError(null)}
            darkMode={darkMode}
            dismissLabel={t('common.dismiss')}
          />
        ) : null}

        <TopBar
          userName={user?.name || t('dashboard.user')}
          onAvatarPress={toggleMenu}
          darkMode={darkMode}
        >
          <UserMenu 
            isVisible={isMenuVisible} 
            menuItems={customMenuItems} 
            darkMode={darkMode}
          />
        </TopBar>

        <ScrollView 
          style={styles.scrollView} 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadCars(true)}
              tintColor={darkMode ? '#93c5fd' : '#007AFF'}
              colors={[darkMode ? '#93c5fd' : '#007AFF']}
              progressBackgroundColor={darkMode ? '#1f2937' : '#fff'}
            />
          }
        >
          <View style={styles.content}>
            {/* Welcome Section - Only show when no cars */}
            {cars.length === 0 && !isLoadingCars ? (
              <View style={styles.welcomeSection}>
                <Text style={[styles.welcomeTitle, darkMode && styles.darkPrimaryText]}>
                  {t('dashboard.welcomeTitle')}
                </Text>
                <Text style={[styles.welcomeSubtitle, darkMode && styles.darkSecondaryText]}>
                  {t('dashboard.welcomeSubtitle')}
                </Text>
              </View>
            ) : null}

            {/* Cars Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, darkMode && styles.darkPrimaryText]}>
                  {t('dashboard.carsTitle')}
                </Text>
                {cars.length > 0 ? (
                  <Text style={[styles.carCount, darkMode && styles.darkSecondaryText]}>
                    {t('dashboard.carCount', { count: cars.length })}
                  </Text>
                ) : null}
              </View>

              {isLoadingCars ? (
                <View style={styles.loadingContainer}>
                  <LoadingSpinner color={darkMode ? '#f3f4f6' : undefined} />
                </View>
              ) : cars.length === 0 ? (
                <View style={[styles.emptyState, darkMode && styles.darkEmptyState]}>
                  <Text style={styles.emptyStateIcon}>🚗</Text>
                  <Text style={[styles.emptyStateTitle, darkMode && styles.darkPrimaryText]}>
                    {t('dashboard.noCars')}
                  </Text>
                  <Text style={[styles.emptyStateSubtitle, darkMode && styles.darkSecondaryText]}>
                    {t('dashboard.addFirstCar')}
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
                      darkMode={darkMode}
                    />
                  ))}
                </View>
              )}
            </View>

            {menuLoading && <LoadingSpinner color={darkMode ? '#f3f4f6' : undefined} />}
          </View>
        </ScrollView>

        <View style={styles.fabContainer}>
          {actionButtons.map((button) => (
            <FloatingActionButton
              key={button.id}
              icon={button.icon}
              onPress={button.onPress}
              size={button.size}
              color={darkMode && button.size === 'small' ? '#f3f4f6' : button.color}
              badge={button.badge}
              darkMode={darkMode}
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
          darkMode={darkMode}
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
  darkContainer: {
    backgroundColor: '#111827',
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
  darkPrimaryText: {
    color: '#f3f4f6',
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  darkSecondaryText: {
    color: '#cbd5e1',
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
  darkEmptyState: {
    backgroundColor: '#1f2937',
    borderRadius: 16,
    borderColor: '#374151',
    borderWidth: 1,
    paddingHorizontal: 16,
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
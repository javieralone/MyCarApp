import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TouchableWithoutFeedback,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Notification } from '../types';

interface NotificationModalProps {
  isVisible: boolean;
  onClose: () => void;
  notifications: Notification[];
  onNotificationPress?: (notification: Notification) => void;
  onMarkAsRead?: (notificationId: string) => void;
  onMarkAllAsRead?: () => void;
  darkMode?: boolean;
}

const NotificationModal: React.FC<NotificationModalProps> = ({
  isVisible,
  onClose,
  notifications,
  onNotificationPress,
  onMarkAsRead,
  onMarkAllAsRead,
  darkMode = false,
}) => {
  const { t, i18n } = useTranslation();

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'reminder':
        return '⏰';
      case 'service':
        return '🔧';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      case 'transfer':
        return '🔄';
      default:
        return '📢';
    }
  };

  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'reminder':
        return '#f59e0b';
      case 'service':
        return '#10b981';
      case 'warning':
        return '#ef4444';
      case 'info':
        return '#3b82f6';
      default:
        return '#6b7280';
    }
  };

  const formatDate = (dateString?: string): string => {
    if (!dateString) return t('notifications.recent');
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return t('notifications.yesterday');
    } else if (diffDays === 0) {
      return t('notifications.today');
    } else if (diffDays < 7) {
      return t('notifications.daysAgo', { count: diffDays });
    } else {
      return date.toLocaleDateString(i18n.resolvedLanguage);
    }
  };

  const handleNotificationPress = (notification: Notification) => {
    if (onNotificationPress) {
      onNotificationPress(notification);
    }
    if (!notification.isRead && onMarkAsRead) {
      onMarkAsRead(notification.id);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={() => {}}>
            <View style={[styles.modalContent, darkMode && styles.darkModalContent]}>
              {/* Notification Counter Bubble */}
              {unreadCount > 0 ? (
                <View style={[styles.counterBubble, darkMode && styles.darkCounterBubble]}>
                  <Text style={styles.counterText}>{unreadCount}</Text>
                </View>
              ) : null}
              
              <View style={[styles.header, darkMode && styles.darkHeader]}>
                <Text style={[styles.title, darkMode && styles.darkPrimaryText]}>
                  {t('notifications.title')}
                </Text>
                <View style={styles.headerActions}>
                  {unreadCount > 0 && onMarkAllAsRead ? (
                    <TouchableOpacity style={styles.markAllButton} onPress={onMarkAllAsRead}>
                      <Text style={styles.markAllButtonText}>{t('notifications.markAllRead')}</Text>
                    </TouchableOpacity>
                  ) : null}
                  <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                    <Text style={[styles.closeButtonText, darkMode && styles.darkSecondaryText]}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <ScrollView style={styles.notificationsList} showsVerticalScrollIndicator={false}>
                {notifications.length === 0 ? (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyIcon}>🔔</Text>
                    <Text style={[styles.emptyTitle, darkMode && styles.darkPrimaryText]}>
                      {t('notifications.noNotifications')}
                    </Text>
                    <Text style={[styles.emptySubtitle, darkMode && styles.darkSecondaryText]}>
                      {t('notifications.caughtUp')}
                    </Text>
                  </View>
                ) : (
                  notifications.map((notification) => (
                    <TouchableOpacity
                      key={notification.id}
                      style={[
                        styles.notificationItem,
                        darkMode && styles.darkNotificationItem,
                        !notification.isRead && styles.unreadItem,
                        !notification.isRead && darkMode && styles.darkUnreadItem,
                      ]}
                      onPress={() => handleNotificationPress(notification)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.notificationHeader}>
                        <View style={[styles.notificationIcon, darkMode && styles.darkNotificationIcon]}>
                          <Text style={styles.iconText}>
                            {getNotificationIcon(notification.type)}
                          </Text>
                        </View>
                        <View style={styles.notificationContent}>
                          <Text style={[styles.notificationTitle, darkMode && styles.darkPrimaryText]}>
                            {notification.title}
                          </Text>
                          <Text style={[styles.notificationMessage, darkMode && styles.darkSecondaryText]} numberOfLines={2}>
                            {notification.message}
                          </Text>
                          {notification.carName ? (
                            <Text style={[styles.carName, darkMode && styles.darkCarName]}>
                              {notification.carName}
                            </Text>
                          ) : null}
                        </View>
                        <View style={styles.notificationMeta}>
                          <Text style={[styles.notificationDate, darkMode && styles.darkDateText]}>
                            {formatDate(notification.date)}
                          </Text>
                          {!notification.isRead ? (
                            <View style={styles.unreadDot} />
                          ) : null}
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    maxHeight: '80%',
    minHeight: '60%',
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
    position: 'relative', // Added for counter bubble positioning
  },
  darkModalContent: {
    backgroundColor: '#111827',
  },
  counterBubble: {
    position: 'absolute',
    top: 0,
    right: 200,
    backgroundColor: '#ef4444',
    borderRadius: 20,
    minWidth: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1000,
  },
  darkCounterBubble: {
    borderColor: '#111827',
  },
  counterText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  darkHeader: {
    borderBottomColor: '#374151',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  darkPrimaryText: {
    color: '#f3f4f6',
  },
  darkSecondaryText: {
    color: '#cbd5e1',
  },
  badge: {
    backgroundColor: '#ef4444',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#666',
    fontWeight: '600',
  },
  markAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
  },
  markAllButtonText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  notificationsList: {
    flex: 1,
    paddingBottom: 10,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 20,
    flex: 1,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
    opacity: 0.6,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  notificationItem: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  darkNotificationItem: {
    borderBottomColor: '#374151',
  },
  unreadItem: {
    backgroundColor: '#f8fafc',
  },
  darkUnreadItem: {
    backgroundColor: '#1f2937',
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  darkNotificationIcon: {
    backgroundColor: '#374151',
  },
  iconText: {
    fontSize: 16,
  },
  notificationContent: {
    flex: 1,
    marginRight: 12,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 4,
  },
  carName: {
    fontSize: 12,
    color: '#3b82f6',
    fontWeight: '500',
  },
  darkCarName: {
    color: '#60a5fa',
  },
  notificationMeta: {
    alignItems: 'flex-end',
  },
  notificationDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  darkDateText: {
    color: '#9ca3af',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
  },
});

export default NotificationModal; 
import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
} from 'react-native';
import { FloatingActionButtonProps } from '../types';

const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  icon,
  onPress,
  size = 'small',
  color = '#333',
  backgroundColor,
  badge,
  darkMode = false,
}) => {
  const buttonStyle = size === 'large' ? styles.fabLarge : styles.fab;
  const iconStyle = size === 'large' ? styles.fabIconLarge : styles.fabIcon;

  // Determine background color based on button type
  let bgColor = darkMode ? '#374151' : '#E0E0E0';
  if (backgroundColor) {
    bgColor = backgroundColor;
  } else if (size === 'large') {
    bgColor = '#007AFF';
  } else {
    bgColor = darkMode ? '#374151' : '#fff';
  }

  return (
    <TouchableOpacity style={[buttonStyle, { backgroundColor: bgColor }]} onPress={onPress}>
      <Text style={[iconStyle, { color }]}>{icon}</Text>
      {badge && badge > 0 ? (
        <View style={[styles.badge, darkMode && styles.darkBadge]}>
          <Text style={styles.badgeText}>
            {badge > 99 ? '99+' : badge.toString()}
          </Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabLarge: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabIcon: {
    fontSize: 24,
  },
  fabIconLarge: {
    fontSize: 60,
    textAlign: 'center',
    lineHeight: 60,
    includeFontPadding: false,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#ef4444',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: '#fff',
  },
  darkBadge: {
    borderColor: '#1f2937',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default FloatingActionButton; 
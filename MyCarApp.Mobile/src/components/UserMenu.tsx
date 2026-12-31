import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { UserMenuProps } from '../types';

const UserMenu: React.FC<UserMenuProps> = ({ isVisible, menuItems, darkMode = false }) => {
  if (!isVisible) return null;

  return (
    <View style={[styles.userMenu, darkMode && styles.darkUserMenu]}>
      {menuItems.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={[styles.menuItem, darkMode && styles.darkMenuItem]}
          onPress={item.onPress}
        >
          <Text style={[styles.menuItemText, darkMode && styles.darkMenuItemText]}>
            {item.icon} {item.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  userMenu: {
    position: 'absolute',
    top: 75,
    right: 5,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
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
  darkUserMenu: {
    backgroundColor: '#111827',
    borderColor: '#374151',
    borderWidth: 1,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 4,
  },
  darkMenuItem: {
    backgroundColor: '#111827',
  },
  menuItemText: {
    fontSize: 18,
    color: '#333',
    fontWeight: '500',
  },
  darkMenuItemText: {
    color: '#f3f4f6',
  },
});

export default UserMenu; 
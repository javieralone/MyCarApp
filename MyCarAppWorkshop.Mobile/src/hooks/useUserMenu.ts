import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useErrorHandler } from './useErrorHandler';
import { MenuItem } from '../types';

export const useUserMenu = () => {
  const { logout, isLoading } = useAuth();
  const { error, handleError, clearError } = useErrorHandler();
  const [isMenuVisible, setIsMenuVisible] = useState<boolean>(false);

  const toggleMenu = useCallback((): void => {
    setIsMenuVisible(!isMenuVisible);
  }, [isMenuVisible]);

  const closeMenu = useCallback((): void => {
    setIsMenuVisible(false);
  }, []);

  const handleLogout = useCallback(async (): Promise<void> => {
    try {
      await logout();
      closeMenu();
    } catch (err) {
      handleError(err);
    }
  }, [logout, closeMenu, handleError]);

  const menuItems: MenuItem[] = [
    {
      id: 'logout',
      label: 'Logout',
      icon: '🚪',
      onPress: handleLogout,
    },
  ];

  return {
    isMenuVisible,
    toggleMenu,
    closeMenu,
    menuItems,
    error,
    clearError,
    isLoading,
  };
}; 
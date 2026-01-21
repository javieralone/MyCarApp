import { ActionButton } from '../types';

export const createActionButtons = (
  onBellPress: () => void,
  onPlusPress: () => void,
  onWrenchPress: () => void,
  bellBadge?: number,
): ActionButton[] => [
  {
    id: 'bell',
    icon: '🔔',
    size: 'small',
    color: '#333',
    onPress: onBellPress,
    badge: bellBadge,
  },
  {
    id: 'plus',
    icon: '+',
    size: 'large',
    color: '#fff',
    onPress: onPlusPress,
  },
  {
    id: 'wrench',
    icon: '🔧',
    size: 'small',
    color: '#333',
    onPress: onWrenchPress,
  },
]; 
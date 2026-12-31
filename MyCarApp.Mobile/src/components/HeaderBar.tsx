import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { TopBarStyles } from '../constants/styles';

interface HeaderBarProps {
  title: string;
  onBackPress?: () => void;
  showBackButton?: boolean;
  backLabel?: string;
  rightComponent?: React.ReactNode;
  onMenuPress?: () => void;
  showMenuButton?: boolean;
}

const HeaderBar: React.FC<HeaderBarProps> = ({ 
  title, 
  onBackPress, 
  showBackButton = true,
  backLabel = 'Back',
  rightComponent,
  onMenuPress,
  showMenuButton = false
}) => {
  return (
    <View style={TopBarStyles.container}>
      <View style={TopBarStyles.leftSection}>
        {showBackButton && onBackPress && (
          <TouchableOpacity onPress={onBackPress}>
            <Text style={TopBarStyles.backButton}>← {backLabel}</Text>
          </TouchableOpacity>
        )}
      </View>
      
      <View style={TopBarStyles.centerSection}>
        <Text style={TopBarStyles.title}>{title}</Text>
      </View>
      
      <View style={TopBarStyles.rightSection}>
        {showMenuButton && onMenuPress && (
          <TouchableOpacity onPress={onMenuPress} style={TopBarStyles.menuButton}>
            <Text style={TopBarStyles.menuIcon}>⋮</Text>
          </TouchableOpacity>
        )}
        {rightComponent}
      </View>
    </View>
  );
};

export default HeaderBar; 
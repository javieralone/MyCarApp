import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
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
  darkMode?: boolean;
}

const HeaderBar: React.FC<HeaderBarProps> = ({ 
  title, 
  onBackPress, 
  showBackButton = true,
  backLabel = 'Back',
  rightComponent,
  onMenuPress,
  showMenuButton = false,
  darkMode = false,
}) => {
  return (
    <View style={[TopBarStyles.container, darkMode && styles.darkContainer]}>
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

const styles = StyleSheet.create({
  darkContainer: {
    backgroundColor: '#1f2937',
    borderBottomColor: '#111827',
  },
});

export default HeaderBar; 
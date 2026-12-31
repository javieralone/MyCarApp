import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { TopBarProps } from '../types';
import { TopBarStyles } from '../constants/styles';

const TopBar: React.FC<TopBarProps> = ({ 
  userName, 
  onAvatarPress, 
  children,
  darkMode = false,
  showBackButton = false,
  onBackPress,
  title
}) => {
  return (
    <View style={[TopBarStyles.container, darkMode && styles.darkContainer]}>
      <View style={TopBarStyles.leftSection}>
        {showBackButton && onBackPress && (
          <TouchableOpacity onPress={onBackPress}>
            <Text style={TopBarStyles.backButton}>← Back</Text>
          </TouchableOpacity>
        )}
      </View>
      
      <View style={TopBarStyles.centerSection}>
        {title && <Text style={TopBarStyles.title}>{title}</Text>}
      </View>
      
      <View style={TopBarStyles.userInfo}>
        <Text style={TopBarStyles.userName}>{userName}</Text>
        <TouchableOpacity style={TopBarStyles.avatar} onPress={onAvatarPress}>
          <Text style={TopBarStyles.avatarText}>
            {userName.charAt(0).toUpperCase()}
          </Text>
        </TouchableOpacity>
      </View>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  darkContainer: {
    backgroundColor: '#1f2937',
    borderBottomColor: '#111827',
  },
});

export default TopBar; 
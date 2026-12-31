import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { TopBarProps } from '../types';
import { TopBarStyles } from '../constants/styles';

const TopBar: React.FC<TopBarProps> = ({ 
  userName, 
  onAvatarPress, 
  children,
  showBackButton = false,
  onBackPress,
  title
}) => {
  return (
    <View style={TopBarStyles.container}>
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

export default TopBar; 
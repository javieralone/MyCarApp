import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ShopTabParamList } from '../types/navigation';
import { colors } from '../constants/theme';
import PublicationsScreen from '../screens/PublicationsScreen';
import OffersScreen from '../screens/OffersScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tabs = createBottomTabNavigator<ShopTabParamList>();
const icons: Record<keyof ShopTabParamList, React.ComponentProps<typeof MaterialCommunityIcons>['name']> = {
  Publications: 'clipboard-text-search-outline',
  Offers: 'tag-multiple-outline',
  Settings: 'cog-outline',
};

const MainTabNavigator: React.FC = () => (
  <Tabs.Navigator screenOptions={({ route }) => ({
    headerShown: false,
    tabBarActiveTintColor: colors.teal,
    tabBarInactiveTintColor: colors.muted,
    tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginBottom: 2 },
    tabBarStyle: {
      height: 64,
      paddingTop: 7,
      paddingBottom: 7,
      backgroundColor: colors.surface,
      borderTopColor: colors.border,
    },
    tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name={icons[route.name]} color={color} size={size} />,
  })}>
    <Tabs.Screen name="Publications" component={PublicationsScreen} options={{ tabBarLabel: 'Publications' }} />
    <Tabs.Screen name="Offers" component={OffersScreen} options={{ tabBarLabel: 'My offers' }} />
    <Tabs.Screen name="Settings" component={SettingsScreen} options={{ tabBarLabel: 'Settings' }} />
  </Tabs.Navigator>
);

export default MainTabNavigator;

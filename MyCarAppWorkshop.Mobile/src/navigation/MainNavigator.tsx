import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import MainTabNavigator from './MainTabNavigator';
import WorkshopProfileScreen from '../screens/workshop/WorkshopProfileScreen';
import PlateScanScreen from '../screens/workshop/PlateScanScreen';
import VehicleDetailScreen from '../screens/workshop/VehicleDetailScreen';
import AddRepairScreen from '../screens/workshop/AddRepairScreen';
import PartRequestDetailScreen from '../screens/workshop/PartRequestDetailScreen';
import PartsShopDetailScreen from '../screens/workshop/PartsShopDetailScreen';
import { MainStackParamList } from '../types/navigation';

const Stack = createStackNavigator<MainStackParamList>();

const MainNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Tabs" component={MainTabNavigator} />
      <Stack.Screen name="WorkshopProfile" component={WorkshopProfileScreen} />
      <Stack.Screen name="PlateScan" component={PlateScanScreen} />
      <Stack.Screen name="VehicleDetail" component={VehicleDetailScreen} />
      <Stack.Screen name="PartRequestDetail" component={PartRequestDetailScreen} />
      <Stack.Screen name="PartsShopDetail" component={PartsShopDetailScreen} />
      <Stack.Screen name="AddRepair" component={AddRepairScreen} />
    </Stack.Navigator>
  );
};

export default MainNavigator; 
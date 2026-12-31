import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import DashboardScreen from '../screens/DashboardScreen';
import WorkshopProfileScreen from '../screens/workshop/WorkshopProfileScreen';
import PlateScanScreen from '../screens/workshop/PlateScanScreen';
import VehicleDetailScreen from '../screens/workshop/VehicleDetailScreen';
import AddRepairScreen from '../screens/workshop/AddRepairScreen';
import { MainStackParamList } from '../types/navigation';

const Stack = createStackNavigator<MainStackParamList>();

const MainNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen name="WorkshopProfile" component={WorkshopProfileScreen} />
      <Stack.Screen name="PlateScan" component={PlateScanScreen} />
      <Stack.Screen name="VehicleDetail" component={VehicleDetailScreen} />
      <Stack.Screen name="AddRepair" component={AddRepairScreen} />
    </Stack.Navigator>
  );
};

export default MainNavigator; 
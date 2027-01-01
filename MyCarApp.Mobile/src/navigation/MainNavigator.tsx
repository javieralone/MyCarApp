import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import DashboardScreen from '../screens/DashboardScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AddCarScreen from '../screens/AddCarScreen';
import CarDetailScreen from '../screens/CarDetailScreen';
import TransferScreen from '../screens/TransferScreen';
import RemindersScreen from '../screens/RemindersScreen';
import EditInfoScreen from '../screens/EditInfoScreen';
import AdditionalInfoScreen from '../screens/AdditionalInfoScreen';
import RepairDetailScreen from '../screens/RepairDetailScreen';
import AppointmentDetailScreen from '../screens/AppointmentDetailScreen';
import FindWorkshopScreen from '../screens/FindWorkshopScreen';
import WorkshopResultsScreen from '../screens/WorkshopResultsScreen';
import WorkshopDetailScreen from '../screens/WorkshopDetailScreen';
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
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="AddCar" component={AddCarScreen} />
      <Stack.Screen name="CarDetail" component={CarDetailScreen} />
      <Stack.Screen name="Transfer" component={TransferScreen} />
      <Stack.Screen name="Reminders" component={RemindersScreen} />
      <Stack.Screen name="EditInfo" component={EditInfoScreen} />
      <Stack.Screen name="AdditionalInfo" component={AdditionalInfoScreen} />
      <Stack.Screen name="RepairDetail" component={RepairDetailScreen} />
      <Stack.Screen name="AppointmentDetail" component={AppointmentDetailScreen} />
      <Stack.Screen name="FindWorkshop" component={FindWorkshopScreen} />
      <Stack.Screen name="WorkshopResults" component={WorkshopResultsScreen} />
      <Stack.Screen name="WorkshopDetail" component={WorkshopDetailScreen} />
    </Stack.Navigator>
  );
};

export default MainNavigator; 
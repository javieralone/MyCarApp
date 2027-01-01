import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { WorkshopTabParamList } from '../types/navigation';
import { workshopColors } from '../constants/workshopTheme';
import DashboardScreen from '../screens/DashboardScreen';
import AppointmentsScreen from '../screens/workshop/AppointmentsScreen';
import ServicesScreen from '../screens/workshop/ServicesScreen';
import MyWorkshopTabScreen from '../screens/workshop/MyWorkshopTabScreen';

const Tabs = createBottomTabNavigator<WorkshopTabParamList>();

const icons: Record<keyof WorkshopTabParamList, React.ComponentProps<typeof MaterialCommunityIcons>['name']> = {
  Dashboard: 'view-dashboard-outline',
  Appointments: 'calendar-clock-outline',
  Services: 'wrench-outline',
  MyWorkshop: 'storefront-outline',
};

const labels: Record<keyof WorkshopTabParamList, string> = {
  Dashboard: 'Dashboard',
  Appointments: 'Appointments',
  Services: 'Services',
  MyWorkshop: 'My Workshop',
};

const MainTabNavigator: React.FC = () => (
  <Tabs.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: workshopColors.teal,
      tabBarInactiveTintColor: workshopColors.muted,
      tabBarLabel: labels[route.name],
      tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginBottom: 2 },
      tabBarStyle: {
        height: 64,
        paddingTop: 7,
        paddingBottom: 7,
        backgroundColor: workshopColors.surface,
        borderTopColor: workshopColors.border,
      },
      tabBarIcon: ({ color, size }) => (
        <MaterialCommunityIcons name={icons[route.name]} color={color} size={size} />
      ),
    })}
  >
    <Tabs.Screen name="Dashboard" component={DashboardScreen} />
    <Tabs.Screen name="Appointments" component={AppointmentsScreen} />
    <Tabs.Screen name="Services" component={ServicesScreen} />
    <Tabs.Screen name="MyWorkshop" component={MyWorkshopTabScreen} />
  </Tabs.Navigator>
);

export default MainTabNavigator;

import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { MainStackParamList } from '../types/navigation';
import MainTabNavigator from './MainTabNavigator';
import PublicationDetailScreen from '../screens/PublicationDetailScreen';
import CreateOfferScreen from '../screens/CreateOfferScreen';

const Stack = createStackNavigator<MainStackParamList>();

const MainNavigator: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Tabs" component={MainTabNavigator} />
    <Stack.Screen name="PublicationDetail" component={PublicationDetailScreen} />
    <Stack.Screen name="CreateOffer" component={CreateOfferScreen} />
  </Stack.Navigator>
);

export default MainNavigator;

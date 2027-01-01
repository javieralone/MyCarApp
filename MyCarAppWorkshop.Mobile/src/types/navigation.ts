import { CompositeNavigationProp, NavigatorScreenParams } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { WorkshopRepair, WorkshopVehicle } from './workshop';
import { Car, FindWorkshopFormData, RepairHistory, WorkshopSearchResult } from './index';

// Auth Stack
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type WorkshopTabParamList = {
  Dashboard: undefined;
  Appointments: undefined;
  Services: undefined;
  MyWorkshop: undefined;
};

// Main App Stack
export type MainStackParamList = {
  Tabs: NavigatorScreenParams<WorkshopTabParamList>;
  Profile: undefined;
  AddCar: undefined;
  CarDetail: { car: Car };
  Transfer: { car: Car };
  Reminders: { car: Car };
  EditInfo: { car: Car };
  AdditionalInfo: { car: Car };
  RepairDetail: { repair: RepairHistory; vehicleId: string };
  FindWorkshop: undefined;
  WorkshopResults: { formData: FindWorkshopFormData; location: { latitude: number; longitude: number } };
  WorkshopDetail: {
    workshop: WorkshopSearchResult;
    vehicleId?: string;
    serviceType?: string;
  };
  WorkshopProfile: { onboarding?: boolean } | undefined;
  PlateScan: undefined;
  VehicleDetail: { vehicle: WorkshopVehicle };
  PartRequestDetail: { vehicle: WorkshopVehicle; partRequestId: string };
  PartsShopDetail: { vehicle: WorkshopVehicle; partRequestId: string; partsShopId: string };
  AddRepair: { vehicle: WorkshopVehicle; repair?: WorkshopRepair };
};

// Root Stack
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

// Navigation Props
export type AuthStackNavigationProp = StackNavigationProp<AuthStackParamList>;
export type MainStackNavigationProp = StackNavigationProp<MainStackParamList>;
export type WorkshopTabNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<WorkshopTabParamList>,
  MainStackNavigationProp
>;
export type RootStackNavigationProp = StackNavigationProp<RootStackParamList>;

// Route Props
export type AuthStackRouteProp<T extends keyof AuthStackParamList> = {
  route: {
    params: AuthStackParamList[T];
  };
};

export type MainStackRouteProp<T extends keyof MainStackParamList> = {
  route: {
    params: MainStackParamList[T];
  };
}; 
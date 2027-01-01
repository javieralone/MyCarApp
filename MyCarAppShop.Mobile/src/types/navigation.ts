import { CompositeNavigationProp, NavigatorScreenParams } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { PartRequestDetails } from './index';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type ShopTabParamList = {
  Publications: undefined;
  Offers: undefined;
  Settings: undefined;
};

export type MainStackParamList = {
  Tabs: NavigatorScreenParams<ShopTabParamList>;
  PublicationDetail: { requestId: string };
  CreateOffer: { request: PartRequestDetails };
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type MainStackNavigationProp = StackNavigationProp<MainStackParamList>;
export type ShopTabNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<ShopTabParamList>,
  StackNavigationProp<MainStackParamList>
>;

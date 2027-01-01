export type PartRequestCategory =
  | 'Bodywork'
  | 'Engine'
  | 'FrontEnd'
  | 'Brakes'
  | 'Transmission'
  | 'Clutch'
  | 'Electrical'
  | 'FuelSystem'
  | 'Ignition'
  | 'TimingSystem';

export type PartQuality = 'Original' | 'Alternative' | 'OriginalQuality';

export interface User {
  id: string;
  name: string;
  email: string;
  userType: 'Shop';
}

export interface ShopProfile {
  id: string;
  name: string;
  address: string;
  phoneNumber: string;
  email: string;
  supportedBrands: string[];
  supportedCategories: PartRequestCategory[];
}

export interface PartRequestSummary {
  id: string;
  title: string;
  category: PartRequestCategory;
  description: string | null;
  photoUrl: string | null;
  createdAt: string | null;
  vehicleBrand: string;
  vehicleModel: string;
  year: number;
}

export interface PartRequestDetails extends PartRequestSummary {
  chassisNumber: string | null;
  engineNumber: string | null;
  fuelType: string | null;
  transmissionType: string | null;
}

export interface PartOfferInput {
  quality: PartQuality;
  price: number;
  brand?: string;
}

export interface ShopOffer {
  id: string;
  partRequestId: string;
  partTitle: string;
  vehicleBrand: string;
  vehicleModel: string;
  quality: PartQuality;
  price: number;
  brand: string | null;
  createdAt: string | null;
}

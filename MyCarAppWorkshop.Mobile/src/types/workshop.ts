export type WorkshopFeature = 'Towing' | 'CreditCards' | 'InvoiceTypeA' | 'MercadoPago';

export interface WorkshopProfile {
  id: string;
  name: string;
  address: string;
  phoneNumber: string;
  email: string;
  latitude: number;
  longitude: number;
  features: WorkshopFeature[];
}

export interface WorkshopProfileInput {
  name: string;
  address: string;
  phoneNumber: string;
  latitude: number;
  longitude: number;
  features: WorkshopFeature[];
}

export interface WorkshopVehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  licensePlate: string;
  photo?: string | null;
  status: string;
  enteredAt: string;
  repairCount: number;
  totalRepairCost: number;
}

export interface WorkshopRepair {
  id: string;
  title: string;
  repairDate: string;
  description: string;
  cost: number;
  notes?: string | null;
  invoiceImageUrl?: string | null;
}

export interface WorkshopRepairInput {
  title: string;
  repairDate: string;
  description: string;
  cost: number;
  notes?: string;
  invoiceImageUri?: string;
}

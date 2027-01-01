export type WorkshopFeature = 'Towing' | 'CreditCards' | 'InvoiceTypeA' | 'MercadoPago';
export type WorkshopVehicleType = 'Car' | 'Truck' | 'Motorcycle';
export type WorkshopWeekday =
  | 'Sunday'
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday';

export type OfferedServiceType =
  | 'GeneralMechanics'
  | 'OilChange'
  | 'FrontEndSuspension'
  | 'Engine'
  | 'AlignmentAndBalancing'
  | 'ElectricalWork'
  | 'BatteryReplacement'
  | 'RadiatorCleaning'
  | 'AutomaticTransmissionService'
  | 'PerformanceTuning'
  | 'ExhaustSystemReplacement';

export interface WorkshopSchedule {
  days: WorkshopScheduleDay[];
  timeZoneId: string | null;
  slotDurationMinutes: number;
  appointmentSlotOptions: string[];
}

export interface WorkshopScheduleDay {
  dayOfWeek: WorkshopWeekday;
  isOpen: boolean;
  openingTime: string;
  closingTime: string;
  appointmentSlots: string[];
}

export interface WorkshopScheduleInput {
  days: WorkshopScheduleDay[];
  timeZoneId: string;
}

export interface WorkshopAppointment {
  id: string;
  vehicleName: string;
  licensePlate: string;
  customerName: string;
  appointmentDate: string;
  timeSlot: string;
  serviceType: OfferedServiceType;
  status: string;
  notes: string | null;
}

export interface WorkshopServiceOption {
  key: OfferedServiceType;
  label: string;
}

export interface WorkshopProfile {
  id: string;
  name: string;
  address: string;
  phoneNumber: string;
  email: string;
  latitude: number;
  longitude: number;
  features: WorkshopFeature[];
  vehicleType: WorkshopVehicleType | null;
  supportedBrands: string[];
}

export interface WorkshopProfileInput {
  name: string;
  address: string;
  phoneNumber: string;
  latitude: number;
  longitude: number;
  features: WorkshopFeature[];
  vehicleType: WorkshopVehicleType;
  supportedBrands: string[];
}

export interface WorkshopVehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  licensePlate: string;
  photo?: string | null;
  status: WorkshopVehicleStatus;
  enteredAt: string;
  repairCount: number;
  totalRepairCost: number;
}

export type WorkshopVehicleStatus = 'CheckedIn' | 'InRepair' | 'ReadyForPickup' | 'PickedUp';
export type WorkshopOilType = 'Synthetic' | 'SemiSynthetic' | 'Mineral';

export interface WorkshopVehicleDetails {
  id: string;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  licensePlate: string;
  photo: string | null;
  vehicleType: string;
  status: WorkshopVehicleStatus;
  ownerName: string;
  ownerPhone: string | null;
  chasisNumber: string | null;
  engineNumber: string | null;
  oilType: WorkshopOilType | null;
  oilSAE: string | null;
  airPressure: string | null;
  fuelType: string | null;
  transmissionType: string | null;
  acRefrigerantCode: string | null;
}

export interface WorkshopVehicleDetailsInput {
  year: number;
  mileage: number;
  chasisNumber: string | null;
  engineNumber: string | null;
  oilType: WorkshopOilType | null;
  oilSAE: string | null;
  airPressure: string | null;
  fuelType: string | null;
  transmissionType: string | null;
  acRefrigerantCode: string | null;
}

export interface WorkshopRepair {
  id: string;
  title: string;
  repairDate: string;
  description: string;
  mileage: number;
  cost: number;
  notes?: string | null;
  invoiceImageUrl?: string | null;
}

export interface WorkshopVehicleRepairHistory {
  id: string;
  title: string;
  repairDate: string;
  description: string;
  mileage: number | null;
}

export interface WorkshopRepairInput {
  title: string;
  repairDate: string;
  description: string;
  mileage: number;
  cost: number;
  notes?: string;
  invoiceImageUri?: string;
}

export type WorkshopPartQuality = 'Original' | 'OriginalQuality' | 'Alternative';
export type WorkshopPartRequestCategory =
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

export interface WorkshopPartRequestSummary {
  id: string;
  title: string;
  category: WorkshopPartRequestCategory;
  description: string | null;
  photoUrl: string | null;
  createdAt: string | null;
}

export interface WorkshopPartRequestDetails extends WorkshopPartRequestSummary {
  vehicleBrand: string;
  vehicleModel: string;
  chassisNumber: string | null;
  engineNumber: string | null;
  year: number;
  fuelType: string | null;
  transmissionType: string | null;
  offers: WorkshopPartOfferSummary[];
}

export interface WorkshopPartOfferSummary {
  partsShopId: string;
  partsShopName: string;
  quality: WorkshopPartQuality;
  price: number;
  brand: string | null;
}

export interface WorkshopPartShopDetails {
  name: string;
  address: string;
  phoneNumber: string;
  email: string;
  partTitle: string;
  offers: { quality: WorkshopPartQuality; price: number; brand: string | null }[];
}

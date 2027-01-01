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
